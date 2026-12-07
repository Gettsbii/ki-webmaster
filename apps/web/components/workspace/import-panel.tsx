"use client";

import { type ConversionReport, generateSiteModel, MAX_SOURCE_CHARS } from "@kiw/ai";
import type { SiteModel } from "@kiw/website-schema";
import { ClipboardPaste, Loader2, Sparkles } from "lucide-react";
import { useId, useRef, useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { getSample, sampleComplete } from "@/lib/claude-sample";

type Status =
  | { kind: "idle" }
  | { kind: "connecting" }
  | { kind: "writing"; chars: number; attempt: number }
  | { kind: "error"; message: string };

/**
 * Import-Schritt: Der Text der alten Webseite wird eingefügt und von Claude in einen Entwurf übersetzt.
 * Der automatische Abruf per Adresse (F-016 ff.) braucht einen Server und folgt mit M3.
 */
export function ImportPanel({
  hostname,
  sourceUrl,
  onGenerated,
  onExamples,
}: {
  hostname: string;
  sourceUrl: string;
  onGenerated: (site: SiteModel, report: ConversionReport) => void;
  onExamples: () => void;
}) {
  const id = useId();
  const [text, setText] = useState("");
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const attempt = useRef(0);
  const busy = status.kind === "connecting" || status.kind === "writing";

  async function generate() {
    setStatus({ kind: "connecting" });
    const sample = await getSample();
    if (!sample) {
      setStatus({
        kind: "error",
        message:
          "Claude ist hier nicht verfügbar. Die KI-Erstellung funktioniert derzeit in der Vorschau als Claude-Artefakt; die Anbindung für die eigenständige App folgt.",
      });
      return;
    }
    attempt.current = 0;
    const complete = sampleComplete(sample, (chars) => setStatus({ kind: "writing", chars, attempt: attempt.current }));
    const result = await generateSiteModel({ sourceUrl, sourceText: text }, async (messages) => {
      attempt.current = Math.floor((messages.length - 1) / 2);
      setStatus({ kind: "writing", chars: 0, attempt: attempt.current });
      return complete(messages);
    });
    if (!result.ok) {
      setStatus({ kind: "error", message: result.error.message });
      return;
    }
    setStatus({ kind: "idle" });
    onGenerated(result.value.site, result.value.report);
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-semibold text-lg">Inhalte übernehmen</h2>
        <p className="mt-1 text-muted-foreground text-sm">
          Aus dem Text von <strong className="text-foreground">{hostname}</strong> erstellt Claude Ihren Entwurf.
        </p>
      </div>

      <ol className="space-y-2 rounded-lg border bg-muted/40 p-4 text-sm">
        <li className="flex gap-2">
          <span className="font-semibold text-primary">1.</span>
          <span>
            Öffnen Sie Ihre alte Webseite in einem neuen Fenster{" "}
            <a href={sourceUrl} target="_blank" rel="noopener noreferrer" className="text-primary underline">
              ({hostname})
            </a>
            .
          </span>
        </li>
        <li className="flex gap-2">
          <span className="font-semibold text-primary">2.</span>
          <span>
            Alles markieren und kopieren (<kbd className="rounded border bg-background px-1">Strg</kbd>+
            <kbd className="rounded border bg-background px-1">A</kbd>, dann{" "}
            <kbd className="rounded border bg-background px-1">Strg</kbd>+
            <kbd className="rounded border bg-background px-1">C</kbd>). Gern auch Kontakt- und Impressumsseite.
          </span>
        </li>
        <li className="flex gap-2">
          <span className="font-semibold text-primary">3.</span>
          <span>Hier einfügen und auf „Entwurf erstellen“ klicken.</span>
        </li>
      </ol>

      <div className="space-y-1.5">
        <label htmlFor={id} className="flex items-center gap-1.5 font-medium text-sm">
          <ClipboardPaste className="size-4" aria-hidden /> Text Ihrer alten Webseite
        </label>
        <textarea
          id={id}
          value={text}
          onChange={(e) => setText(e.target.value.slice(0, MAX_SOURCE_CHARS))}
          disabled={busy}
          rows={10}
          placeholder="Hier den kopierten Text einfügen …"
          className="w-full resize-y rounded-lg border bg-background p-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-60"
        />
        <p className="text-right text-muted-foreground text-xs">
          {text.length.toLocaleString("de-DE")} / {MAX_SOURCE_CHARS.toLocaleString("de-DE")} Zeichen
        </p>
      </div>

      {status.kind === "error" && (
        <Alert variant="destructive">
          <AlertTitle>Entwurf konnte nicht erstellt werden</AlertTitle>
          <AlertDescription>{status.message}</AlertDescription>
        </Alert>
      )}

      <Button className="w-full" size="lg" disabled={busy || text.trim().length < 80} onClick={generate}>
        {busy ? <Loader2 className="animate-spin" aria-hidden /> : <Sparkles aria-hidden />}
        {status.kind === "connecting"
          ? "Verbinde mit Claude …"
          : status.kind === "writing"
            ? status.attempt > 0
              ? "Claude korrigiert den Entwurf …"
              : `Claude schreibt Ihren Entwurf … ${status.chars > 0 ? `(${Math.round(status.chars / 100) / 10}k Zeichen)` : ""}`
            : "Entwurf erstellen"}
      </Button>
      <p className="text-muted-foreground text-xs" aria-live="polite">
        {busy
          ? "Das dauert etwa eine Minute. Kontaktdaten, Termine und Preise werden nur übernommen, wenn sie wörtlich in Ihrem Text stehen."
          : "Beim ersten Mal fragt Claude, ob diese Seite Claude nutzen darf. Ihr Text wird nur für diesen Entwurf an Claude gesendet und hier nicht gespeichert."}
      </p>

      <div className="border-t pt-4 text-sm">
        <button type="button" onClick={onExamples} className="text-primary hover:underline">
          Ohne eigenen Text: fertige Beispielseite ansehen
        </button>
      </div>
    </div>
  );
}
