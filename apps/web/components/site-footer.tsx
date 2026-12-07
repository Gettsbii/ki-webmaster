import { BrandMark } from "@/components/brand-mark";

export function SiteFooter() {
  return (
    <footer className="border-white/[0.06] border-t bg-background">
      <div className="mx-auto flex max-w-[1240px] flex-col gap-3 px-4 py-8 text-muted-foreground text-xs sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="flex items-center gap-2">
          <BrandMark className="size-4" /> KI-Webmaster (Arbeitstitel) · früher Entwicklungsstand
        </p>
        <p>Impressum und Datenschutz folgen vor dem Start.</p>
      </div>
    </footer>
  );
}
