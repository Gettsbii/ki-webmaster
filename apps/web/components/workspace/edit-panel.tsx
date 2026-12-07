"use client";

import {
  type ChangeOperation,
  FONT_IDS,
  type FontId,
  type SiteModel,
  type ThemeColors,
  type ValidationIssue,
} from "@kiw/website-schema";
import { AlertTriangle, Undo2 } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

export type ApplyFn = (ops: ChangeOperation[], coalesceKey?: string) => string | null;

const COLOR_FIELDS: { key: keyof ThemeColors; label: string }[] = [
  { key: "primary", label: "Hauptfarbe" },
  { key: "accent", label: "Akzent" },
  { key: "background", label: "Hintergrund" },
  { key: "surface", label: "Flächen" },
  { key: "text", label: "Text" },
];

const FONT_LABELS: Record<FontId, string> = {
  "system-sans": "System (serifenlos)",
  "system-serif": "System (mit Serifen)",
  inter: "Inter",
  "source-sans-3": "Source Sans 3",
  "work-sans": "Work Sans",
  merriweather: "Merriweather",
  lora: "Lora",
  "playfair-display": "Playfair Display",
  "roboto-slab": "Roboto Slab",
};

const selectClass =
  "h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50";

/** Textfeld, das erst gültige Werte übernimmt und Fehler aus der Modellvalidierung anzeigt. */
function TextField({ label, value, onApply }: { label: string; value: string; onApply: (v: string) => string | null }) {
  const id = useId();
  const [draft, setDraft] = useState(value);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => setDraft(value), [value]);
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        value={draft}
        aria-invalid={error !== null}
        aria-describedby={error ? `${id}-err` : undefined}
        onChange={(e) => {
          setDraft(e.target.value);
          setError(onApply(e.target.value));
        }}
      />
      {error && (
        <p id={`${id}-err`} className="text-destructive text-xs">
          {error}
        </p>
      )}
    </div>
  );
}

export function EditPanel({
  site,
  apply,
  warnings,
  canUndo,
  onUndo,
  onNext,
}: {
  site: SiteModel;
  apply: ApplyFn;
  warnings: ValidationIssue[];
  canUndo: boolean;
  onUndo: () => void;
  onNext: () => void;
}) {
  const hero = site.pages[0]?.sections.find((s) => s.type === "hero");
  const contrast = warnings.filter((w) => w.code === "LOW_CONTRAST");

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-semibold text-lg">Bearbeiten</h2>
        <Button variant="outline" size="sm" onClick={onUndo} disabled={!canUndo}>
          <Undo2 aria-hidden /> Rückgängig
        </Button>
      </div>
      <p className="text-muted-foreground text-xs">
        Änderungen wirken sofort in der Vorschau, werden aber noch nicht gespeichert.
      </p>

      <fieldset className="space-y-3">
        <legend className="mb-2 font-medium text-sm">Farben</legend>
        <div className="grid grid-cols-2 gap-3">
          {COLOR_FIELDS.map(({ key, label }) => (
            <label key={key} className="flex items-center gap-2 text-sm">
              <input
                type="color"
                value={site.theme.colors[key]}
                onChange={(e) => apply([{ op: "theme.setColors", colors: { [key]: e.target.value } }], `color-${key}`)}
                className="size-8 cursor-pointer rounded border bg-transparent p-0.5"
              />
              <span>{label}</span>
            </label>
          ))}
        </div>
        {contrast.map((w) => (
          <p key={w.message} className="flex gap-2 text-amber-800 text-xs">
            <AlertTriangle className="size-3.5 shrink-0" aria-hidden /> {w.message}
          </p>
        ))}
      </fieldset>

      <Separator />

      <fieldset className="grid grid-cols-2 gap-3">
        <legend className="mb-2 font-medium text-sm">Schriften und Form</legend>
        {(["heading", "body"] as const).map((slot) => (
          <div key={slot} className="space-y-1.5">
            <Label htmlFor={`font-${slot}`}>{slot === "heading" ? "Überschriften" : "Fließtext"}</Label>
            <select
              id={`font-${slot}`}
              className={selectClass}
              value={site.theme.fonts[slot]}
              onChange={(e) => apply([{ op: "theme.setFonts", fonts: { [slot]: e.target.value as FontId } }])}
            >
              {FONT_IDS.map((f) => (
                <option key={f} value={f}>
                  {FONT_LABELS[f]}
                </option>
              ))}
            </select>
          </div>
        ))}
        <div className="col-span-2 space-y-1.5">
          <Label htmlFor="radius">Ecken</Label>
          <select
            id="radius"
            className={selectClass}
            value={site.theme.radius}
            onChange={(e) => apply([{ op: "theme.setRadius", radius: e.target.value as SiteModel["theme"]["radius"] }])}
          >
            <option value="none">Eckig</option>
            <option value="sm">Leicht abgerundet</option>
            <option value="md">Abgerundet</option>
            <option value="lg">Stark abgerundet</option>
          </select>
        </div>
      </fieldset>

      <Separator />

      <fieldset className="space-y-3">
        <legend className="mb-2 font-medium text-sm">Texte</legend>
        <TextField
          label="Name der Webseite"
          value={site.meta.siteName}
          onApply={(v) =>
            apply([{ op: "text.set", target: { kind: "site", field: "siteName" }, value: v }], "siteName")
          }
        />
        {hero && hero.type === "hero" && (
          <TextField
            label="Überschrift der Startseite"
            value={hero.heading}
            onApply={(v) =>
              apply(
                [
                  {
                    op: "text.set",
                    target: { kind: "section", pageId: site.pages[0]?.id ?? "", sectionId: hero.id, field: "heading" },
                    value: v,
                  },
                ],
                "heroHeading",
              )
            }
          />
        )}
      </fieldset>

      <Separator />

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="ai-wish">Änderungswunsch an die KI</Label>
          <Badge variant="secondary">Geplant</Badge>
        </div>
        <textarea
          id="ai-wish"
          disabled
          rows={3}
          placeholder="z. B. „Mach den Einleitungstext kürzer und freundlicher“"
          className="w-full resize-none rounded-md border bg-muted/40 px-3 py-2 text-sm"
        />
        <p className="text-muted-foreground text-xs">Folgt mit der KI-Anbindung (F-040, F-041).</p>
      </div>

      <Button className="w-full" onClick={onNext}>
        Weiter zum Export
      </Button>
    </div>
  );
}
