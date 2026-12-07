import type { ExtractedPage } from "./types";

const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  auml: "ä",
  ouml: "ö",
  uuml: "ü",
  Auml: "Ä",
  Ouml: "Ö",
  Uuml: "Ü",
  szlig: "ß",
  euro: "€",
  copy: "©",
  ndash: "–",
  mdash: "—",
  bdquo: "„",
  ldquo: "“",
  rdquo: "”",
  hellip: "…",
  middot: "·",
  eacute: "é",
  egrave: "è",
  agrave: "à",
  reg: "®",
  trade: "™",
  laquo: "«",
  raquo: "»",
  shy: "",
};

export function decodeEntities(text: string): string {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, code: string) => {
    if (code[0] === "#") {
      const n =
        code[1]?.toLowerCase() === "x" ? Number.parseInt(code.slice(2), 16) : Number.parseInt(code.slice(1), 10);
      return Number.isFinite(n) && n > 0 && n < 0x110000 ? String.fromCodePoint(n) : "";
    }
    return ENTITIES[code] ?? m;
  });
}

const clean = (s: string) =>
  decodeEntities(s.replace(/<[^>]*>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
const attr = (tag: string, name: string) => {
  const m = new RegExp(`\\b${name}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, "i").exec(tag);
  return m ? decodeEntities(m[2] ?? m[3] ?? m[4] ?? "") : "";
};

/**
 * Zieht lesbaren Text, Überschriften, Links, Bilder und Kontaktangaben aus HTML.
 * Bewusst ohne DOM-Bibliothek: Skripte, Styles und Formulare werden verworfen, Blöcke werden zu Zeilen.
 */
export function extractPage(html: string, pageUrl: string): ExtractedPage {
  const base = new URL(pageUrl);
  const body = html
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<(script|style|noscript|template|svg|canvas|iframe|object|select)\b[\s\S]*?<\/\1>/gi, " ");

  const title = clean(/<title[^>]*>([\s\S]*?)<\/title>/i.exec(body)?.[1] ?? "");
  const metaTag = /<meta\b[^>]*name\s*=\s*["']?description["']?[^>]*>/i.exec(body)?.[0] ?? "";
  const description = metaTag ? attr(metaTag, "content").trim() : "";

  const headings = [...body.matchAll(/<h([1-3])\b[^>]*>([\s\S]*?)<\/h\1>/gi)]
    .map((m) => clean(m[2] ?? ""))
    .filter(Boolean);

  const links: ExtractedPage["links"] = [];
  const emails = new Set<string>();
  const phones = new Set<string>();
  for (const m of body.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
    const href = attr(m[1] ?? "", "href").trim();
    const text = clean(m[2] ?? "");
    if (/^mailto:/i.test(href)) emails.add(href.slice(7).split("?")[0]?.trim().toLowerCase() ?? "");
    else if (/^tel:/i.test(href)) phones.add(decodeURIComponent(href.slice(4)).trim());
    else if (href && !/^(javascript|data):/i.test(href) && !href.startsWith("#")) {
      try {
        const abs = new URL(href, base);
        if (abs.protocol === "http:" || abs.protocol === "https:") {
          abs.hash = "";
          links.push({ href: abs.toString(), text });
        }
      } catch {
        // ungültige Links ignorieren
      }
    }
  }

  const images: ExtractedPage["images"] = [];
  for (const m of body.matchAll(/<img\b[^>]*>/gi)) {
    const src = attr(m[0], "src") || attr(m[0], "data-src");
    if (!src || src.startsWith("data:")) continue;
    try {
      images.push({ src: new URL(src, base).toString(), alt: attr(m[0], "alt").trim() });
    } catch {
      // ignorieren
    }
  }

  const main = /<body\b[^>]*>([\s\S]*)<\/body>/i.exec(body)?.[1] ?? body;
  const text = decodeEntities(
    main
      .replace(/<(br|hr)\b[^>]*>/gi, "\n")
      .replace(
        /<\/?(p|div|section|article|header|footer|nav|main|aside|li|ul|ol|h[1-6]|tr|table|blockquote|address|dd|dt|figure|figcaption)\b[^>]*>/gi,
        "\n",
      )
      .replace(/<\/t[dh]>/gi, " \t ")
      .replace(/<[^>]*>/g, " "),
  )
    .split("\n")
    .map((line) => line.replace(/[ \t ]+/g, " ").trim())
    .filter(Boolean)
    .join("\n");

  for (const m of text.matchAll(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g)) emails.add(m[0].toLowerCase());
  emails.delete("");

  return {
    url: base.toString(),
    title,
    description,
    headings,
    text,
    links,
    images: images.slice(0, 60),
    emails: [...emails],
    phones: [...phones],
  };
}
