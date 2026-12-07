import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <section className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Aus Ihrer alten Webseite wird eine moderne.</h1>
      <p className="max-w-2xl text-lg text-muted-foreground">
        Adresse der bestehenden Webseite eingeben, einen modernen Entwurf erhalten, anpassen und als eigenständige
        Webseite exportieren. Später pflegen Sie Ihre Seite einfach per Sprache.
      </p>
      <Button asChild size="lg">
        <Link href="/projekte">Zu den Projekten</Link>
      </Button>
    </section>
  );
}
