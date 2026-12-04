import { NextRequest, NextResponse } from "next/server";
import { checkBotId } from "botid/server";
import { discoverHosts } from "@/lib/discover";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
// Certificate Transparency sources routinely take 10-20 seconds to answer.
export const maxDuration = 45;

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
    if (typeof body?.domain === "string") domain = body.domain;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  if (!domain.trim()) {
    return NextResponse.json({ error: "Missing domain." }, { status: 400 });
  }

  try {
    const result = await discoverHosts(domain);
    // One JSON line per discovery, readable in Vercel runtime logs. No visitor data.
    console.log(
      JSON.stringify({
        event: "pq-discover",
        domain: result.domain,
        found: result.totalFound,
        resolving: result.totalResolving,
        returned: result.hosts.length,
        sources: result.sources,
      })
    );
    return NextResponse.json(result, { status: 200 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid domain.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
