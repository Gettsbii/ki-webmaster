import { FolderOpen } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Projekte" };

export default function ProjectsPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <h1 className="font-bold text-2xl tracking-tight">Projekte</h1>
          <Badge variant="secondary">In Entwicklung</Badge>
        </div>
        <Button asChild>
          <Link href="/#start">Neue Webseite erstellen</Link>
        </Button>
      </div>
      {/* Bewusst keine Attrappe: Speichern und Verwalten von Projekten (F-009 bis F-011) folgt mit Anmeldung und Datenbank (M3). */}
      <div className="grid place-items-center rounded-xl border border-dashed px-6 py-16 text-center">
        <FolderOpen className="mb-3 size-10 text-muted-foreground" aria-hidden />
        <p className="font-medium">Noch keine gespeicherten Projekte</p>
        <p className="mt-1 max-w-md text-muted-foreground text-sm">
          Projekte werden gespeichert, sobald Anmeldung und Datenbank angebunden sind. Bis dahin können Sie den Ablauf
          im Demo-Modus ausprobieren.
        </p>
      </div>
    </div>
  );
}
