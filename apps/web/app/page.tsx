import { FIXTURE_NAMES, type FixtureName, loadFixture } from "@kiw/website-schema/fixtures";
import { ArrowRight, Building2, Hammer, Headphones, Music, ShieldCheck, Store, Users } from "lucide-react";
import Link from "next/link";
import { Composer } from "@/components/composer";
import { ScaledSite } from "@/components/preview/scaled-site";

const STATIONS = [
  { title: "Adresse und Wünsche", text: "Sie nennen Ihre alte Webseite und sagen, was besser werden soll." },
  { title: "Inhalte lesen", text: "Texte, Kontaktdaten, Termine und Leistungen werden erfasst." },
  { title: "Plan freigeben", text: "Sie sehen Seiten, Gestaltung und was fehlt – und entscheiden." },
  { title: "Seiten entstehen", text: "Seite für Seite live in der Vorschau, jede Angabe geprüft." },
  { title: "Anpassen und mitnehmen", text: "Farben, Schriften, Texte ändern; später als eigene Webseite exportieren." },
];

const AUDIENCES = [
  { icon: Users, title: "Vereine", text: "Termine, Vorstand und Mitgliedschaft auf einen Blick." },
  { icon: Music, title: "Musiker", text: "Auftritte, Hörproben und Presseinfos an einem Ort." },
  { icon: Headphones, title: "DJs", text: "Pakete, Bilder und Booking mit starkem Auftritt." },
  { icon: Hammer, title: "Handwerk", text: "Leistungen, Referenzen und Öffnungszeiten, die Vertrauen schaffen." },
  { icon: Store, title: "Kleinbetriebe", text: "Schnell online mit allem, was Kundschaft sucht." },
];

const EXAMPLES: Record<FixtureName, { title: string; text: string }> = {
  verein: { title: "Sportverein", text: "Termine, Vorstand, Mitgliedschaft" },
  dj: { title: "DJ", text: "Pakete, Galerie, Auftritte" },
  handwerk: { title: "Tischlerei", text: "Leistungen, Referenzen, Öffnungszeiten" },
};

export default function HomePage() {
  return (
    <>
      {/* Einstieg: Titel, Versprechen, großes Eingabefeld */}
      <section id="start" className="relative scroll-mt-14 overflow-hidden">
        <div
          aria-hidden
          className="-z-10 absolute inset-0 bg-[linear-gradient(to_right,#1240e00d_1px,transparent_1px),linear-gradient(to_bottom,#1240e00d_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
        />
        <div className="mx-auto max-w-[1240px] px-4 pt-14 pb-12 sm:px-6 lg:pt-20">
          <div className="grid items-end gap-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
            <h1 className="max-w-[15ch] text-balance font-semibold text-[clamp(2.6rem,6vw,4.6rem)] leading-[1.02]">
              Aus Ihrer alten Webseite wird eine neue.
            </h1>
            <div className="space-y-4 pb-2 text-[17px] text-muted-foreground">
              <p>
                Adresse eingeben, Wünsche dazuschreiben – der KI-Webmaster liest Ihre Inhalte, macht einen Plan und baut
                die Seiten vor Ihren Augen. Für Vereine, Musiker, DJs und kleine Betriebe.
              </p>
              <p className="flex items-center gap-2 text-foreground text-sm">
                <ShieldCheck className="size-4 text-primary" aria-hidden />
                Keine erfundenen Kontaktdaten, Termine oder Preise.
              </p>
            </div>
          </div>
          <Composer className="mt-10" />
          <p className="px-2 text-muted-foreground text-xs">
            Früher Entwicklungsstand: Der automatische Abruf per Adresse folgt mit dem eigenen Server. Bis dahin fügen
            Sie den Text Ihrer Seite im nächsten Schritt ein.
          </p>
        </div>
      </section>

      {/* Bühne: echte, vom Renderer erzeugte Beispielseiten */}
      <section id="beispiele" className="scroll-mt-14 bg-primary text-primary-foreground">
        <div className="mx-auto max-w-[1240px] px-4 py-16 sm:px-6 lg:py-20">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2 className="max-w-[18ch] font-semibold text-[clamp(1.9rem,3.6vw,2.9rem)] leading-[1.05]">
              So sehen die neuen Seiten aus.
            </h2>
            <p className="max-w-md text-[17px] text-white/80">
              Drei fiktive Beispiele, erzeugt mit demselben Baukasten. Öffnen Sie eines und ändern Sie Farben, Schriften
              und Texte selbst.
            </p>
          </div>
          <ul className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
            {FIXTURE_NAMES.map((name) => {
              const { title, text } = EXAMPLES[name];
              return (
                <li key={name} className="min-w-0">
                  <Link
                    href={`/arbeitsbereich?beispiel=${name}`}
                    className="group block overflow-hidden rounded-2xl bg-white text-foreground shadow-[0_30px_60px_-30px_rgb(0_0_0/0.6)] ring-1 ring-white/20 transition duration-300 hover:-translate-y-1"
                  >
                    <div className="flex items-center gap-1.5 border-b bg-muted px-3 py-2" aria-hidden>
                      <span className="size-2 rounded-full bg-foreground/15" />
                      <span className="size-2 rounded-full bg-foreground/15" />
                      <span className="size-2 rounded-full bg-foreground/15" />
                    </div>
                    <div className="aspect-[4/3.4]">
                      <ScaledSite site={loadFixture(name)} title={`Beispiel ${title} (fiktiv)`} />
                    </div>
                    <div className="flex items-center justify-between gap-3 border-t px-5 py-4">
                      <div className="min-w-0">
                        <p className="font-display font-semibold">
                          {title} <span className="font-normal font-sans text-muted-foreground text-sm">fiktiv</span>
                        </p>
                        <p className="truncate text-muted-foreground text-sm">{text}</p>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1 font-medium text-primary text-sm">
                        Öffnen <ArrowRight className="size-4 transition group-hover:translate-x-0.5" aria-hidden />
                      </span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Ablauf als Linie mit Stationen */}
      <section id="ablauf" className="scroll-mt-14">
        <div className="mx-auto max-w-[1240px] px-4 py-20 sm:px-6">
          <h2 className="max-w-[20ch] font-semibold text-[clamp(1.9rem,3.6vw,2.9rem)] leading-[1.05]">
            Vom Link zur fertigen Seite in fünf Stationen.
          </h2>
          <ol className="relative mt-14 grid gap-10 md:grid-cols-5 md:gap-6">
            <span
              aria-hidden
              className="absolute top-[11px] bottom-[11px] left-[11px] w-1 rounded-full bg-primary md:top-[11px] md:right-[8%] md:bottom-auto md:left-[11px] md:h-1 md:w-auto"
            />
            {STATIONS.map((s, i) => (
              <li key={s.title} className="relative grid grid-cols-[24px_1fr] gap-4 md:grid-cols-1 md:gap-5">
                <span
                  className={`relative z-10 size-6 rounded-full border-4 border-primary ${i === STATIONS.length - 1 ? "bg-signal" : "bg-background"}`}
                  aria-hidden
                />
                <div>
                  <h3 className="font-semibold text-lg leading-snug">{s.title}</h3>
                  <p className="mt-1.5 text-muted-foreground">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Zielgruppen */}
      <section className="bg-secondary">
        <div className="mx-auto max-w-[1240px] px-4 py-20 sm:px-6">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.2fr)]">
            <h2 className="font-semibold text-[clamp(1.9rem,3.6vw,2.6rem)] leading-[1.05]">
              Gemacht für alle ohne Agentur.
            </h2>
            <ul className="grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
              {AUDIENCES.map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex gap-4">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-background text-primary shadow-xs">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <div>
                    <h3 className="font-semibold">{title}</h3>
                    <p className="mt-1 text-muted-foreground">{text}</p>
                  </div>
                </li>
              ))}
              <li className="flex gap-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-background text-primary shadow-xs">
                  <Building2 className="size-5" aria-hidden />
                </span>
                <div>
                  <h3 className="font-semibold">Ihre Seite gehört Ihnen</h3>
                  <p className="mt-1 text-muted-foreground">Export als eigenständige Webseite, ohne Bindung an uns.</p>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Abschluss */}
      <section className="bg-foreground text-background">
        <div className="mx-auto flex max-w-[1240px] flex-col items-start gap-8 px-4 py-20 sm:px-6 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="max-w-[16ch] font-semibold text-[clamp(2rem,4vw,3.2rem)] leading-[1.03]">
              Bereit für die neue Seite?
            </h2>
            <p className="mt-4 max-w-lg text-[17px] text-background/70">
              Später pflegen Sie Ihre Webseite einfach per Sprache: „Füge den Termin am Samstag hinzu“ – fertig.
            </p>
          </div>
          <Link
            href="/#start"
            className="inline-flex h-12 items-center gap-2 rounded-full bg-background px-6 font-medium text-foreground transition hover:bg-secondary"
          >
            Adresse eingeben <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      </section>
    </>
  );
}
