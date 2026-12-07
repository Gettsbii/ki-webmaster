import { FIXTURE_NAMES, type FixtureName, loadFixture } from "@kiw/website-schema/fixtures";
import {
  ArrowRight,
  Building2,
  Download,
  Globe,
  Hammer,
  Headphones,
  Mic,
  Music,
  Palette,
  ShieldCheck,
  Sparkles,
  Store,
  Users,
} from "lucide-react";
import Link from "next/link";
import { DeviceFrame } from "@/components/preview/device-frame";
import { SiteFrame } from "@/components/preview/site-frame";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { UrlForm } from "@/components/url-form";

const STEPS = [
  {
    icon: Globe,
    title: "Adresse eingeben",
    text: "Sie geben die Adresse Ihrer bestehenden Webseite ein – mehr nicht.",
  },
  {
    icon: Sparkles,
    title: "Inhalte übernehmen",
    text: "Texte, Bilder und Kontaktdaten werden übernommen und sinnvoll geordnet.",
  },
  {
    icon: Palette,
    title: "Entwurf anpassen",
    text: "Farben, Schriften und Texte ändern – direkt oder per Wunsch in eigenen Worten.",
  },
  {
    icon: Download,
    title: "Exportieren",
    text: "Fertige Webseite herunterladen oder später von uns betreiben lassen.",
  },
];

const AUDIENCES = [
  {
    icon: Users,
    title: "Vereine",
    text: "Termine, Vorstand, Sponsoren – aktuell gehalten von mehreren Ehrenamtlichen.",
  },
  { icon: Music, title: "Musiker", text: "Auftritte, Hörproben und Presseinfos an einem Ort." },
  { icon: Headphones, title: "DJs", text: "Gigs, Pakete und Booking-Anfragen mit starkem Auftritt." },
  {
    icon: Hammer,
    title: "Handwerksbetriebe",
    text: "Leistungen, Referenzen und Öffnungszeiten, die Vertrauen schaffen.",
  },
  { icon: Store, title: "Kleinstunternehmen", text: "Schnell online mit allem, was Kunden suchen." },
];

const PRINCIPLES = [
  {
    icon: ShieldCheck,
    title: "Keine erfundenen Angaben",
    text: "Kontaktdaten, Termine, Preise und Rechtstexte stammen nur von Ihrer Seite oder von Ihnen. Fehlt etwas, sagen wir es.",
  },
  {
    icon: Building2,
    title: "Ihre Seite gehört Ihnen",
    text: "Export als eigenständige Webseite, die überall läuft – ohne Bindung an uns.",
  },
  {
    icon: Mic,
    title: "Pflege per Sprache",
    text: "Geplant: Änderungen einfach aussprechen, Vorschau prüfen, freigeben.",
  },
];

export default function HomePage() {
  const example = loadFixture("verein");
  return (
    <>
      <section className="relative overflow-hidden border-b">
        <div aria-hidden className="-z-10 absolute inset-0">
          <div className="absolute inset-0 bg-[radial-gradient(70rem_36rem_at_75%_-15%,color-mix(in_oklab,var(--primary)_22%,transparent),transparent)]" />
          <div className="absolute inset-0 bg-[linear-gradient(to_right,color-mix(in_oklab,var(--foreground)_6%,transparent)_1px,transparent_1px),linear-gradient(to_bottom,color-mix(in_oklab,var(--foreground)_6%,transparent)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_at_top,black_20%,transparent_70%)]" />
        </div>
        <div className="mx-auto grid max-w-6xl items-center gap-14 px-4 pt-16 pb-20 lg:grid-cols-[1fr_1.05fr] lg:pt-24 lg:pb-28">
          <div className="space-y-7" id="start">
            <Badge variant="outline" className="gap-1.5 rounded-full bg-background/70 px-3 py-1 backdrop-blur">
              <Sparkles className="size-3.5 text-primary" aria-hidden />
              Früher Entwicklungsstand · Demo
            </Badge>
            <h1 className="text-balance font-bold text-4xl leading-[1.05] tracking-tight sm:text-6xl">
              Aus Ihrer alten Webseite wird eine{" "}
              <span className="bg-gradient-to-r from-primary to-violet-500 bg-clip-text text-transparent">moderne</span>
              .
            </h1>
            <p className="max-w-xl text-lg text-muted-foreground sm:text-xl">
              Adresse eingeben, modernen Entwurf erhalten, anpassen und als eigenständige Webseite exportieren. Später
              pflegen Sie Ihre Seite einfach per Sprache.
            </p>
            <UrlForm />
            <Link
              href="/#beispiele"
              className="inline-flex items-center gap-1.5 font-medium text-primary text-sm hover:underline"
            >
              Oder direkt fertige Beispielseiten ansehen
              <ArrowRight className="size-4" aria-hidden />
            </Link>
            <ul className="flex flex-wrap gap-x-5 gap-y-2 text-muted-foreground text-sm">
              {["Keine erfundenen Angaben", "Export als eigene Webseite", "Für Vereine, Musiker & Betriebe"].map(
                (t) => (
                  <li key={t} className="flex items-center gap-1.5">
                    <ShieldCheck className="size-4 text-primary" aria-hidden />
                    {t}
                  </li>
                ),
              )}
            </ul>
            <p className="text-muted-foreground text-xs">
              Hinweis: Der Import ist noch in Entwicklung. Bis dahin zeigt der Ablauf fiktive Beispielseiten.
            </p>
          </div>
          <figure
            className="relative hidden h-[520px] lg:block"
            aria-label="Beispiel einer erzeugten Webseite (fiktiv)"
          >
            <div
              aria-hidden
              className="-inset-6 absolute rounded-[2rem] bg-gradient-to-br from-primary/25 via-violet-400/10 to-transparent blur-2xl"
            />
            <div className="relative h-full">
              <DeviceFrame device="desktop" address="tsv-musterstadt.example">
                <div className="pointer-events-none h-[166.667%] w-[166.667%] origin-top-left scale-[0.6]" inert>
                  <SiteFrame site={example} interactive={false} title="Beispielseite (fiktiv)" />
                </div>
              </DeviceFrame>
            </div>
            <figcaption className="-bottom-4 absolute left-6 rounded-full border bg-background px-3 py-1 text-muted-foreground text-xs shadow-sm">
              Erzeugt mit dem KI-Webmaster-Renderer · Beispielverein (fiktiv)
            </figcaption>
          </figure>
        </div>
      </section>

      <section id="beispiele" className="scroll-mt-20 border-b bg-muted/30">
        <div className="mx-auto max-w-6xl px-4 py-20">
          <h2 className="font-bold text-3xl tracking-tight">Beispiele ansehen</h2>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            Drei fiktive Webseiten, erzeugt mit dem KI-Webmaster. Öffnen Sie ein Beispiel, klicken Sie sich durch die
            Seiten und passen Sie Farben, Schriften und Texte selbst an.
          </p>
          <ul className="mt-10 grid gap-6 md:grid-cols-3">
            {FIXTURE_NAMES.map((name) => (
              <ExampleCard key={name} name={name} />
            ))}
          </ul>
        </div>
      </section>

      <section id="ablauf" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20">
        <h2 className="font-bold text-3xl tracking-tight">So funktioniert’s</h2>
        <p className="mt-2 text-muted-foreground">Vier Schritte von der alten zur neuen Webseite.</p>
        <ol className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(({ icon: Icon, title, text }, i) => (
            <li key={title} className="rounded-xl border bg-card p-6">
              <div className="mb-4 flex items-center gap-3">
                <span className="grid size-9 place-items-center rounded-lg bg-primary/10 text-primary">
                  <Icon className="size-5" aria-hidden />
                </span>
                <span className="font-medium text-muted-foreground text-sm">Schritt {i + 1}</span>
              </div>
              <h3 className="font-semibold">{title}</h3>
              <p className="mt-1 text-muted-foreground text-sm">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="zielgruppen" className="scroll-mt-20 border-y bg-muted/40">
        <div className="mx-auto max-w-6xl px-4 py-20">
          <h2 className="font-bold text-3xl tracking-tight">Für wen ist KI-Webmaster?</h2>
          <p className="mt-2 text-muted-foreground">Für alle, die eine gute Webseite brauchen, aber keine Agentur.</p>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {AUDIENCES.map(({ icon: Icon, title, text }) => (
              <li key={title} className="rounded-xl border bg-background p-5">
                <Icon className="mb-3 size-6 text-primary" aria-hidden />
                <h3 className="font-semibold">{title}</h3>
                <p className="mt-1 text-muted-foreground text-sm">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-20">
        <ul className="grid gap-8 md:grid-cols-3">
          {PRINCIPLES.map(({ icon: Icon, title, text }) => (
            <li key={title}>
              <Icon className="mb-3 size-6 text-primary" aria-hidden />
              <h3 className="font-semibold">{title}</h3>
              <p className="mt-1 text-muted-foreground text-sm">{text}</p>
            </li>
          ))}
        </ul>
        <div className="mt-16 flex flex-col items-center gap-4 rounded-2xl bg-primary px-6 py-12 text-center text-primary-foreground">
          <h2 className="font-bold text-2xl sm:text-3xl">Bereit für Ihre neue Webseite?</h2>
          <Button asChild size="lg" variant="secondary">
            <Link href="#start">Jetzt Adresse eingeben</Link>
          </Button>
        </div>
      </section>
    </>
  );
}

const EXAMPLES: Record<FixtureName, { title: string; text: string }> = {
  verein: { title: "Sportverein", text: "Termine, Vorstand und Mitgliedschaft" },
  dj: { title: "DJ", text: "Pakete, Galerie und Auftrittstermine" },
  handwerk: { title: "Tischlerei", text: "Leistungen, Referenzen und Öffnungszeiten" },
};

function ExampleCard({ name }: { name: FixtureName }) {
  const site = loadFixture(name);
  const { title, text } = EXAMPLES[name];
  return (
    <li>
      <Link
        href={`/arbeitsbereich?beispiel=${name}`}
        className="group flex h-full flex-col overflow-hidden rounded-2xl border bg-card shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
      >
        <div className="relative h-56 overflow-hidden border-b bg-muted">
          <div className="pointer-events-none h-[250%] w-[250%] origin-top-left scale-[0.4]" inert>
            <SiteFrame site={site} interactive={false} title={`Vorschau Beispiel ${title}`} />
          </div>
        </div>
        <div className="flex flex-1 items-center justify-between gap-4 p-5">
          <div>
            <p className="font-semibold">
              {title} <span className="font-normal text-muted-foreground text-sm">(fiktiv)</span>
            </p>
            <p className="text-muted-foreground text-sm">{text}</p>
          </div>
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground transition group-hover:translate-x-0.5">
            <ArrowRight className="size-4" aria-hidden />
            <span className="sr-only">Beispiel öffnen</span>
          </span>
        </div>
      </Link>
    </li>
  );
}
