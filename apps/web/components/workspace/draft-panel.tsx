"use client";

import type { ConversionReport } from "@kiw/ai";
import type { SiteModel, ValidationIssue } from "@kiw/website-schema";
import { FIXTURE_LABELS, FIXTURE_NAMES, type FixtureName } from "@kiw/website-schema/fixtures";
import { AlertTriangle, CircleCheck, ShieldCheck, Sparkles } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { DemoBadge } from "./demo-badge";
import { collectFactHints } from "./fact-hints";

export function DraftPanel({
  origin,
  report,
  onBackToImport,
  fixture,
  onFixture,
  site,
  warnings,
  onNext,
}: {
  origin: "ai" | "example" | null;
  report: ConversionReport | null;
  onBackToImport: () => void;
  fixture: FixtureName;
  onFixture: (f: FixtureName) => void;
  site: SiteModel;
  warnings: ValidationIssue[];
  onNext: () => void;
}) {
  const hints = collectFactHints(site);
  const sectionCount = site.pages.reduce((n, p) => n + p.sections.length, 0);
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-semibold text-lg">Entwurf</h2>
        {origin === "example" && <DemoBadge>Beispielseite</DemoBadge>}
      </div>
      {origin === "ai" ? (
        <div className="space-y-3">
          <Alert className="border-emerald-400/30 bg-emerald-400/10">
            <Sparkles className="text-emerald-400" aria-hidden />
            <AlertDescription>
              Claude hat diesen Entwurf aus Ihrem Text erstellt. Rechts sehen Sie die neue Webseite.
            </AlertDescription>
          </Alert>
          {report && (
            <div className="rounded-lg border p-4 text-sm">
              <p className="flex items-center gap-2 font-medium">
                <ShieldCheck className="size-4 text-emerald-400" aria-hidden /> Faktenprüfung
              </p>
              <p className="mt-1 text-muted-foreground">
                {report.verified} Angaben stehen wörtlich in Ihrem Text und wurden übernommen.
              </p>
              {report.dropped.length > 0 && (
                <>
                  <p className="mt-2 text-muted-foreground">
                    Nicht übernommen, weil sie nicht in Ihrem Text stehen ({report.dropped.length}):
                  </p>
                  <ul className="mt-1 list-disc space-y-0.5 pl-5 text-muted-foreground">
                    {report.dropped.slice(0, 8).map((d) => (
                      <li key={`${d.field}-${d.value}`}>
                        {d.field}: <span className="text-foreground">{d.value}</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          )}
          <button type="button" onClick={onBackToImport} className="text-primary text-sm hover:underline">
            Text ändern und neu erstellen
          </button>
        </div>
      ) : (
        <>
          <Alert className="border-amber-400/30 bg-amber-400/10">
            <AlertDescription>
              Sie sehen eine fiktive Beispielseite. Für Ihren eigenen Entwurf fügen Sie im Schritt „Import“ den Text
              Ihrer alten Webseite ein.
            </AlertDescription>
          </Alert>
          {/* MOCK: Fiktive Beispielseiten als Alternative zum KI-Entwurf. */}
          <fieldset className="grid gap-2">
            <legend className="mb-2 font-medium text-sm">Beispielseite</legend>
            {FIXTURE_NAMES.map((name) => (
              <label
                key={name}
                className={cn(
                  "flex cursor-pointer items-center justify-between rounded-lg border px-3 py-2 text-sm has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
                  name === fixture && "border-primary bg-primary/5",
                )}
              >
                <span>{FIXTURE_LABELS[name]} (fiktiv)</span>
                <input
                  type="radio"
                  name="fixture"
                  value={name}
                  checked={name === fixture}
                  onChange={() => onFixture(name)}
                  className="accent-primary"
                />
              </label>
            ))}
          </fieldset>
          <button type="button" onClick={onBackToImport} className="text-primary text-sm hover:underline">
            Eigenen Entwurf aus meinem Text erstellen
          </button>
        </>
      )}

      <div className="rounded-lg border p-4 text-sm">
        <p className="font-medium">Modell geprüft</p>
        <p className="mt-1 text-muted-foreground">
          {site.pages.length} Seiten · {sectionCount} Abschnitte · Branche: {site.meta.industry}
        </p>
      </div>

      <div className="space-y-2">
        <h3 className="font-medium text-sm">Hinweise</h3>
        {hints.length === 0 && warnings.length === 0 ? (
          <p className="flex items-center gap-2 text-emerald-400 text-sm">
            <CircleCheck className="size-4" aria-hidden /> Alle Angaben vorhanden.
          </p>
        ) : (
          <ul className="space-y-1.5 text-sm">
            {[...warnings.map((w) => w.message), ...hints].map((text) => (
              <li key={text} className="flex gap-2">
                <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-400" aria-hidden />
                <span>{text}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <Button className="w-full" onClick={onNext}>
        Weiter zum Bearbeiten
      </Button>
    </div>
  );
}
