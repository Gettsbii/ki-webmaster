import { Sparkles } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <span className="grid size-7 place-items-center rounded-lg bg-primary text-primary-foreground">
            <Sparkles className="size-4" aria-hidden />
          </span>
          KI-Webmaster
        </Link>
        <nav aria-label="Hauptnavigation" className="flex items-center gap-1 text-sm sm:gap-4">
          <Link href="/#beispiele" className="px-2 text-muted-foreground hover:text-foreground">
            Beispiele
          </Link>
          <Link href="/#ablauf" className="hidden text-muted-foreground hover:text-foreground sm:inline">
            So funktioniert’s
          </Link>
          <Link href="/#zielgruppen" className="hidden text-muted-foreground hover:text-foreground sm:inline">
            Für wen
          </Link>
          <Link href="/projekte" className="px-2 text-muted-foreground hover:text-foreground">
            Projekte
          </Link>
          <Button asChild size="sm">
            <Link href="/#start">Jetzt starten</Link>
          </Button>
        </nav>
      </div>
    </header>
  );
}
