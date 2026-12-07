import { extractPage } from "./extract";
import { DEFAULT_FETCH, type FetchOptions, safeFetch } from "./fetch";
import { isAllowedByRobots } from "./robots";
import { fail, type ImportResult, type Result } from "./types";

export interface CrawlOptions extends Partial<FetchOptions> {
  /** Höchstens so viele Seiten (inkl. Startseite), maximal 5. */
  maxPages?: number;
  /** Gesamtzeit in Millisekunden. */
  totalTimeoutMs?: number;
}
export type CrawlProgress =
  | { kind: "checking"; url: string }
  | { kind: "page"; url: string; index: number; total: number }
  | { kind: "done"; pages: number };

/** Wichtige Unterseiten zuerst: Kontakt, Impressum, Leistungen, Termine, Team, Über uns. */
const PRIORITY = [
  /kontakt|contact/,
  /impressum|imprint/,
  /leistung|angebot|service|produkt|preise/,
  /termin|veranstalt|event|gigs?|tour|auftritt/,
  /team|vorstand|ueber|über|about|wir/,
  /datenschutz|privacy/,
  /oeffnung|öffnung|zeiten/,
  /galerie|referenz|projekte/,
];

function score(href: string, text: string): number {
  const s = `${href} ${text}`.toLowerCase();
  const idx = PRIORITY.findIndex((p) => p.test(s));
  return idx === -1 ? 100 : idx;
}

/**
 * Ruft Startseite und bis zu vier wichtige Unterseiten derselben Domain ab (robots.txt wird beachtet)
 * und liefert Text, Überschriften, Links, Bilder und Kontaktangaben je Seite.
 */
export async function crawlSite(
  startUrl: string,
  opts: CrawlOptions = {},
  onProgress?: (p: CrawlProgress) => void,
): Promise<Result<ImportResult>> {
  const maxPages = Math.min(Math.max(opts.maxPages ?? 5, 1), 5);
  const deadline = Date.now() + (opts.totalTimeoutMs ?? 45_000);
  const fetchOpts = { ...DEFAULT_FETCH, ...opts };
  onProgress?.({ kind: "checking", url: startUrl });

  const first = await safeFetch(startUrl, fetchOpts);
  if (!first.ok) return first;
  const origin = first.value.finalUrl.origin;
  const host = first.value.finalUrl.hostname.replace(/^www\./, "");

  const robots = await safeFetch(`${origin}/robots.txt`, { ...fetchOpts, maxBytes: 200_000 }, "text");
  const robotsTxt = robots.ok ? robots.value.body : "";
  if (!isAllowedByRobots(robotsTxt, first.value.finalUrl.pathname || "/"))
    return fail("IMPORT_ROBOTS_DISALLOWED", "Die Webseite erlaubt den automatischen Abruf nicht (robots.txt).");

  const startPage = extractPage(first.value.body, first.value.finalUrl.toString());
  const pages = [startPage];
  const skipped: ImportResult["skipped"] = [];
  const seen = new Set([startPage.url]);
  const candidates = startPage.links
    .filter((l) => {
      try {
        const u = new URL(l.href);
        return (
          u.hostname.replace(/^www\./, "") === host &&
          !/\.(pdf|jpe?g|png|gif|webp|zip|docx?|xlsx?|mp3|mp4)$/i.test(u.pathname)
        );
      } catch {
        return false;
      }
    })
    .map((l) => ({ ...l, href: l.href.split("?")[0] ?? l.href }))
    .filter((l, i, all) => all.findIndex((x) => x.href === l.href) === i && !seen.has(l.href))
    .sort((a, b) => score(a.href, a.text) - score(b.href, b.text));

  onProgress?.({ kind: "page", url: startPage.url, index: 1, total: Math.min(maxPages, candidates.length + 1) });
  for (const link of candidates) {
    if (pages.length >= maxPages) break;
    if (Date.now() > deadline) {
      skipped.push({ url: link.href, reason: "Zeitlimit erreicht" });
      break;
    }
    const path = new URL(link.href).pathname;
    if (!isAllowedByRobots(robotsTxt, path)) {
      skipped.push({ url: link.href, reason: "robots.txt" });
      continue;
    }
    const res = await safeFetch(link.href, fetchOpts);
    if (!res.ok) {
      skipped.push({ url: link.href, reason: res.error.message });
      continue;
    }
    const page = extractPage(res.value.body, res.value.finalUrl.toString());
    if (seen.has(page.url)) continue;
    seen.add(page.url);
    pages.push(page);
    onProgress?.({
      kind: "page",
      url: page.url,
      index: pages.length,
      total: Math.min(maxPages, candidates.length + 1),
    });
  }
  onProgress?.({ kind: "done", pages: pages.length });

  const combinedText = pages
    .map(
      (p) =>
        `=== Seite: ${p.title || p.url} (${p.url}) ===\n${p.text}${p.emails.length ? `\nE-Mail: ${p.emails.join(", ")}` : ""}${p.phones.length ? `\nTelefon: ${p.phones.join(", ")}` : ""}`,
    )
    .join("\n\n");
  return { ok: true, value: { startUrl: pages[0]?.url ?? startUrl, pages, combinedText, skipped } };
}
