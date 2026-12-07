import { FIXTURE_NAMES, type FixtureName } from "@kiw/website-schema/fixtures";
import Link from "next/link";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Workspace } from "@/components/workspace/workspace";
import { normalizeWebsiteUrl } from "@/lib/website-url";

/** Prüft die übergebene Adresse und zeigt entweder den Arbeitsbereich oder einen verständlichen Fehler. */
/** Fiktive Adressen der Beispielseiten (Endung .example ist reserviert und gehört niemandem). */
export const EXAMPLE_HOSTS: Record<FixtureName, string> = {
  verein: "tsv-musterstadt.example",
  dj: "beispielklang.example",
  handwerk: "tischlerei-muster.example",
};

function asFixture(value: string | undefined): FixtureName | undefined {
  return (FIXTURE_NAMES as readonly string[]).includes(value ?? "") ? (value as FixtureName) : undefined;
}

export function WorkspaceEntry({
  url,
  example,
  wish,
}: {
  url: string;
  example?: string | undefined;
  wish?: string | undefined;
}) {
  const fixture = asFixture(example);
  if (fixture) {
    const host = EXAMPLE_HOSTS[fixture];
    return <Workspace sourceUrl={`https://${host}/`} hostname={host} initialFixture={fixture} />;
  }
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
  return <Workspace sourceUrl={result.url} hostname={result.hostname} wish={wish ?? ""} />;
}
