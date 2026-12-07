import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <section className="mx-auto max-w-6xl space-y-4 px-4 py-16">
      <h1 className="text-2xl font-bold tracking-tight">Seite nicht gefunden</h1>
      <p className="text-muted-foreground">Die aufgerufene Adresse gibt es nicht oder nicht mehr.</p>
      <Button asChild variant="outline">
        <Link href="/">Zur Startseite</Link>
      </Button>
    </section>
  );
}
