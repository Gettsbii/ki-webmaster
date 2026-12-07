import { crawlSite } from "@kiw/crawler";
import { z } from "zod";
import { guard, readJson } from "@/lib/server/guard";
import { normalizeWebsiteUrl } from "@/lib/website-url";

export const runtime = "nodejs";
export const maxDuration = 60;

const BodySchema = z.object({ url: z.string().max(2000) });

/** Liest bis zu fünf Seiten der angegebenen Webseite (SSRF-geschützt, robots.txt beachtet). */
export async function POST(request: Request) {
  const checked = guard(request, { limit: 6, maxBytes: 4_000 });
  if (!checked.ok) return checked.response;
  let body: z.infer<typeof BodySchema>;
  try {
    body = BodySchema.parse(await readJson(request, 4_000));
  } catch {
    return Response.json({ ok: false, error: { code: "BAD_REQUEST", message: "Ungültige Anfrage." } }, { status: 400 });
  }
  const url = normalizeWebsiteUrl(body.url);
  if (!url.ok) {
    return Response.json({ ok: false, error: { code: "IMPORT_INVALID_URL", message: url.message } }, { status: 400 });
  }
  const result = await crawlSite(url.url, { maxPages: 5, totalTimeoutMs: 45_000 });
  if (!result.ok) return Response.json(result, { status: 422 });
  const { startUrl, pages, combinedText, skipped } = result.value;
  return Response.json({
    ok: true,
    value: {
      startUrl,
      pages: pages.map((p) => ({ url: p.url, title: p.title, chars: p.text.length })),
      combinedText,
      skipped,
    },
  });
}
