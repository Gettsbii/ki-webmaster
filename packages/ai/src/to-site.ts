import {
  CURRENT_SCHEMA_VERSION,
  contrastRatio,
  type Fact,
  missingFact,
  type Page,
  readableTextOn,
  type Section,
  type SiteModel,
} from "@kiw/website-schema";
import type { Draft, DraftSection } from "./draft";
import { SourceText } from "./source-check";

/** Ein Faktenfeld, das nicht übernommen wurde, weil es nicht im Quelltext belegt ist. */
export interface DroppedFact {
  field: string;
  value: string;
}

export interface ConversionReport {
  /** Übernommene Faktenangaben (im Quelltext belegt). */
  verified: number;
  /** Verworfene Angaben – die KI hat sie geliefert, im Text der alten Seite stehen sie aber nicht. */
  dropped: DroppedFact[];
}

const SHORT = 200;
const LONG = 5000;

function clip(value: string | null | undefined, max: number): string | undefined {
  const v = value?.trim();
  if (!v) return undefined;
  return v.length > max ? `${v.slice(0, max - 1).trimEnd()}…` : v;
}

function slugify(value: string): string {
  return value
    .normalize("NFKD")
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/, "");
}

/** Setzt optionale Eigenschaften nur, wenn ein Wert vorliegt (exactOptionalPropertyTypes). */
function withOptional<T extends object>(base: T, extra: Record<string, unknown>): T {
  const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const [k, v] of Object.entries(extra)) if (v !== undefined) out[k] = v;
  return out as T;
}

/**
 * Wandelt den KI-Entwurf deterministisch in ein `SiteModel` um.
 * - Faktenfelder werden nur übernommen, wenn sie im Quelltext belegt sind (Herkunft „imported“).
 * - Termine, Uhrzeiten und Öffnungszeiten sind Interpretationen und werden zusätzlich zur Prüfung markiert.
 * - Unlesbare Farbkombinationen werden korrigiert.
 */
export function draftToSiteModel(
  draft: Draft,
  source: { url: string; text: string },
): { site: SiteModel; report: ConversionReport } {
  const src = new SourceText(source.text);
  const report: ConversionReport = { verified: 0, dropped: [] };
  const provenance = { source: "imported" as const, sourceUrl: source.url };

  function fact<T>(
    field: string,
    value: T | null | undefined,
    found: boolean,
    display: string,
    needsReview = false,
  ): Fact<T> {
    if (value === null || value === undefined || (typeof value === "string" && value.trim() === ""))
      return missingFact();
    if (!found) {
      report.dropped.push({ field, value: display });
      return missingFact();
    }
    report.verified++;
    return { value, provenance, needsReview };
  }
  const textFact = (field: string, value: string | null | undefined) => {
    const v = clip(value, SHORT);
    return fact(field, v, v ? src.hasText(v) : false, v ?? "");
  };

  // ---- Seiten und IDs ----
  const usedSlugs = new Set<string>();
  const pageMeta = draft.pages.slice(0, 20).map((p, i) => {
    let slug = i === 0 ? "" : slugify(p.slug || p.title) || `seite-${i + 1}`;
    if (slug === "" && i > 0) slug = `seite-${i + 1}`;
    while (usedSlugs.has(slug)) slug = `${slug}-${i + 1}`;
    usedSlugs.add(slug);
    return { id: i === 0 ? "start" : slug, slug, draftSlug: slugify(p.slug), draft: p };
  });
  const home = pageMeta[0];
  const contactPage = pageMeta.find((p) => p.draft.sections.some((s) => s.type === "contact"));
  const resolvePage = (ref: string | null | undefined): string => {
    const r = slugify(ref ?? "");
    if (!r) return home?.id ?? "start";
    return (
      pageMeta.find((p) => p.slug === r || p.draftSlug === r || p.id === r)?.id ??
      contactPage?.id ??
      home?.id ??
      "start"
    );
  };

  function section(s: DraftSection, id: string): Section | null {
    const item = (j: number) => `${id}-${j + 1}`;
    switch (s.type) {
      case "hero": {
        const label = clip(s.ctaLabel, SHORT);
        return withOptional<Section>(
          // Ohne Bilder (Bildimport folgt) wirkt „split“ leer; dann zentriert.
          {
            id,
            type: "hero",
            variant: s.variant === "image-background" ? s.variant : "centered",
            heading: clip(s.heading, SHORT) ?? "Willkommen",
          },
          {
            subheading: clip(s.subheading, LONG),
            cta: label ? { label, target: { kind: "page", pageId: resolvePage(s.ctaPage) } } : undefined,
          },
        );
      }
      case "text": {
        const body = clip(s.body, LONG);
        if (!body) return null;
        return withOptional<Section>(
          { id, type: "text", variant: s.variant ?? "plain", body },
          { heading: clip(s.heading, SHORT) },
        );
      }
      case "services":
        return withOptional<Section>(
          {
            id,
            type: "services",
            variant: s.variant ?? "cards",
            heading: clip(s.heading, SHORT) ?? "Leistungen",
            items: s.items.slice(0, 50).flatMap((it, j) => {
              const title = clip(it.title, SHORT);
              if (!title) return [];
              const price = clip(it.price, SHORT);
              return [
                withOptional(
                  { id: item(j), title },
                  {
                    description: clip(it.description, LONG),
                    price: price ? fact(`Preis „${title}“`, price, src.hasText(price), price) : undefined,
                  },
                ),
              ];
            }),
          },
          { intro: clip(s.intro, LONG) },
        );
      case "contact":
        return withOptional<Section>(
          { id, type: "contact", variant: s.variant ?? "split", heading: clip(s.heading, SHORT) ?? "Kontakt" },
          { intro: clip(s.intro, LONG) },
        );
      case "openingHours":
        return {
          id,
          type: "openingHours",
          variant: s.variant ?? "table",
          heading: clip(s.heading, SHORT) ?? "Öffnungszeiten",
        };
      case "events":
        return withOptional<Section>(
          {
            id,
            type: "events",
            variant: s.variant ?? "list",
            heading: clip(s.heading, SHORT) ?? "Termine",
            items: s.items.slice(0, 100).map((e, j) => {
              const title = clip(e.title, SHORT);
              const date = /^\d{4}-\d{2}-\d{2}$/.test(e.date) ? e.date : null;
              const time = e.time && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(e.time) ? e.time : null;
              const location = clip(e.location, SHORT);
              const label = title ?? `Termin ${j + 1}`;
              return withOptional(
                {
                  id: item(j),
                  title: textFact(`Termin „${label}“`, title),
                  date: fact(`Datum „${label}“`, date, date ? src.hasDate(date) : false, e.date, true),
                  location: textFact(`Ort „${label}“`, location),
                },
                {
                  time: time ? fact(`Uhrzeit „${label}“`, time, src.hasTime(time), time, true) : undefined,
                  description: clip(e.description, LONG),
                },
              );
            }),
          },
          { intro: clip(s.intro, LONG) },
        );
      case "team":
        return withOptional<Section>(
          {
            id,
            type: "team",
            variant: s.variant ?? "grid",
            heading: clip(s.heading, SHORT) ?? "Team",
            items: s.items.slice(0, 100).map((p, j) =>
              withOptional(
                {
                  id: item(j),
                  name: textFact("Name", clip(p.name, SHORT)),
                  role: textFact(`Funktion von „${p.name}“`, clip(p.role, SHORT)),
                },
                { bio: clip(p.bio, LONG) },
              ),
            ),
          },
          { intro: clip(s.intro, LONG) },
        );
      case "gigs":
        return {
          id,
          type: "gigs",
          variant: s.variant ?? "list",
          heading: clip(s.heading, SHORT) ?? "Auftritte",
          items: s.items.slice(0, 200).map((g, j) => {
            const date = /^\d{4}-\d{2}-\d{2}$/.test(g.date) ? g.date : null;
            const venue = clip(g.venue, SHORT);
            const city = clip(g.city, SHORT);
            const url = g.ticketUrl && /^https?:\/\/\S+$/.test(g.ticketUrl) ? g.ticketUrl : null;
            const label = venue ?? `Auftritt ${j + 1}`;
            return withOptional(
              {
                id: item(j),
                date: fact(`Datum „${label}“`, date, date ? src.hasDate(date) : false, g.date, true),
                venue: textFact("Location", venue),
              },
              {
                city: city ? textFact(`Stadt „${label}“`, city) : undefined,
                ticketUrl: url ? fact(`Ticketlink „${label}“`, url, src.hasUrl(url), url) : undefined,
              },
            );
          }),
        };
      case "cta": {
        const label = clip(s.buttonLabel, SHORT) ?? "Kontakt";
        return withOptional<Section>(
          {
            id,
            type: "cta",
            variant: s.variant ?? "banner",
            heading: clip(s.heading, SHORT) ?? "Kontakt aufnehmen",
            button: { label, target: { kind: "page", pageId: resolvePage(s.targetPage) } },
          },
          { body: clip(s.body, LONG) },
        );
      }
    }
  }

  const pages: Page[] = pageMeta.map(({ id, slug, draft: p }) => {
    const title = clip(p.title, SHORT) ?? "Seite";
    return {
      id,
      slug,
      title,
      seo: withOptional(
        { title: clip(`${title} · ${draft.siteName}`, SHORT) ?? title },
        { description: clip(p.seoDescription, 300) },
      ),
      sections: p.sections
        .slice(0, 30)
        .map((s, j) => section(s, `${id}-${j + 1}`))
        .filter((s): s is Section => s !== null),
    };
  });

  // ---- Unternehmensangaben ----
  const b = draft.business;
  const street = clip(b.street, SHORT);
  const postalCode = b.postalCode?.trim();
  const city = clip(b.city, SHORT);
  const address =
    street && postalCode && city && postalCode.length >= 3 && postalCode.length <= 12
      ? fact(
          "Adresse",
          { street, postalCode, city },
          src.hasText(street) && src.hasText(postalCode) && src.hasText(city),
          `${street}, ${postalCode} ${city}`,
        )
      : missingFact();
  const slots = (b.openingHours ?? []).filter(
    (s) =>
      /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(s.opens) && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(s.closes) && s.opens < s.closes,
  );
  const notes = (b.openingNotes ?? []).map((n) => clip(n, SHORT)).filter((n): n is string => !!n && src.hasText(n));
  const openingHours =
    slots.length > 0
      ? fact(
          "Öffnungszeiten",
          withOptional({ regular: slots.slice(0, 28) }, { notes: notes.length ? notes.slice(0, 10) : undefined }),
          slots.every((s) => src.hasTime(s.opens) && src.hasTime(s.closes)),
          slots.map((s) => `${s.day} ${s.opens}–${s.closes}`).join(", "),
          true,
        )
      : missingFact();
  const email = b.email?.trim();
  const phone = b.phone?.trim();
  const legal = (field: string, value: string | null | undefined) => {
    const v = value?.trim();
    return fact(field, v && v.length <= 50_000 ? v : null, v ? src.hasText(v) : false, `${v?.slice(0, 60) ?? ""}…`);
  };

  // ---- Theme mit Lesbarkeitskorrektur ----
  const t = draft.theme;
  const colors = {
    primary: t.primary,
    secondary: t.secondary,
    accent: t.accent,
    background: t.background,
    surface: t.surface,
    text: t.text,
  };
  if (contrastRatio(colors.text, colors.background) < 4.5 || contrastRatio(colors.text, colors.surface) < 4.5) {
    colors.text = readableTextOn(colors.background);
    if (contrastRatio(colors.text, colors.surface) < 4.5) colors.surface = colors.background;
  }

  const siteName = clip(draft.siteName, SHORT) ?? "Meine Webseite";
  const site: SiteModel = {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    meta: withOptional(
      { language: "de", siteName, industry: draft.industry },
      { description: clip(draft.description, 300) },
    ),
    theme: {
      colors,
      fonts: { heading: t.headingFont, body: t.bodyFont },
      radius: t.radius,
      layoutVariant: t.layoutVariant,
    },
    business: {
      name: textFact("Name", clip(b.name, SHORT)),
      email: fact(
        "E-Mail-Adresse",
        email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : null,
        email ? src.hasEmail(email) : false,
        email ?? "",
      ),
      phone: fact(
        "Telefonnummer",
        phone && /^\+?[0-9 ()/-]{5,30}$/.test(phone) ? phone : null,
        phone ? src.hasPhone(phone) : false,
        phone ?? "",
      ),
      address,
      openingHours,
      legal: { imprint: legal("Impressum", b.imprint), privacyPolicy: legal("Datenschutzerklärung", b.privacyPolicy) },
    },
    navigation: {
      items: pageMeta
        .slice(0, 12)
        .map(({ id, draft: p }) => ({ label: clip(p.navLabel, SHORT) ?? clip(p.title, SHORT) ?? id, pageId: id })),
    },
    pages,
    assets: [],
  };
  return { site, report };
}
