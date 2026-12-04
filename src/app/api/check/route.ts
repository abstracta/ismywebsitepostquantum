import { NextRequest, NextResponse } from "next/server";
import { checkBotId } from "botid/server";
import { friendlyProbeError, normalizeDomain, probeWebsite } from "@/lib/tls-probe";
import { scoreProbeResult } from "@/lib/scoring";
import { getCachedReport, setCachedReport } from "@/lib/scan-cache";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 15;

function errorStatus(message: string): number {
  const isClientError =
    message.includes("valid") ||
    message.includes("raw IP") ||
    message.includes("Local and internal") ||
    message.includes("private or non-routable");
  return isClientError ? 400 : 502;
}

async function handleCheck(rawDomain: string, allowFreshProbe: boolean): Promise<NextResponse> {
  let domain: string;
  try {
    domain = normalizeDomain(rawDomain);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid domain.";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  // Always check Runtime Cache first to avoid hammering target origins
  const cached = await getCachedReport(domain);
  if (cached) {
    return NextResponse.json(cached, {
      status: 200,
      headers: {
        "X-Cache": "HIT",
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      },
    });
  }

  if (!allowFreshProbe) {
    return NextResponse.json(
      { error: "Access denied. Submit this domain in the web app to run a fresh check." },
      { status: 403 }
    );
  }

  try {
    const probe = await probeWebsite(domain);
    const report = scoreProbeResult(probe);
    // Avoid caching partial/inconclusive probes
    if (report.raw.certificatesAvailable && report.raw.minTlsVersion !== "inconclusive") {
      await setCachedReport(domain, report);
    }

    return NextResponse.json(report, {
      status: 200,
      headers: {
        "X-Cache": "MISS",
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      },
    });
  } catch (err) {
    const message = friendlyProbeError(err);
    return NextResponse.json({ error: message }, { status: errorStatus(message) });
  }
}

async function verifyNotBot(): Promise<boolean> {
  // Outside Vercel (local dev / next start), allow requests through.
  if (process.env.VERCEL !== "1") {
    return true;
  }
  try {
    const verification = await checkBotId();
    return !verification.isBot;
  } catch {
    // Fail closed in production so BotID errors never open unauthenticated origin scanning
    return process.env.VERCEL_ENV !== "production";
  }
}

export async function POST(request: NextRequest) {
  const allowed = await verifyNotBot();
  if (!allowed) {
    return NextResponse.json(
      { error: "Automated requests are blocked. Please run checks from a browser." },
      { status: 403 }
    );
  }

  let domain = "";
  try {
    const body = (await request.json()) as { domain?: unknown };
    if (typeof body?.domain === "string") {
      domain = body.domain;
    }
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (!domain.trim()) {
    return NextResponse.json({ error: "Missing domain." }, { status: 400 });
  }

  return handleCheck(domain, true);
}

export async function GET(request: NextRequest) {
  const domain = request.nextUrl.searchParams.get("domain");
  if (!domain || !domain.trim()) {
    return NextResponse.json(
      { error: "Missing ?domain= query parameter (e.g. /api/check?domain=example.com)." },
      { status: 400 }
    );
  }

  // Serve cached reports immediately for the JSON link; require BotID verification for uncached probes
  const allowed = await verifyNotBot();
  return handleCheck(domain, allowed);
}
