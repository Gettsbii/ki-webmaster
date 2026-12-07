import type { Fact, LinkTarget, Page, Section, SectionOf, SiteModel } from "@kiw/website-schema";
import { esc, formatDate, paragraphs, WEEKDAY_LABELS } from "./html";
import { buildCss } from "./styles";

export interface StaticFile {
  path: string;
  contentType: string;
  body: string | Uint8Array;
}

export interface ResolvedAsset {
  /** Relativer Pfad in der exportierten Seite oder data:-URL für die Vorschau. */
  src: string;
  body?: Uint8Array;
  contentType?: string;
}

export interface RenderOptions {
  /** preview: fehlende Fakten sichtbar markiert; production: ausgeblendet. */
  mode: "preview" | "production";
  /** Liefert Bilddaten zu einer Asset-ID. Ohne Ergebnis wird ein gestalteter Platzhalter gezeigt. */
  assetResolver?: (assetId: string) => ResolvedAsset | null;
}

/** Dateiname einer Seite in der exportierten Seite. */
export function pageFileName(page: Pick<Page, "slug">): string {
  return page.slug === "" ? "index.html" : `${page.slug}.html`;
}

export const LEGAL_FILES = { imprint: "impressum.html", privacyPolicy: "datenschutz.html" } as const;

interface Ctx {
  site: SiteModel;
  opts: RenderOptions;
  preview: boolean;
}

// ---------- Hilfen ----------

function missing(ctx: Ctx, label: string): string {
  return ctx.preview ? `<span class="kiw-missing">${esc(label)} fehlt</span>` : "";
}

/** Rendert einen Fakt; fehlend → Markierung (Vorschau) oder leer (Export). */
function fact<T>(ctx: Ctx, f: Fact<T> | undefined, label: string, show: (value: T) => string): string {
  if (!f || f.value === null) return f ? missing(ctx, label) : "";
  const html = show(f.value);
  return ctx.preview && f.needsReview ? `<span class="kiw-review" title="Bitte prüfen">${html}</span>` : html;
}

function has<T>(f: Fact<T> | undefined): f is Fact<T> & { value: T } {
  return f !== undefined && f.value !== null;
}

function href(ctx: Ctx, target: LinkTarget): string {
  if (target.kind === "url") return `href="${esc(target.url)}" rel="noopener"`;
  const page = ctx.site.pages.find((p) => p.id === target.pageId);
  return `href="${esc(page ? pageFileName(page) : "index.html")}" data-page-id="${esc(target.pageId)}"`;
}

function image(ctx: Ctx, assetId: string | undefined, alt: string): string {
  const resolved = assetId ? ctx.opts.assetResolver?.(assetId) : null;
  if (resolved) return `<img src="${esc(resolved.src)}" alt="${esc(alt)}" loading="lazy" decoding="async">`;
  // Gestalteter Platzhalter, solange kein Bild vorliegt; Beschreibung bleibt für Screenreader erhalten.
  return `<div class="ph" role="img" aria-label="${esc(alt)}">${ctx.preview ? `<span>${esc(alt)}</span>` : ""}</div>`;
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

function head(heading: string | undefined, intro?: string, eyebrow?: string): string {
  if (!heading && !intro) return "";
  return `<div class="section-head">${eyebrow ? `<span class="eyebrow">${esc(eyebrow)}</span>` : ""}${
    heading ? `<h2>${esc(heading)}</h2>` : ""
  }${intro ? paragraphs(intro) : ""}</div>`;
}

const ICONS = { mail: "✉", phone: "☎", address: "⌖", hours: "◷" } as const;

// ---------- Abschnitte ----------

function hero(ctx: Ctx, s: SectionOf<"hero">, first: boolean): string {
  const tag = first ? "h1" : "h2";
  const eyebrow = `<span class="eyebrow">${esc(ctx.site.meta.siteName)}</span>`;
  const text = `${eyebrow}<${tag}>${esc(s.heading)}</${tag}>${s.subheading ? `<p class="lead">${esc(s.subheading)}</p>` : ""}${
    s.cta ? `<div class="actions"><a class="btn" ${href(ctx, s.cta.target)}>${esc(s.cta.label)}</a></div>` : ""
  }`;
  const alt = s.imageAssetId ? (ctx.site.assets.find((a) => a.id === s.imageAssetId)?.alt ?? "") : "";
  if (s.variant === "split") {
    return `<section class="hero hero-split" id="${esc(s.id)}"><div class="wrap"><div>${text}</div><div class="media">${image(ctx, s.imageAssetId, alt || s.heading)}</div></div></section>`;
  }
  if (s.variant === "image-background") {
    const resolved = s.imageAssetId ? ctx.opts.assetResolver?.(s.imageAssetId) : null;
    const style = resolved ? ` style="--hero-image: url('${esc(resolved.src)}')"` : "";
    const label = resolved ? ` role="img" aria-label="${esc(alt)}"` : "";
    return `<section class="hero hero-bg" id="${esc(s.id)}"${style}><div class="wrap"${label}>${text}</div></section>`;
  }
  return `<section class="hero hero-centered" id="${esc(s.id)}"><div class="wrap hero-inner">${text}</div></section>`;
}

function text(_ctx: Ctx, s: SectionOf<"text">): string {
  const inner = `${s.heading ? `<h2>${esc(s.heading)}</h2>` : ""}<div class="prose"${s.heading ? ' style="margin-top:1.5rem"' : ""}>${paragraphs(s.body)}</div>`;
  return s.variant === "highlight" ? `<div class="highlight">${inner}</div>` : inner;
}

function services(ctx: Ctx, s: SectionOf<"services">): string {
  const price = (item: SectionOf<"services">["items"][number]) =>
    item.price ? fact(ctx, item.price, "Preis", (v) => `<p class="price">${esc(v)}</p>`) : "";
  if (s.variant === "list") {
    return `${head(s.heading, s.intro, "Leistungen")}<div class="rows">${s.items
      .map(
        (i) =>
          `<div class="row"><h3>${esc(i.title)}</h3>${price(i).replace('class="price"', 'class="price" style="padding:0"')}${i.description ? paragraphs(i.description) : ""}</div>`,
      )
      .join("")}</div>`;
  }
  return `${head(s.heading, s.intro, "Leistungen")}<div class="grid">${s.items
    .map(
      (i, n) =>
        `<article class="card"><span class="icon" aria-hidden="true">${String(n + 1).padStart(2, "0")}</span><h3>${esc(i.title)}</h3>${
          i.description ? paragraphs(i.description) : ""
        }${price(i)}</article>`,
    )
    .join("")}</div>`;
}

function gallery(ctx: Ctx, s: SectionOf<"gallery">): string {
  const items = s.items
    .map(
      (i) =>
        `<figure><div class="media">${image(ctx, i.assetId, i.alt)}</div>${i.caption ? `<figcaption>${esc(i.caption)}</figcaption>` : ""}</figure>`,
    )
    .join("");
  return `${head(s.heading, undefined, "Einblicke")}<div class="${s.variant === "masonry" ? "gallery-masonry" : "gallery"}">${items}</div>`;
}

function contactList(ctx: Ctx): string {
  const b = ctx.site.business;
  const rows: string[] = [];
  const row = (icon: string, label: string, body: string) =>
    body
      ? `<li><span class="icon" aria-hidden="true">${icon}</span><div><span class="k">${esc(label)}</span>${body}</div></li>`
      : "";
  rows.push(
    row(
      ICONS.phone,
      "Telefon",
      fact(ctx, b.phone, "Telefonnummer", (v) => `<a href="tel:${esc(v.replace(/[^+\d]/g, ""))}">${esc(v)}</a>`),
    ),
  );
  rows.push(
    row(
      ICONS.mail,
      "E-Mail",
      fact(ctx, b.email, "E-Mail-Adresse", (v) => `<a href="mailto:${esc(v)}">${esc(v)}</a>`),
    ),
  );
  rows.push(
    row(
      ICONS.address,
      "Adresse",
      fact(ctx, b.address, "Adresse", (a) => `<span>${esc(a.street)}, ${esc(a.postalCode)} ${esc(a.city)}</span>`),
    ),
  );
  return `<ul class="contact-list">${rows.join("")}</ul>`;
}

function contact(ctx: Ctx, s: SectionOf<"contact">): string {
  if (s.variant === "split") {
    return `<div class="contact contact-split"><div>${head(s.heading, s.intro, "Kontakt")}</div>${contactList(ctx)}</div>`;
  }
  return `${head(s.heading, s.intro, "Kontakt")}${contactList(ctx)}`;
}

function openingHours(ctx: Ctx, s: SectionOf<"openingHours">): string {
  const oh = ctx.site.business.openingHours;
  if (!has(oh)) return ctx.preview ? `${head(s.heading)}${missing(ctx, "Öffnungszeiten")}` : "";
  const byDay = new Map<string, string[]>();
  for (const slot of oh.value.regular)
    byDay.set(slot.day, [...(byDay.get(slot.day) ?? []), `${slot.opens}–${slot.closes}`]);
  const days = Object.keys(WEEKDAY_LABELS);
  const notes = oh.value.notes?.length ? `<p class="notes">${oh.value.notes.map(esc).join(" · ")}</p>` : "";
  const review = (html: string) => (ctx.preview && oh.needsReview ? `<div class="kiw-review">${html}</div>` : html);
  if (s.variant === "compact") {
    const chips = days
      .filter((d) => byDay.has(d))
      .map(
        (d) => `<span><b>${esc(WEEKDAY_LABELS[d]?.slice(0, 2) ?? d)}</b> ${esc(byDay.get(d)?.join(", ") ?? "")}</span>`,
      )
      .join("");
    return `${head(s.heading, undefined, "Öffnungszeiten")}${review(`<div class="hours-compact">${chips}</div>`)}${notes}`;
  }
  const rows = days
    .map(
      (d) =>
        `<tr><th scope="row">${esc(WEEKDAY_LABELS[d] ?? d)}</th><td>${esc(byDay.get(d)?.join(", ") ?? "geschlossen")}</td></tr>`,
    )
    .join("");
  return `${head(s.heading, undefined, "Öffnungszeiten")}${review(`<table class="hours"><tbody>${rows}</tbody></table>`)}${notes}`;
}

function events(ctx: Ctx, s: SectionOf<"events">): string {
  const items = [...s.items].sort((a, b) => (a.date.value ?? "9999").localeCompare(b.date.value ?? "9999"));
  if (!ctx.preview && items.length === 0) return "";
  const html = items
    .map((e) => {
      const d = e.date.value ? formatDate(e.date.value) : null;
      const badge = d
        ? `<div class="date-badge${ctx.preview && e.date.needsReview ? " kiw-review" : ""}" title="${esc(d.long)}"><small>${esc(d.month)}</small><b>${esc(d.day)}</b><small>${esc(d.year)}</small></div>`
        : `<div>${missing(ctx, "Datum")}</div>`;
      const meta = [
        d ? `<span>${esc(d.long)}</span>` : "",
        e.time ? fact(ctx, e.time, "Uhrzeit", (v) => `<span>${esc(v)} Uhr</span>`) : "",
        fact(ctx, e.location, "Ort", (v) => `<span>${esc(v)}</span>`),
      ].join("");
      return `<article class="event">${badge}<div><h3>${fact(ctx, e.title, "Titel", esc)}</h3><div class="meta">${meta}</div>${
        e.description ? paragraphs(e.description, "desc") : ""
      }</div></article>`;
    })
    .join("");
  return `${head(s.heading, s.intro, "Termine")}<div class="events${s.variant === "cards" ? " events-cards" : ""}">${html}</div>`;
}

function team(ctx: Ctx, s: SectionOf<"team">): string {
  const html = s.items
    .map((p) => {
      const name = p.name.value ?? "";
      const photo = p.photoAssetId ? ctx.opts.assetResolver?.(p.photoAssetId) : null;
      const avatar = photo
        ? `<div class="avatar"><img src="${esc(photo.src)}" alt="${esc(name)}"></div>`
        : `<div class="avatar" aria-hidden="true">${esc(initials(name) || "?")}</div>`;
      return `<article class="card person">${avatar}<div><h3>${fact(ctx, p.name, "Name", esc)}</h3><p class="role">${fact(ctx, p.role, "Funktion", esc)}</p>${
        p.bio ? paragraphs(p.bio) : ""
      }</div></article>`;
    })
    .join("");
  return `${head(s.heading, s.intro, "Team")}<div class="grid${s.variant === "list" ? " team-list" : ""}">${html}</div>`;
}

function gigs(ctx: Ctx, s: SectionOf<"gigs">): string {
  const items = [...s.items].sort((a, b) => (a.date.value ?? "9999").localeCompare(b.date.value ?? "9999"));
  const when = (g: (typeof items)[number]) => fact(ctx, g.date, "Datum", (v) => esc(formatDate(v).long));
  const ticket = (g: (typeof items)[number]) =>
    g.ticketUrl
      ? fact(ctx, g.ticketUrl, "Ticketlink", (v) => `<a class="ticket" href="${esc(v)}" rel="noopener">Tickets</a>`)
      : "";
  const city = (g: (typeof items)[number]) => (g.city ? fact(ctx, g.city, "Stadt", esc) : "");
  if (s.variant === "table") {
    return `${head(s.heading, undefined, "Live")}<table class="gigs"><thead><tr><th>Datum</th><th>Location</th><th>Stadt</th><th><span class="skip">Tickets</span></th></tr></thead><tbody>${items
      .map(
        (g) =>
          `<tr><td class="when">${when(g)}</td><td>${fact(ctx, g.venue, "Location", esc)}</td><td>${city(g)}</td><td>${ticket(g)}</td></tr>`,
      )
      .join("")}</tbody></table>`;
  }
  return `${head(s.heading, undefined, "Live")}<div class="gig-list">${items
    .map(
      (g) =>
        `<div class="gig"><span class="when" style="font-family:var(--font-h);font-weight:700">${when(g)}</span><div><b>${fact(ctx, g.venue, "Location", esc)}</b> <span style="color:var(--muted)">${city(g)}</span></div>${ticket(g)}</div>`,
    )
    .join("")}</div>`;
}

function cta(ctx: Ctx, s: SectionOf<"cta">): string {
  const button = `<a class="btn" ${href(ctx, s.button.target)}>${esc(s.button.label)}</a>`;
  if (s.variant === "card") {
    return `<div class="cta-card"><div><h2>${esc(s.heading)}</h2>${s.body ? paragraphs(s.body) : ""}</div><div>${button}</div></div>`;
  }
  return `<h2>${esc(s.heading)}</h2>${s.body ? paragraphs(s.body) : ""}${button}`;
}

function section(ctx: Ctx, s: Section, index: number, altState: { alt: boolean }): string {
  if (s.type === "hero") return hero(ctx, s, index === 0);
  let inner: string;
  let cls = "section";
  switch (s.type) {
    case "text":
      inner = text(ctx, s);
      break;
    case "services":
      inner = services(ctx, s);
      break;
    case "gallery":
      inner = gallery(ctx, s);
      break;
    case "contact":
      inner = contact(ctx, s);
      break;
    case "openingHours":
      inner = openingHours(ctx, s);
      break;
    case "events":
      inner = events(ctx, s);
      break;
    case "team":
      inner = team(ctx, s);
      break;
    case "gigs":
      inner = gigs(ctx, s);
      break;
    case "cta":
      inner = cta(ctx, s);
      if (s.variant === "banner") cls = "section cta-banner";
      break;
  }
  if (!inner) return "";
  if (cls === "section") {
    // Abwechselnder Hintergrund für ruhigen Rhythmus.
    if (altState.alt) cls = "section alt";
    altState.alt = !altState.alt;
  }
  return `<section class="${cls}" id="${esc(s.id)}"><div class="wrap">${inner}</div></section>`;
}

// ---------- Seitenrahmen ----------

function header(ctx: Ctx, current: string): string {
  const site = ctx.site;
  const logo = site.meta.logoAssetId ? ctx.opts.assetResolver?.(site.meta.logoAssetId) : null;
  const mark = logo
    ? `<img src="${esc(logo.src)}" alt="" width="36" height="36" style="border-radius:var(--radius)">`
    : `<span class="brand-mark" aria-hidden="true">${esc(initials(site.meta.siteName).slice(0, 2))}</span>`;
  const nav = site.navigation.items
    .map((item) => {
      const page = site.pages.find((p) => p.id === item.pageId);
      if (!page) return "";
      const cur = page.id === current ? ' aria-current="page"' : "";
      return `<a href="${esc(pageFileName(page))}" data-page-id="${esc(page.id)}"${cur}>${esc(item.label)}</a>`;
    })
    .join("");
  const home = site.pages.find((p) => p.slug === "") ?? site.pages[0];
  return `<header class="site-header"><div class="wrap"><a class="brand" href="index.html"${home ? ` data-page-id="${esc(home.id)}"` : ""}>${mark}<span>${esc(site.meta.siteName)}</span></a><nav class="nav" aria-label="Hauptnavigation">${nav}</nav></div></header>`;
}

function footer(ctx: Ctx): string {
  const site = ctx.site;
  const b = site.business;
  const legal = (key: keyof typeof LEGAL_FILES, label: string) =>
    has(b.legal[key])
      ? `<li><a href="${LEGAL_FILES[key]}" data-page-id="legal-${key}">${label}</a></li>`
      : ctx.preview
        ? `<li>${missing(ctx, label)}</li>`
        : "";
  const contactItems = [
    has(b.phone) ? `<li><a href="tel:${esc(b.phone.value.replace(/[^+\d]/g, ""))}">${esc(b.phone.value)}</a></li>` : "",
    has(b.email) ? `<li><a href="mailto:${esc(b.email.value)}">${esc(b.email.value)}</a></li>` : "",
    has(b.address)
      ? `<li>${esc(b.address.value.street)}<br>${esc(b.address.value.postalCode)} ${esc(b.address.value.city)}</li>`
      : "",
  ].join("");
  const pages = site.navigation.items
    .map((item) => {
      const page = site.pages.find((p) => p.id === item.pageId);
      return page
        ? `<li><a href="${esc(pageFileName(page))}" data-page-id="${esc(page.id)}">${esc(item.label)}</a></li>`
        : "";
    })
    .join("");
  return `<footer class="site-footer"><div class="wrap"><div class="footer-grid"><div><h2>${esc(site.meta.siteName)}</h2>${
    site.meta.description ? `<p>${esc(site.meta.description)}</p>` : ""
  }</div>${contactItems ? `<div><h2>Kontakt</h2><ul>${contactItems}</ul></div>` : ""}<div><h2>Seiten</h2><ul>${pages}</ul></div><div><h2>Rechtliches</h2><ul>${legal(
    "imprint",
    "Impressum",
  )}${legal("privacyPolicy", "Datenschutz")}</ul></div></div><div class="footer-bottom"><span>© ${esc(site.meta.siteName)}</span></div></div></footer>`;
}

function document(ctx: Ctx, title: string, description: string | undefined, current: string, main: string): string {
  const site = ctx.site;
  return `<!doctype html>
<html lang="${esc(site.meta.language)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
${description ? `<meta name="description" content="${esc(description)}">\n` : ""}<meta name="generator" content="KI-Webmaster">
<link rel="stylesheet" href="styles.css">
</head>
<body>
<a class="skip" href="#inhalt">Zum Inhalt springen</a>
${header(ctx, current)}
<main id="inhalt">${main}</main>
${footer(ctx)}
</body>
</html>
`;
}

function renderPageHtml(ctx: Ctx, page: Page): string {
  const altState = { alt: false };
  const startsWithHero = page.sections[0]?.type === "hero";
  const title = startsWithHero
    ? ""
    : `<section class="section page-title"><div class="wrap"><h1>${esc(page.title)}</h1></div></section>`;
  const main = title + page.sections.map((s, i) => section(ctx, s, i, altState)).join("");
  return document(ctx, page.seo.title, page.seo.description ?? ctx.site.meta.description, page.id, main);
}

function renderLegalHtml(ctx: Ctx, key: keyof typeof LEGAL_FILES): string | null {
  const f = ctx.site.business.legal[key];
  if (!has(f)) return null;
  const label = key === "imprint" ? "Impressum" : "Datenschutzerklärung";
  const main = `<section class="section"><div class="wrap"><h1>${label}</h1><div class="legal-text" style="margin-top:2rem">${esc(f.value)}</div></div></section>`;
  return document(ctx, `${label} · ${ctx.site.meta.siteName}`, undefined, `legal-${key}`, main);
}

// ---------- Öffentliche API ----------

/** Rendert die vollständige statische Webseite: alle Seiten, Rechtstexte, Stylesheet. */
export function renderSite(site: SiteModel, opts: RenderOptions): StaticFile[] {
  const ctx: Ctx = { site, opts, preview: opts.mode === "preview" };
  const files: StaticFile[] = [
    { path: "styles.css", contentType: "text/css; charset=utf-8", body: buildCss(site.theme) },
  ];
  for (const page of site.pages) {
    files.push({ path: pageFileName(page), contentType: "text/html; charset=utf-8", body: renderPageHtml(ctx, page) });
  }
  for (const key of ["imprint", "privacyPolicy"] as const) {
    const html = renderLegalHtml(ctx, key);
    if (html) files.push({ path: LEGAL_FILES[key], contentType: "text/html; charset=utf-8", body: html });
  }
  return files;
}

/**
 * Rendert eine einzelne Seite als in sich geschlossenes HTML-Dokument (Stylesheet eingebettet),
 * z. B. für einen Vorschau-iframe. `pageId` darf auch `legal-imprint` / `legal-privacyPolicy` sein.
 */
export function renderPreviewDocument(site: SiteModel, pageId: string, opts: RenderOptions): string {
  const ctx: Ctx = { site, opts, preview: opts.mode === "preview" };
  let html: string | null = null;
  if (pageId === "legal-imprint") html = renderLegalHtml(ctx, "imprint");
  else if (pageId === "legal-privacyPolicy") html = renderLegalHtml(ctx, "privacyPolicy");
  else {
    const page = site.pages.find((p) => p.id === pageId) ?? site.pages[0];
    if (page) html = renderPageHtml(ctx, page);
  }
  return (html ?? "").replace('<link rel="stylesheet" href="styles.css">', `<style>${buildCss(site.theme)}</style>`);
}
