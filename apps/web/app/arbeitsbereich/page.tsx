import type { Metadata } from "next";
import Link from "next/link";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Workspace } from "@/components/workspace/workspace";
import { normalizeWebsiteUrl } from "@/lib/website-url";

export const metadata: Metadata = { title: "Arbeitsbereich" };

export default async function WorkspacePage({ searchParams }: { searchParams: Promise<{ url?: string | string[] }> }) {
  const { url } = await searchParams;
  const result = normalizeWebsiteUrl(typeof url === "string" ? url : "");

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
