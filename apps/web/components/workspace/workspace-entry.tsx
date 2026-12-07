import Link from "next/link";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Workspace } from "@/components/workspace/workspace";
import { normalizeWebsiteUrl } from "@/lib/website-url";

/** Prüft die übergebene Adresse und zeigt entweder den Arbeitsbereich oder einen verständlichen Fehler. */
export function WorkspaceEntry({ url }: { url: string }) {
  const result = normalizeWebsiteUrl(url);
  if (!result.ok) {
    return (
      <div className="mx-auto max-w-xl space-y-4 px-4 py-16">
        <Alert variant="destructive">
          <AlertTitle>Webseitenadresse fehlt oder ist ungültig</AlertTitle>
          <AlertDescription>{result.message}</AlertDescription>
        </Alert>
        <Button asChild>
          <Link href="/#start">Adresse eingeben</Link>
        </Button>
      </div>
    );
  }
  return <Workspace sourceUrl={result.url} hostname={result.hostname} />;
}
