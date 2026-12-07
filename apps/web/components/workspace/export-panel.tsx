import type { ValidationIssue } from "@kiw/website-schema";
import { AlertTriangle, Download } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function ExportPanel({ warnings }: { warnings: ValidationIssue[] }) {
  const legal = warnings.filter((w) => w.code === "LEGAL_MISSING");
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-semibold text-lg">Export</h2>
        <Badge variant="secondary">Geplant</Badge>
      </div>
      <p className="text-sm">Der Export liefert Ihre Webseite als ZIP-Datei, die ohne KI-Webmaster überall läuft:</p>
      <ul className="list-disc space-y-1 pl-5 text-muted-foreground text-sm">
        <li>alle Seiten als HTML mit eigenem Stylesheet</li>
        <li>Bilder und lokal eingebettete Schriften</li>
        <li>Installationsanleitung auf Deutsch</li>
        <li>keine externen Skripte, kein Tracking</li>
      </ul>
      {legal.length > 0 && (
        <div className="space-y-1.5 rounded-lg border border-amber-400/30 bg-amber-400/10 p-3 text-sm">
          <p className="font-medium">Vor einer Veröffentlichung ergänzen:</p>
          {legal.map((w) => (
            <p key={w.message} className="flex gap-2">
              <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-400" aria-hidden /> {w.message}
            </p>
          ))}
        </div>
      )}
      <Button className="w-full" disabled>
        <Download aria-hidden /> ZIP herunterladen
      </Button>
      <p className="text-center text-muted-foreground text-xs">Verfügbar ab Meilenstein M6 (F-057 bis F-060).</p>
    </div>
  );
}
