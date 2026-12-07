import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-white/[0.06] border-b bg-background/55 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-[1240px] items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 font-display font-semibold text-[16px] tracking-tight">
          <BrandMark className="size-6" />
          KI-Webmaster
        </Link>
        <nav aria-label="Hauptnavigation" className="flex items-center gap-1 text-[13.5px]">
          <Link
            href="/#funktionen"
            className="hidden rounded-full px-3 py-1.5 text-muted-foreground transition hover:text-foreground md:inline"
          >
            Funktionen
          </Link>
          <Link
            href="/#ablauf"
            className="hidden rounded-full px-3 py-1.5 text-muted-foreground transition hover:text-foreground md:inline"
          >
            Ablauf
          </Link>
          <Link
            href="/projekte"
            className="hidden rounded-full px-3 py-1.5 text-muted-foreground transition hover:text-foreground sm:inline"
          >
            Projekte
          </Link>
          <Link
            href="/#start"
            className="ml-2 inline-flex h-8 items-center rounded-full bg-foreground px-4 font-medium text-background text-[13px] shadow-[0_0_0_1px_rgb(255_255_255/0.2),0_8px_24px_-8px_rgb(139_125_255/0.7)] transition hover:bg-white"
          >
            Jetzt starten
          </Link>
        </nav>
      </div>
    </header>
  );
}
