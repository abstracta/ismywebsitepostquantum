import { renderFallbackOgImage } from "@/lib/og-card";

export const runtime = "nodejs";
export const dynamic = "force-static";
export const revalidate = 86400;

export async function GET() {
  return renderFallbackOgImage(undefined, {
    "Cache-Control": "public, max-age=3600, s-maxage=86400",
  });
}
