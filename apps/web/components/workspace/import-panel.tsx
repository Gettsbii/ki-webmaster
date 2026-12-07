"use client";

import { Check, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { DemoBadge } from "./demo-badge";

const TASKS = [
  "Adresse prüfen",
  "Bis zu fünf Seiten laden",
  "Texte, Bilder und Kontaktdaten erfassen",
  "Branche erkennen",
];

// MOCK: Simulierter Importfortschritt. Es wird KEINE Webseite abgerufen. Echter Import: F-016 bis F-024 (M3).
export function ImportPanel({ hostname, onDone }: { hostname: string; onDone: () => void }) {
  const [done, setDone] = useState(0);

  useEffect(() => {
    if (done >= TASKS.length) return;
    const timer = setTimeout(() => setDone((d) => d + 1), 700);
    return () => clearTimeout(timer);
  }, [done]);

  const finished = done >= TASKS.length;
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-semibold text-lg">Import</h2>
        <DemoBadge />
      </div>
      <Alert className="border-amber-300 bg-amber-50/60">
        <AlertDescription>
          <p>
            Der echte Import ist noch in Entwicklung. Von <strong>{hostname}</strong> wird derzeit nichts abgerufen –
            der Fortschritt unten ist simuliert.
          </p>
        </AlertDescription>
      </Alert>
      <Progress value={(done / TASKS.length) * 100} aria-label="Importfortschritt" />
      <ol className="space-y-3" aria-live="polite">
        {TASKS.map((task, i) => (
          <li key={task} className="flex items-center gap-3 text-sm">
            <span className="grid size-6 place-items-center rounded-full border">
              {i < done ? (
                <Check className="size-3.5 text-emerald-600" aria-label="erledigt" />
              ) : i === done ? (
                <Loader2 className="size-3.5 animate-spin text-primary" aria-label="läuft" />
              ) : null}
            </span>
            <span className={i < done ? "" : "text-muted-foreground"}>{task}</span>
          </li>
        ))}
      </ol>
      <Button className="w-full" disabled={!finished} onClick={onDone}>
        Weiter zum Entwurf
      </Button>
    </div>
  );
}
