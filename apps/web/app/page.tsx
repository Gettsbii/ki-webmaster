import { loadFixture } from "@kiw/website-schema/fixtures";
import {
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
import { StructurePreview } from "@/components/preview/structure-preview";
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
        <div
          aria-hidden
          className="-z-10 absolute inset-0 bg-[radial-gradient(60rem_30rem_at_70%_-10%,color-mix(in_oklab,var(--primary)_18%,transparent),transparent)]"
        />
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 lg:grid-cols-[1.1fr_1fr] lg:py-24">
          <div className="space-y-6" id="start">
            <Badge variant="secondary">Früher Entwicklungsstand · Demo</Badge>
            <h1 className="text-balance font-bold text-4xl tracking-tight sm:text-5xl">
              Aus Ihrer alten Webseite wird eine moderne.
            </h1>
            <p className="max-w-xl text-lg text-muted-foreground">
              Adresse eingeben, modernen Entwurf erhalten, anpassen und als eigenständige Webseite exportieren. Später
              pflegen Sie Ihre Seite einfach per Sprache.
            </p>
            <UrlForm />
            <p className="text-muted-foreground text-sm">
              Hinweis: Import und KI-Entwurf sind noch in Entwicklung. Der Ablauf zeigt bis dahin fiktive
              Beispielseiten.
            </p>
          </div>
          <figure className="hidden h-[460px] lg:block" aria-label="Beispiel einer erzeugten Webseite (fiktiv)">
            <DeviceFrame device="desktop" address="tsv-musterstadt.example">
              <div className="pointer-events-none origin-top-left scale-[0.7]" style={{ width: "142.857%" }} inert>
                <StructurePreview site={example} />
              </div>
            </DeviceFrame>
          </figure>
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
