"use client";

import type { SiteModel, ValidationIssue } from "@kiw/website-schema";
import { FIXTURE_LABELS, FIXTURE_NAMES, type FixtureName } from "@kiw/website-schema/fixtures";
import { AlertTriangle, CircleCheck } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { DemoBadge } from "./demo-badge";
import { collectFactHints } from "./fact-hints";

export function DraftPanel({
  fixture,
  onFixture,
  site,
  warnings,
  onNext,
}: {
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
        <DemoBadge />
      </div>
      <Alert className="border-amber-300 bg-amber-50/60">
        <AlertDescription>
          Die KI-Generierung ist noch nicht angebunden. Wählen Sie eine fiktive Beispielseite, um den Ablauf zu sehen.
        </AlertDescription>
      </Alert>
      {/* MOCK: Auswahl einer Beispielseite statt KI-Entwurf (F-025 bis F-028, M4). */}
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

      <div className="rounded-lg border p-4 text-sm">
        <p className="font-medium">Modell geprüft</p>
        <p className="mt-1 text-muted-foreground">
          {site.pages.length} Seiten · {sectionCount} Abschnitte · Branche: {site.meta.industry}
        </p>
      </div>

      <div className="space-y-2">
        <h3 className="font-medium text-sm">Hinweise</h3>
        {hints.length === 0 && warnings.length === 0 ? (
          <p className="flex items-center gap-2 text-emerald-700 text-sm">
            <CircleCheck className="size-4" aria-hidden /> Alle Angaben vorhanden.
          </p>
        ) : (
          <ul className="space-y-1.5 text-sm">
            {[...warnings.map((w) => w.message), ...hints].map((text) => (
              <li key={text} className="flex gap-2">
                <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600" aria-hidden />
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
