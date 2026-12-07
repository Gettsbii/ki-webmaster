import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";
import { Button } from "@/components/ui/button";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1240px] items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 font-display font-semibold text-[17px] tracking-tight">
          <BrandMark />
          KI-Webmaster
        </Link>
        <nav aria-label="Hauptnavigation" className="flex items-center gap-1 text-sm">
          <Link
            href="/#beispiele"
            className="hidden rounded-md px-3 py-2 text-muted-foreground hover:text-foreground sm:inline"
          >
            Beispiele
          </Link>
          <Link
            href="/#ablauf"
            className="hidden rounded-md px-3 py-2 text-muted-foreground hover:text-foreground md:inline"
          >
            So funktioniert’s
          </Link>
          <Link
            href="/projekte"
            className="hidden rounded-md px-3 py-2 text-muted-foreground hover:text-foreground sm:inline"
          >
            Projekte
          </Link>
          <Button
            asChild
            size="sm"
            className="ml-1 rounded-full bg-foreground px-4 text-background hover:bg-foreground/90"
          >
            <Link href="/#start">
              <span className="sm:hidden">Starten</span>
              <span className="hidden sm:inline">Webseite erstellen</span>
            </Link>
          </Button>
        </nav>
      </div>
    </header>
  );
}
