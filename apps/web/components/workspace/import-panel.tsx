"use client";

import { MAX_SOURCE_CHARS } from "@kiw/ai";
import { Check, CircleAlert, ClipboardPaste, Globe, KeyRound, Loader2, Sparkles, Wand2, X } from "lucide-react";
import { useId, useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { getAccessCode, setAccessCode } from "@/lib/ai-engine";
import { cn } from "@/lib/utils";
import type { Generation, Task } from "./use-generation";

/**
 * Linke Spalte des Import-Schritts: Text einfügen → Plan freigeben → Abarbeitungsliste.
 * Der automatische Abruf per Adresse (F-016 ff.) braucht einen Server und folgt später (ADR-019).
 */
export function ImportPanel({
  hostname,
  sourceUrl,
  gen,
  onExamples,
}: {
  hostname: string;
  sourceUrl: string;
  gen: Generation;
  onExamples: () => void;
}) {
  if (gen.phase === "plan" && gen.plan) return <PlanControls gen={gen} />;
  if (gen.phase === "building" || gen.phase === "done") return <WorkList gen={gen} />;
  return <SourceInput hostname={hostname} sourceUrl={sourceUrl} gen={gen} onExamples={onExamples} />;
}

function SourceInput({
  hostname,
  sourceUrl,
  gen,
  onExamples,
}: {
  hostname: string;
  sourceUrl: string;
  gen: Generation;
  onExamples: () => void;
}) {
  const id = useId();
  const wishId = useId();
  const [text, setText] = useState("");
  const busy = gen.phase === "planning" || gen.phase === "importing";

  const paste = (
    <div className="space-y-3">
      <div className="space-y-1.5">
        <label htmlFor={id} className="flex items-center gap-1.5 font-medium text-sm">
          <ClipboardPaste className="size-4 text-primary" aria-hidden /> Text Ihrer alten Webseite
        </label>
        <ol className="space-y-1 text-muted-foreground text-xs leading-relaxed">
          <li>
            1. Alte Seite öffnen:{" "}
            <a href={sourceUrl} target="_blank" rel="noopener noreferrer" className="text-primary underline">
              {hostname}
            </a>
          </li>
          <li>
            2. Alles markieren und kopieren (<kbd className="rounded border bg-background px-1">Strg</kbd>+
            <kbd className="rounded border bg-background px-1">A</kbd>,{" "}
            <kbd className="rounded border bg-background px-1">Strg</kbd>+
            <kbd className="rounded border bg-background px-1">C</kbd>), gern auch Kontakt und Impressum
          </li>
          <li>3. Hier einfügen</li>
        </ol>
        <textarea
          id={id}
          value={text}
          onChange={(e) => setText(e.target.value.slice(0, MAX_SOURCE_CHARS))}
          disabled={busy}
          rows={8}
          placeholder="Hier den kopierten Text einfügen …"
          className="w-full resize-y rounded-xl border bg-background p-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/40 disabled:opacity-60"
        />
        <p className="text-right text-muted-foreground text-xs">
          {text.length.toLocaleString("de-DE")} / {MAX_SOURCE_CHARS.toLocaleString("de-DE")}
        </p>
      </div>
      <Button
        className="h-11 w-full rounded-full"
        size="lg"
        variant={gen.canImport ? "outline" : "default"}
        disabled={busy || text.trim().length < 80}
        onClick={() => void gen.startPlan(text)}
      >
        {gen.phase === "planning" ? <Loader2 className="animate-spin" aria-hidden /> : <Sparkles aria-hidden />}
        Plan aus diesem Text erstellen
      </Button>
    </div>
  );

  return (
    <div className="space-y-5">
      <div>
        <p className="font-medium text-primary text-xs uppercase tracking-[0.14em]">Schritt 1 · Inhalte</p>
        <h2 className="mt-1 font-display font-semibold text-xl">Was soll Claude übernehmen?</h2>
        <p className="mt-1.5 text-muted-foreground text-sm leading-relaxed">
          Aus den Inhalten von <strong className="text-foreground">{hostname}</strong> und Ihren Wünschen erstellt
          Claude zuerst einen Plan, den Sie freigeben.
        </p>
      </div>

      <div className="space-y-1.5">
        <label htmlFor={wishId} className="flex items-center gap-1.5 font-medium text-sm">
          <Wand2 className="size-4 text-primary" aria-hidden /> Ihre Wünsche{" "}
          <span className="font-normal text-muted-foreground">(optional)</span>
        </label>
        <textarea
          id={wishId}
          value={gen.instructions}
          onChange={(e) => gen.setInstructions(e.target.value.slice(0, 1500))}
          disabled={busy}
          rows={3}
          placeholder="Zum Beispiel: ruhigere Farben, Termine groß auf der Startseite, ein Bereich für Sponsoren …"
          className="w-full resize-y rounded-xl border bg-secondary/50 p-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/40 disabled:opacity-60"
        />
      </div>

      {gen.canImport ? (
        <div className="space-y-4">
          <div className="glass hairline-gradient rounded-2xl p-4">
            <p className="flex items-center gap-2 font-medium text-sm">
              <Globe className="size-4 text-primary" aria-hidden /> {hostname}
            </p>
            <p className="mt-1.5 text-muted-foreground text-xs leading-relaxed">
              Claude liest bis zu fünf Seiten: Startseite und die wichtigsten Unterseiten wie Kontakt, Impressum und
              Leistungen. Danach erhalten Sie einen Plan zum Freigeben.
            </p>
          </div>
          <Button className="h-11 w-full rounded-full" size="lg" disabled={busy} onClick={() => void gen.startImport()}>
            {busy ? <Loader2 className="animate-spin" aria-hidden /> : <Sparkles aria-hidden />}
            {gen.phase === "importing"
              ? "Webseite wird gelesen …"
              : gen.phase === "planning"
                ? "Claude erstellt den Plan …"
                : "Webseite einlesen und Plan erstellen"}
          </Button>
          {gen.error && (
            <Alert variant="destructive">
              <AlertTitle>Das hat nicht geklappt</AlertTitle>
              <AlertDescription>{gen.error}</AlertDescription>
            </Alert>
          )}
          <AccessCode />
          <details className="group rounded-xl border p-3 text-sm">
            <summary className="cursor-pointer font-medium text-muted-foreground group-open:mb-3">
              Stattdessen Text selbst einfügen
            </summary>
            {paste}
          </details>
        </div>
      ) : (
        <>
          {paste}
          {gen.error && (
            <Alert variant="destructive">
              <AlertTitle>Das hat nicht geklappt</AlertTitle>
              <AlertDescription>{gen.error}</AlertDescription>
            </Alert>
          )}
          <p className="text-muted-foreground text-xs leading-relaxed" aria-live="polite">
            {busy
              ? "Claude liest Ihre Inhalte und schlägt Seiten und Gestaltung vor. Das dauert etwa 30 Sekunden."
              : "Beim ersten Mal fragt Claude, ob diese Seite Claude nutzen darf. Ihr Text wird nur für diesen Entwurf an Claude gesendet und hier nicht gespeichert."}
          </p>
        </>
      )}

      <div className="border-t pt-4 text-sm">
        <button type="button" onClick={onExamples} className="font-medium text-primary hover:underline">
          Ohne eigenen Text: fertige Beispielseite ansehen →
        </button>
      </div>
    </div>
  );
}

function PlanControls({ gen }: { gen: Generation }) {
  const count = gen.included.filter(Boolean).length;
  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-semibold text-lg">Plan prüfen</h2>
        <p className="mt-1 text-muted-foreground text-sm">
          Rechts sehen Sie, was Claude gefunden hat und wie die neue Webseite aufgebaut wird. Seiten, die Sie nicht
          brauchen, können Sie dort abwählen.
        </p>
      </div>
      <div className="rounded-lg border bg-muted/40 p-4 text-sm">
        <p className="font-medium">Danach arbeitet Claude diese Liste ab:</p>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-muted-foreground">
          <li>Kontaktdaten und Rechtliches übernehmen</li>
          <li>
            {count} {count === 1 ? "Seite" : "Seiten"} schreiben
          </li>
          <li>Angaben mit Ihrem Text abgleichen</li>
          <li>Webseite gestalten</li>
        </ol>
      </div>
      {gen.error && (
        <Alert variant="destructive">
          <AlertDescription>{gen.error}</AlertDescription>
        </Alert>
      )}
      <Button className="w-full" size="lg" onClick={() => void gen.build()}>
        <Check aria-hidden /> Plan freigeben und Webseite erstellen
      </Button>
      <button type="button" onClick={gen.reset} className="text-primary text-sm hover:underline">
        Text ändern und neuen Plan erstellen
      </button>
    </div>
  );
}

function TaskIcon({ status }: { status: Task["status"] }) {
  const base = "grid size-6 shrink-0 place-items-center rounded-full border";
  if (status === "done")
    return (
      <span className={cn(base, "border-emerald-600 bg-emerald-600 text-white")}>
        <Check className="size-3.5" aria-label="erledigt" />
      </span>
    );
  if (status === "running")
    return (
      <span className={cn(base, "border-primary")}>
        <Loader2 className="size-3.5 animate-spin text-primary" aria-label="läuft" />
      </span>
    );
  if (status === "failed")
    return (
      <span className={cn(base, "border-destructive text-destructive")}>
        <X className="size-3.5" aria-label="fehlgeschlagen" />
      </span>
    );
  return <span className={base} role="img" aria-label="offen" />;
}

function WorkList({ gen }: { gen: Generation }) {
  const finished = gen.tasks.filter((t) => t.status === "done" || t.status === "failed").length;
  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-semibold text-lg">{gen.phase === "done" ? "Fertig" : "Webseite wird erstellt"}</h2>
        <p className="mt-1 text-muted-foreground text-sm">
          {gen.phase === "done"
            ? "Alle Schritte sind erledigt. Weiter geht es mit dem Entwurf."
            : "Claude arbeitet den freigegebenen Plan Schritt für Schritt ab. Rechts erscheinen die fertigen Seiten."}
        </p>
      </div>
      <Progress value={(finished / Math.max(gen.tasks.length, 1)) * 100} aria-label="Fortschritt" />
      <ol className="space-y-3" aria-live="polite">
        {gen.tasks.map((task) => (
          <li key={task.id} className="flex gap-3 text-sm">
            <TaskIcon status={task.status} />
            <div className="min-w-0 pt-0.5">
              <p
                className={cn(
                  task.status === "pending" && "text-muted-foreground",
                  task.status === "running" && "font-medium",
                )}
              >
                {task.label}
              </p>
              {task.status === "running" && gen.chars > 0 && (
                <p className="text-muted-foreground text-xs">
                  {Math.round(gen.chars / 100) / 10}k Zeichen geschrieben …
                </p>
              )}
              {task.detail && (
                <p className={cn("text-xs", task.status === "failed" ? "text-destructive" : "text-muted-foreground")}>
                  {task.status === "failed" && <CircleAlert className="mr-1 inline size-3" aria-hidden />}
                  {task.detail}
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
      {gen.error && (
        <Alert variant="destructive">
          <AlertDescription>{gen.error}</AlertDescription>
        </Alert>
      )}
    </div>
  );
}

/** Zugangscode für eine gehostete App (lokal nicht nötig). Wird nur für diese Sitzung im Browser gemerkt. */
function AccessCode() {
  const id = useId();
  const [code, setCode] = useState(() => getAccessCode());
  return (
    <div className="flex items-center gap-2 text-xs">
      <label htmlFor={id} className="flex shrink-0 items-center gap-1 text-muted-foreground">
        <KeyRound className="size-3.5" aria-hidden /> Zugangscode
      </label>
      <input
        id={id}
        type="password"
        value={code}
        autoComplete="off"
        onChange={(e) => {
          setCode(e.target.value);
          setAccessCode(e.target.value);
        }}
        placeholder="nur bei Online-Betrieb nötig"
        className="h-8 w-full rounded-lg border bg-transparent px-2.5 outline-none focus-visible:border-ring"
      />
    </div>
  );
}
