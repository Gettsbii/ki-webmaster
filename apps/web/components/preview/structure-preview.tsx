"use client";

import type { Business, Fact, FontId, Page, Section, SiteModel } from "@kiw/website-schema";
import { readableTextOn } from "@kiw/website-schema";
import type { CSSProperties, ReactNode } from "react";

/*
 * ÜBERGANGSLÖSUNG (ADR-016): Strukturvorschau des Webseitenmodells in React.
 * Zeigt echte Modelldaten mit Theme-Farben und -Schriften, ist aber NICHT der Renderer.
 * Sobald packages/website-renderer existiert, zeigt die App dessen HTML in einem sandboxed iframe
 * und diese Komponente entfällt.
 */

const FONT_STACKS: Record<FontId, string> = {
  "system-sans": "ui-sans-serif, system-ui, sans-serif",
  "system-serif": "ui-serif, Georgia, serif",
  inter: "Inter, ui-sans-serif, system-ui, sans-serif",
  "source-sans-3": "'Source Sans 3', ui-sans-serif, system-ui, sans-serif",
  "work-sans": "'Work Sans', ui-sans-serif, system-ui, sans-serif",
  merriweather: "Merriweather, Georgia, serif",
  lora: "Lora, Georgia, serif",
  "playfair-display": "'Playfair Display', Georgia, serif",
  "roboto-slab": "'Roboto Slab', Georgia, serif",
};

const RADIUS: Record<SiteModel["theme"]["radius"], string> = { none: "0px", sm: "4px", md: "8px", lg: "16px" };

const WEEKDAYS: Record<string, string> = {
  mon: "Montag",
  tue: "Dienstag",
  wed: "Mittwoch",
  thu: "Donnerstag",
  fri: "Freitag",
  sat: "Samstag",
  sun: "Sonntag",
};

function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-");
  return `${d}.${m}.${y}`;
}

/** Fehlende Faktenangabe: in der Vorschau sichtbar markiert, im späteren Export ausgeblendet. */
function Missing({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center rounded border border-amber-400 border-dashed bg-amber-50 px-1.5 py-0.5 text-amber-800 text-xs">
      {label} fehlt
    </span>
  );
}

function FactText<T>({ fact, label, format }: { fact: Fact<T> | undefined; label: string; format?: (v: T) => string }) {
  if (!fact || fact.value === null) return <Missing label={label} />;
  const text = format ? format(fact.value) : String(fact.value);
  return (
    <span title={fact.needsReview ? "Bitte prüfen" : undefined}>
      {text}
      {fact.needsReview && <span className="ml-1 text-amber-700 text-xs">(prüfen)</span>}
    </span>
  );
}

function ImagePlaceholder({ alt, className }: { alt: string; className?: string }) {
  return (
    <div
      role="img"
      aria-label={alt}
      className={`grid place-items-center bg-[color-mix(in_oklab,var(--s-primary)_18%,var(--s-surface))] p-3 text-center text-xs opacity-80 ${className ?? ""}`}
      style={{ borderRadius: "var(--s-radius)" }}
    >
      {alt}
    </div>
  );
}

function SiteButton({ children }: { children: ReactNode }) {
  return (
    <span
      className="inline-block px-4 py-2 font-medium text-sm"
      style={{ background: "var(--s-primary)", color: "var(--s-on-primary)", borderRadius: "var(--s-radius)" }}
    >
      {children}
    </span>
  );
}

function H2({ children }: { children: ReactNode }) {
  return (
    <h2 className="mb-4 font-bold text-2xl" style={{ fontFamily: "var(--s-heading)" }}>
      {children}
    </h2>
  );
}

function Paragraphs({ text, className }: { text: string; className?: string }) {
  return (
    <div className={`space-y-3 ${className ?? ""}`}>
      {text.split(/\n{2,}/).map((p) => (
        <p key={p}>{p}</p>
      ))}
    </div>
  );
}

function SectionView({ section, site }: { section: Section; site: SiteModel }) {
  const card = { background: "var(--s-surface)", borderRadius: "var(--s-radius)" } satisfies CSSProperties;
  switch (section.type) {
    case "hero": {
      const image = section.imageAssetId ? site.assets.find((a) => a.id === section.imageAssetId) : undefined;
      const content = (
        <div className="space-y-4">
          <h1 className="font-bold text-3xl leading-tight @2xl:text-5xl" style={{ fontFamily: "var(--s-heading)" }}>
            {section.heading}
          </h1>
          {section.subheading && <p className="text-lg opacity-80">{section.subheading}</p>}
          {section.cta && <SiteButton>{section.cta.label}</SiteButton>}
        </div>
      );
      if (section.variant === "split" && image) {
        return (
          <div className="grid items-center gap-8 @2xl:grid-cols-2">
            {content}
            <ImagePlaceholder alt={image.alt} className="aspect-[4/3]" />
          </div>
        );
      }
      if (section.variant === "image-background" && image) {
        return (
          <div
            className="px-6 py-16 text-center"
            style={{
              borderRadius: "var(--s-radius)",
              background: "linear-gradient(135deg, var(--s-primary), color-mix(in oklab, var(--s-primary) 55%, black))",
              color: "var(--s-on-primary)",
            }}
          >
            <div className="mx-auto max-w-2xl">{content}</div>
            <p className="mt-6 text-xs opacity-70">Hintergrundbild: {image.alt}</p>
          </div>
        );
      }
      return <div className="mx-auto max-w-2xl py-8 text-center">{content}</div>;
    }
    case "text":
      return (
        <div
          className={section.variant === "highlight" ? "p-6" : ""}
          style={section.variant === "highlight" ? card : undefined}
        >
          {section.heading && <H2>{section.heading}</H2>}
          <Paragraphs text={section.body} className="max-w-prose" />
        </div>
      );
    case "services":
      return (
        <div>
          <H2>{section.heading}</H2>
          {section.intro && <p className="mb-4 opacity-80">{section.intro}</p>}
          <div className={section.variant === "cards" ? "grid gap-4 @2xl:grid-cols-3" : "divide-y"}>
            {section.items.map((item) => (
              <div
                key={item.id}
                className={section.variant === "cards" ? "p-5" : "py-3"}
                style={section.variant === "cards" ? card : undefined}
              >
                <h3 className="font-semibold">{item.title}</h3>
                {item.description && <p className="mt-1 text-sm opacity-80">{item.description}</p>}
                {item.price && (
                  <p className="mt-2 font-medium text-sm" style={{ color: "var(--s-accent)" }}>
                    <FactText fact={item.price} label="Preis" />
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      );
    case "gallery":
      return (
        <div>
          {section.heading && <H2>{section.heading}</H2>}
          <div className="grid grid-cols-2 gap-3 @2xl:grid-cols-3">
            {section.items.map((item) => (
              <figure key={item.id}>
                <ImagePlaceholder alt={item.alt} className="aspect-square" />
                {item.caption && <figcaption className="mt-1 text-xs opacity-70">{item.caption}</figcaption>}
              </figure>
            ))}
          </div>
        </div>
      );
    case "contact":
      return (
        <div className="p-6" style={card}>
          <H2>{section.heading}</H2>
          {section.intro && <p className="mb-4 opacity-80">{section.intro}</p>}
          <ContactList business={site.business} />
        </div>
      );
    case "openingHours": {
      const hours = site.business.openingHours;
      return (
        <div>
          <H2>{section.heading}</H2>
          {hours.value === null ? (
            <Missing label="Öffnungszeiten" />
          ) : (
            <table className="text-sm">
              <tbody>
                {hours.value.regular.map((slot) => (
                  <tr key={`${slot.day}-${slot.opens}`}>
                    <td className="py-1 pr-6">{WEEKDAYS[slot.day]}</td>
                    <td className="py-1">
                      {slot.opens}–{slot.closes} Uhr
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {hours.value?.notes?.map((n) => (
            <p key={n} className="mt-2 text-sm opacity-80">
              {n}
            </p>
          ))}
        </div>
      );
    }
    case "events":
      return (
        <div>
          <H2>{section.heading}</H2>
          <ul className={section.variant === "cards" ? "grid gap-4 @2xl:grid-cols-2" : "space-y-3"}>
            {section.items.map((item) => (
              <li key={item.id} className="flex gap-4 p-4" style={card}>
                <div className="min-w-20 font-semibold text-sm" style={{ color: "var(--s-primary)" }}>
                  <FactText fact={item.date} label="Datum" format={formatDate} />
                  {item.time && (
                    <div className="font-normal opacity-80">
                      <FactText fact={item.time} label="Uhrzeit" format={(t) => `${t} Uhr`} />
                    </div>
                  )}
                </div>
                <div>
                  <h3 className="font-semibold">
                    <FactText fact={item.title} label="Titel" />
                  </h3>
                  <p className="text-sm opacity-80">
                    <FactText fact={item.location} label="Ort" />
                  </p>
                  {item.description && <p className="mt-1 text-sm">{item.description}</p>}
                </div>
              </li>
            ))}
          </ul>
        </div>
      );
    case "team":
      return (
        <div>
          <H2>{section.heading}</H2>
          <div className="grid gap-4 @md:grid-cols-2 @2xl:grid-cols-3">
            {section.items.map((item) => (
              <div key={item.id} className="p-5 text-center" style={card}>
                <div
                  className="mx-auto mb-3 size-16 rounded-full"
                  style={{ background: "color-mix(in oklab, var(--s-primary) 25%, var(--s-surface))" }}
                  aria-hidden
                />
                <h3 className="font-semibold">
                  <FactText fact={item.name} label="Name" />
                </h3>
                <p className="text-sm opacity-80">
                  <FactText fact={item.role} label="Funktion" />
                </p>
                {item.bio && <p className="mt-2 text-sm">{item.bio}</p>}
              </div>
            ))}
          </div>
        </div>
      );
    case "gigs":
      return (
        <div>
          <H2>{section.heading}</H2>
          <div className="divide-y" style={card}>
            {section.items.map((item) => (
              <div key={item.id} className="flex flex-wrap items-center gap-x-6 gap-y-1 p-4 text-sm">
                <span className="min-w-24 font-semibold" style={{ color: "var(--s-primary)" }}>
                  <FactText fact={item.date} label="Datum" format={formatDate} />
                </span>
                <span className="flex-1">
                  <FactText fact={item.venue} label="Ort" />
                  {item.city?.value && <span className="opacity-70"> · {item.city.value}</span>}
                </span>
                {item.ticketUrl?.value && <span style={{ color: "var(--s-accent)" }}>Tickets →</span>}
              </div>
            ))}
          </div>
        </div>
      );
    case "cta":
      return (
        <div
          className="p-8 text-center"
          style={{
            borderRadius: "var(--s-radius)",
            background: section.variant === "banner" ? "var(--s-primary)" : "var(--s-surface)",
            color: section.variant === "banner" ? "var(--s-on-primary)" : undefined,
          }}
        >
          <h2 className="font-bold text-2xl" style={{ fontFamily: "var(--s-heading)" }}>
            {section.heading}
          </h2>
          {section.body && <p className="mt-2 opacity-90">{section.body}</p>}
          <div className="mt-4">
            <span
              className="inline-block px-4 py-2 font-medium text-sm"
              style={{
                borderRadius: "var(--s-radius)",
                background: section.variant === "banner" ? "var(--s-on-primary)" : "var(--s-primary)",
                color: section.variant === "banner" ? "var(--s-primary)" : "var(--s-on-primary)",
              }}
            >
              {section.button.label}
            </span>
          </div>
        </div>
      );
  }
}

function ContactList({ business }: { business: Business }) {
  return (
    <dl className="grid gap-2 text-sm @md:grid-cols-[8rem_1fr]">
      <dt className="opacity-70">Name</dt>
      <dd>
        <FactText fact={business.name} label="Name" />
      </dd>
      <dt className="opacity-70">Adresse</dt>
      <dd>
        <FactText fact={business.address} label="Adresse" format={(a) => `${a.street}, ${a.postalCode} ${a.city}`} />
      </dd>
      <dt className="opacity-70">Telefon</dt>
      <dd>
        <FactText fact={business.phone} label="Telefon" />
      </dd>
      <dt className="opacity-70">E-Mail</dt>
      <dd>
        <FactText fact={business.email} label="E-Mail" />
      </dd>
    </dl>
  );
}

export interface StructurePreviewProps {
  site: SiteModel;
  pageId?: string;
  onNavigate?: (pageId: string) => void;
}

export function StructurePreview({ site, pageId, onNavigate }: StructurePreviewProps) {
  const page: Page = site.pages.find((p) => p.id === pageId) ?? (site.pages[0] as Page);
  const { colors, fonts, radius } = site.theme;
  const vars = {
    "--s-primary": colors.primary,
    "--s-on-primary": readableTextOn(colors.primary),
    "--s-secondary": colors.secondary,
    "--s-accent": colors.accent,
    "--s-surface": colors.surface,
    "--s-radius": RADIUS[radius],
    "--s-heading": FONT_STACKS[fonts.heading],
    background: colors.background,
    color: colors.text,
    fontFamily: FONT_STACKS[fonts.body],
  } as CSSProperties;

  return (
    <div className="@container min-h-full" style={vars}>
      <header
        className="flex flex-wrap items-center justify-between gap-3 border-b px-6 py-4"
        style={{ borderColor: "var(--s-surface)" }}
      >
        <span className="font-bold" style={{ fontFamily: "var(--s-heading)", color: "var(--s-primary)" }}>
          {site.meta.siteName}
        </span>
        <nav aria-label="Navigation der Vorschau" className="flex flex-wrap gap-4 text-sm">
          {site.navigation.items.map((item) => (
            <button
              key={item.pageId}
              type="button"
              onClick={() => onNavigate?.(item.pageId)}
              className="underline-offset-4 hover:underline"
              style={item.pageId === page.id ? { color: "var(--s-primary)", fontWeight: 600 } : undefined}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </header>
      <div className="space-y-12 px-6 py-10">
        {page.sections.map((section) => (
          <section key={section.id}>
            <SectionView section={section} site={site} />
          </section>
        ))}
        {page.sections.length === 0 && <p className="opacity-60">Diese Seite hat noch keine Abschnitte.</p>}
      </div>
      <footer className="flex flex-wrap gap-4 px-6 py-6 text-xs" style={{ background: "var(--s-surface)" }}>
        <span>© {site.meta.siteName}</span>
        <span>
          Impressum: {site.business.legal.imprint.value === null ? <Missing label="Impressum" /> : "vorhanden"}
        </span>
        <span>
          Datenschutz:{" "}
          {site.business.legal.privacyPolicy.value === null ? <Missing label="Datenschutzerklärung" /> : "vorhanden"}
        </span>
      </footer>
    </div>
  );
}
