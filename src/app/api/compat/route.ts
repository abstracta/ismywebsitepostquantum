import { NextRequest, NextResponse } from "next/server";
import { checkBotId } from "botid/server";
import { getCache } from "@vercel/functions";
import { analyzeCompatibility, type CompatReport } from "@/lib/compat";
import { friendlyProbeError, normalizeDomain } from "@/lib/tls-probe";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

const CACHE_NAMESPACE = "pq-compat-v1";
// The analysis opens about a dozen connections to the target, so repeat requests reuse it.
const CACHE_TTL_SECONDS = 300;

async function verifyNotBot(): Promise<boolean> {
  // Outside Vercel (local dev / next start), allow requests through.
  if (process.env.VERCEL !== "1") return true;
  try {
    const verification = await checkBotId();
    return !verification.isBot;
  } catch {
    // Fail closed in production
    return process.env.VERCEL_ENV !== "production";
  }
}

async function readCache(domain: string): Promise<CompatReport | null> {
  try {
    const cached = await getCache({ namespace: CACHE_NAMESPACE }).get(domain);
    if (cached && typeof cached === "object" && "clients" in cached) return cached as CompatReport;
  } catch {
    // No Runtime Cache outside Vercel
  }
  return null;
}

async function writeCache(domain: string, report: CompatReport): Promise<void> {
  try {
    await getCache({ namespace: CACHE_NAMESPACE }).set(domain, report, {
      ttl: CACHE_TTL_SECONDS,
      tags: ["pq-compat", `domain:${domain}`],
      name: domain,
    });
  } catch {
    // Non-fatal
  }
}

export async function POST(request: NextRequest) {
  if (!(await verifyNotBot())) {
    return NextResponse.json(
      { error: "Automated requests are blocked. Please run checks from a browser." },
      { status: 403 }
    );
  }

  let domain = "";
  try {
    const body = (await request.json()) as { domain?: unknown };
    if (typeof body?.domain === "string") domain = normalizeDomain(body.domain);
  } catch (err) {
    const message = err instanceof SyntaxError ? "Invalid JSON body." : friendlyProbeError(err);
    return NextResponse.json({ error: message }, { status: 400 });
  }
  if (!domain) {
    return NextResponse.json({ error: "Missing domain." }, { status: 400 });
  }

  const cached = await readCache(domain);
  if (cached) return NextResponse.json(cached, { status: 200 });

  try {
    const report = await analyzeCompatibility(domain);
    await writeCache(domain, report);
    // One JSON line per analysis, readable in Vercel runtime logs. No visitor data.
    console.log(
      JSON.stringify({
        event: "pq-compat",
        domain: report.domain,
        clients: Object.fromEntries(report.clients.map((c) => [c.id, c.outcome])),
        splitClientHello: report.splitClientHello,
        durationMs: report.durationMs,
      })
    );
    return NextResponse.json(report, { status: 200 });
  } catch (err) {
    return NextResponse.json({ error: friendlyProbeError(err) }, { status: 422 });
  }
}
