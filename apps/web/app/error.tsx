"use client";

import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <section className="mx-auto max-w-6xl space-y-4 px-4 py-16" role="alert">
      <h1 className="text-2xl font-bold tracking-tight">Es ist ein Fehler aufgetreten</h1>
      <p className="text-muted-foreground">
        Bitte versuchen Sie es erneut. Wenn der Fehler bleibt, laden Sie die Seite neu.
      </p>
      <Button onClick={reset}>Erneut versuchen</Button>
    </section>
  );
}
