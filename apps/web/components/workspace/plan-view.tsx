"use client";

import { AlertTriangle, CheckCircle2, FileText, Globe, Palette } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Generation } from "./use-generation";

const SECTION_LABELS: Record<string, string> = {
  hero: "Einstieg",
  text: "Text",
  services: "Leistungen",
  contact: "Kontakt",
  openingHours: "Öffnungszeiten",
  events: "Termine",
  team: "Team",
  gigs: "Auftritte",
  cta: "Aufruf",
};

/** Rechte Spalte während der Planfreigabe: Zusammenfassung, Fundstücke, Gestaltung und Seitenplan. */
export function PlanView({ gen }: { gen: Generation }) {
  const plan = gen.plan;
  if (!plan) return null;
  const colors = plan.style.theme;
  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-8">
      <div className="rounded-2xl border bg-background p-6 shadow-sm">
        <p className="font-medium text-primary text-xs uppercase tracking-wider">Plan für Ihre neue Webseite</p>
        <h2 className="mt-1 font-bold text-2xl tracking-tight">{plan.siteName}</h2>
        <p className="mt-3 text-muted-foreground">{plan.summary}</p>
        {gen.imported && (
          <div className="mt-5 border-t pt-4">
            <p className="flex items-center gap-2 font-medium text-sm">
              <Globe className="size-4 text-primary" aria-hidden /> Gelesene Seiten ({gen.imported.pages.length})
            </p>
            <ul className="mt-2 flex flex-wrap gap-1.5 text-xs">
              {gen.imported.pages.map((p) => (
                <li
                  key={p.url}
                  className="max-w-full truncate rounded-full border px-2.5 py-0.5 text-muted-foreground"
                  title={p.url}
                >
                  {p.title || new URL(p.url).pathname}
                </li>
              ))}
            </ul>
            {gen.imported.skipped.length > 0 && (
              <p className="mt-2 text-muted-foreground text-xs">
                {gen.imported.skipped.length} Seiten übersprungen (z. B. nicht erlaubt oder nicht erreichbar).
              </p>
            )}
          </div>
        )}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border bg-background p-6 shadow-sm">
          <h3 className="flex items-center gap-2 font-semibold">
            <CheckCircle2 className="size-4 text-emerald-400" aria-hidden /> Gefunden
          </h3>
          <ul className="mt-3 space-y-2 text-sm">
            {plan.found.map((f) => (
              <li key={f.label}>
                <span className="font-medium">{f.label}:</span>{" "}
                <span className="text-muted-foreground">{f.detail}</span>
              </li>
            ))}
          </ul>
          {plan.missing.length > 0 && (
            <>
              <h3 className="mt-5 flex items-center gap-2 font-semibold">
                <AlertTriangle className="size-4 text-amber-400" aria-hidden /> Fehlt oder unklar
              </h3>
              <ul className="mt-2 flex flex-wrap gap-2 text-sm">
                {plan.missing.map((m) => (
                  <li
                    key={m}
                    className="rounded-full border border-amber-400/30 bg-amber-400/10 px-2.5 py-0.5 text-amber-200"
                  >
                    {m}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        <div className="rounded-2xl border bg-background p-6 shadow-sm">
          <h3 className="flex items-center gap-2 font-semibold">
            <Palette className="size-4 text-primary" aria-hidden /> Gestaltung
          </h3>
          <p className="mt-3 text-muted-foreground text-sm">{plan.style.mood}</p>
          <ul className="mt-4 flex gap-2" aria-label="Farben">
            {(["primary", "secondary", "accent", "background", "surface", "text"] as const).map((key) => (
              <li
                key={key}
                title={colors[key]}
                className="size-9 rounded-lg border shadow-xs"
                style={{ background: colors[key] }}
              />
            ))}
          </ul>
          <p className="mt-3 text-muted-foreground text-xs">
            Schriften: {colors.headingFont} / {colors.bodyFont} · Stil: {colors.layoutVariant}
          </p>
        </div>
      </div>

      <div className="rounded-2xl border bg-background p-6 shadow-sm">
        <h3 className="flex items-center gap-2 font-semibold">
          <FileText className="size-4 text-primary" aria-hidden /> Seiten
        </h3>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {plan.pages.map((page, i) => {
            const on = gen.included[i] ?? true;
            return (
              <li key={`${page.slug}-${page.title}`}>
                <label
                  className={cn(
                    "flex h-full cursor-pointer gap-3 rounded-xl border p-4 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
                    on ? "border-primary/40 bg-primary/5" : "opacity-60",
                    i === 0 && "cursor-default",
                  )}
                >
                  <input
                    type="checkbox"
                    checked={on}
                    disabled={i === 0}
                    onChange={() => gen.togglePage(i)}
                    className="mt-1 accent-primary"
                  />
                  <span className="min-w-0">
                    <span className="block font-medium">
                      {page.title}{" "}
                      {i === 0 && <span className="font-normal text-muted-foreground text-xs">(Startseite)</span>}
                    </span>
                    <span className="block text-muted-foreground text-sm">{page.purpose}</span>
                    <span className="mt-2 flex flex-wrap gap-1.5">
                      {page.sections.map((s) => (
                        <span
                          key={`${s.type}-${s.heading}`}
                          title={s.note}
                          className="rounded-md border bg-background px-2 py-0.5 text-xs"
                        >
                          {SECTION_LABELS[s.type] ?? s.type}: {s.heading}
                        </span>
                      ))}
                    </span>
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
