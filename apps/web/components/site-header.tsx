import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="border-b">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
        <Link href="/" className="font-semibold tracking-tight">
          KI-Webmaster
        </Link>
        <nav aria-label="Hauptnavigation" className="flex items-center gap-4 text-sm">
          <Link href="/projekte" className="text-muted-foreground hover:text-foreground">
            Projekte
          </Link>
        </nav>
      </div>
    </header>
  );
}
