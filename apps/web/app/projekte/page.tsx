import type { Metadata } from "next";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = { title: "Projekte" };

export default function ProjectsPage() {
  return (
    <section className="space-y-6">
      <div className="flex items-center gap-3">
        <h1 className="text-2xl font-bold tracking-tight">Projekte</h1>
        <Badge variant="secondary">In Entwicklung</Badge>
      </div>
      {/* Bewusst keine Attrappe: Projektverwaltung (F-009 bis F-011) folgt in Meilenstein M3. */}
      <Alert>
        <AlertTitle>Noch nicht verfügbar</AlertTitle>
        <AlertDescription>
          Das Anlegen und Verwalten von Webseitenprojekten wird gerade entwickelt. Hier erscheinen später Ihre Projekte.
        </AlertDescription>
      </Alert>
    </section>
  );
}
