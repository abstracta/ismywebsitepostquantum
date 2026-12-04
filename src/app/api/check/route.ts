import { NextRequest, NextResponse } from "next/server";
import { checkBotId } from "botid/server";
import { waitUntil } from "@vercel/functions";
import { track } from "@vercel/analytics/server";
import {
  friendlyProbeError,
  normalizeDomain,
  probeWebsite,
} from "@/lib/tls-probe";
import { scoreProbeResult } from "@/lib/scoring";
import { getCachedReport, setCachedReport } from "@/lib/scan-cache";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 15;

type ScanLogEntry = {
  domain: string;
  outcome: "scanned" | "cache-hit" | "error" | "denied";
  score?: number;
  grade?: string;
  provider?: string | null;
  durationMs?: number;
  error?: string;
};

// One JSON line per check, readable in Vercel runtime logs (filter by "pq-scan").
// Logs only the scanned domain and its result: no visitor IP, headers, or cookies.
function logScan(entry: ScanLogEntry, request?: NextRequest) {
  console.log(JSON.stringify({ event: "pq-scan", ...entry }));

  // Completed checks are also recorded as a "scan" custom event in Vercel Web Analytics
  // (Analytics > Events), so tested domains can be reviewed beyond runtime log retention.
  // Kept to two properties to stay within the per-event property limit of the Pro plan.
  if (
    request &&
    (entry.outcome === "scanned" || entry.outcome === "cache-hit")
  ) {
    waitUntil(
      track(
        "scan",
        { domain: entry.domain, grade: entry.grade ?? "unknown" },
        { headers: request.headers },
      ).catch(() => {
        // Analytics must never affect the check itself
      }),
    );
  }
}

function errorStatus(message: string): number {
  const isClientError =
    message.includes("valid") ||
    message.includes("raw IP") ||
    message.includes("Local and internal") ||
    message.includes("private or non-routable");
  return isClientError ? 400 : 502;
}

async function handleCheck(
  rawDomain: string,
  allowFreshProbe: boolean,
  request: NextRequest,
): Promise<NextResponse> {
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
    logScan(
      {
        domain,
        outcome: "cache-hit",
        score: cached.overallScore,
        grade: cached.grade,
        provider: cached.provider?.name ?? null,
      },
      request,
    );
    return NextResponse.json(cached, {
      status: 200,
      headers: {
        "X-Cache": "HIT",
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      },
    });
  }

  if (!allowFreshProbe) {
    logScan({ domain, outcome: "denied" });
    return NextResponse.json(
      {
        error:
          "Access denied. Submit this domain in the web app to run a fresh check.",
      },
      { status: 403 },
    );
  }

  try {
    const probe = await probeWebsite(domain);
    const report = scoreProbeResult(probe);
    // Avoid caching partial/inconclusive probes
    if (
      report.raw.certificatesAvailable &&
      report.raw.minTlsVersion !== "inconclusive"
    ) {
      await setCachedReport(domain, report);
    }
    logScan(
      {
        domain,
        outcome: "scanned",
        score: report.overallScore,
        grade: report.grade,
        provider: report.provider?.name ?? null,
        durationMs: report.durationMs,
      },
      request,
    );

    return NextResponse.json(report, {
      status: 200,
      headers: {
        "X-Cache": "MISS",
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      },
    });
  } catch (err) {
    const message = friendlyProbeError(err);
    logScan({ domain, outcome: "error", error: message });
    return NextResponse.json(
      { error: message },
      { status: errorStatus(message) },
    );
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
      {
        error:
          "Automated requests are blocked. Please run checks from a browser.",
      },
      { status: 403 },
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

  return handleCheck(domain, true, request);
}

export async function GET(request: NextRequest) {
  const domain = request.nextUrl.searchParams.get("domain");
  if (!domain || !domain.trim()) {
    return NextResponse.json(
      {
        error:
          "Missing ?domain= query parameter (e.g. /api/check?domain=example.com).",
      },
      { status: 400 },
    );
  }

  // Serve cached reports immediately for the JSON link; require BotID verification for uncached probes
  const allowed = await verifyNotBot();
  return handleCheck(domain, allowed, request);
}
