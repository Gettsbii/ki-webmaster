import { FIXTURE_NAMES, type FixtureName } from "@kiw/website-schema/fixtures";
import {
  ArrowRight,
  FileSearch,
  Hammer,
  Headphones,
  ListChecks,
  MessageSquareText,
  Mic,
  Music,
  PackageOpen,
  ShieldCheck,
  Store,
  Users,
} from "lucide-react";
import Link from "next/link";
import { Composer } from "@/components/composer";
import { ProductShowcase } from "@/components/product-showcase";

const EXAMPLES: Record<FixtureName, string> = {
  verein: "Sportverein",
  dj: "DJ",
  handwerk: "Tischlerei",
};

const AUDIENCES = [
  { icon: Users, label: "Vereine" },
  { icon: Music, label: "Musiker" },
  { icon: Headphones, label: "DJs" },
  { icon: Hammer, label: "Handwerk" },
  { icon: Store, label: "Kleinbetriebe" },
];

const FEATURES = [
  {
    icon: FileSearch,
    title: "Liest Ihre bisherige Seite",
    text: "Texte, Leistungen, Termine und Kontaktdaten werden erfasst und sauber geordnet.",
    wide: true,
  },
  {
    icon: ShieldCheck,
    title: "Nichts wird erfunden",
    text: "Jede Telefonnummer, jeder Termin und jeder Preis wird mit Ihrem Original abgeglichen.",
  },
  {
    icon: ListChecks,
    title: "Erst der Plan, dann der Bau",
    text: "Sie sehen Seiten, Gestaltung und Lücken – und geben frei.",
  },
  {
    icon: MessageSquareText,
    title: "Ändern im Gespräch",
    text: "„Wärmere Farben“, „kürzere Überschrift“ – der Assistent setzt es live um, jederzeit rückgängig.",
    wide: true,
  },
  {
    icon: PackageOpen,
    title: "Gehört Ihnen",
    text: "Export als eigenständige, schnelle Webseite. Ohne Bindung.",
  },
  {
    icon: Mic,
    title: "Bald per Sprache",
    text: "„Trag den Termin am Samstag ein“ – und die Seite ist aktuell.",
    soon: true,
  },
];

const STEPS = [
  { title: "Adresse und Wünsche", text: "Alte Webseite nennen und sagen, was besser werden soll." },
  { title: "Plan freigeben", text: "Claude zeigt, was gefunden wurde und wie die neue Seite aufgebaut wird." },
  {
    title: "Live entstehen lassen",
    text: "Seite für Seite in der Vorschau, danach per Chat verfeinern und exportieren.",
  },
];

function Aurora({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 -z-10 overflow-hidden ${className}`}>
      <div className="aurora-blob top-[-18%] left-[8%] size-[46rem] bg-[#5a49ee]" />
      <div
        className="aurora-blob top-[-8%] right-[2%] size-[38rem] bg-[#2a7bff]"
        style={{ animationDelay: "-6s", animationDuration: "22s" }}
      />
      <div
        className="aurora-blob top-[22%] left-[38%] size-[30rem] bg-[#c04bff] opacity-35"
        style={{ animationDelay: "-11s", animationDuration: "26s" }}
      />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgb(255_255_255/0.045)_1px,transparent_1px),linear-gradient(to_bottom,rgb(255_255_255/0.045)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_70%_55%_at_50%_30%,black,transparent)]" />
      <div className="absolute inset-x-0 bottom-0 h-64 bg-gradient-to-b from-transparent to-background" />
    </div>
  );
}

export default function HomePage() {
  return (
    <>
      {/* Einstieg */}
      <section id="start" className="relative isolate scroll-mt-14 overflow-hidden">
        <Aurora />
        <div className="mx-auto max-w-[1240px] px-4 pt-20 pb-16 text-center sm:px-6 lg:pt-28">
          <p className="rise mx-auto inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] py-1 pr-3 pl-1 text-[12.5px] text-foreground/80 backdrop-blur">
            <span className="relative overflow-hidden rounded-full bg-brand-gradient px-2 py-0.5 font-medium text-[11px] text-white">
              <span className="shimmer absolute inset-0" aria-hidden />
              Neu
            </span>
            Webseiten-Neustart mit Claude
          </p>
          <h1
            className="rise mx-auto mt-7 max-w-[14ch] text-balance font-semibold text-[clamp(2.9rem,7.6vw,6.2rem)] leading-[0.98] tracking-[-0.045em]"
            style={{ animationDelay: "80ms" }}
          >
            Ihre Webseite. <span className="text-gradient">Neu erfunden.</span>
          </h1>
          <p
            className="rise mx-auto mt-6 max-w-[38rem] text-pretty text-[17px] text-muted-foreground leading-relaxed sm:text-lg"
            style={{ animationDelay: "160ms" }}
          >
            Adresse eingeben, Wünsche dazuschreiben – der KI-Webmaster liest Ihre Inhalte, plant mit Ihnen und baut die
            neue Seite live vor Ihren Augen.
          </p>
          <div className="rise mx-auto mt-10 max-w-[760px]" style={{ animationDelay: "240ms" }}>
            <Composer />
          </div>
          <p className="mx-auto max-w-[760px] px-2 text-[12.5px] text-muted-foreground">
            Oder ein fertiges Beispiel öffnen:{" "}
            {FIXTURE_NAMES.map((name, i) => (
              <span key={name}>
                {i > 0 && <span aria-hidden> · </span>}
                <Link
                  href={`/arbeitsbereich?beispiel=${name}`}
                  className="text-foreground/85 underline decoration-white/20 underline-offset-4 transition hover:decoration-[#8b7dff]"
                >
                  {EXAMPLES[name]}
                </Link>
              </span>
            ))}
            <span className="block pt-1 text-muted-foreground/70">
              Früher Entwicklungsstand: Den Text Ihrer Seite fügen Sie im nächsten Schritt noch selbst ein.
            </span>
          </p>
        </div>

        {/* 3D-Produktansicht */}
        <div className="px-4 pb-24 sm:px-6">
          <ProductShowcase />
        </div>
      </section>

      {/* Zielgruppen */}
      <section aria-label="Für wen" className="border-white/[0.06] border-y bg-white/[0.015]">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-center gap-x-10 gap-y-4 px-4 py-7 text-muted-foreground text-sm sm:px-6">
          <span className="text-muted-foreground/70 text-xs uppercase tracking-[0.18em]">Gemacht für</span>
          {AUDIENCES.map(({ icon: Icon, label }) => (
            <span key={label} className="inline-flex items-center gap-2 text-foreground/75">
              <Icon className="size-4 text-[#a99dff]" aria-hidden />
              {label}
            </span>
          ))}
        </div>
      </section>

      {/* Funktionen als Bento-Raster */}
      <section id="funktionen" className="relative scroll-mt-14">
        <div className="mx-auto max-w-[1240px] px-4 py-28 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-gradient font-medium text-sm">Funktionen</p>
            <h2 className="mt-3 text-balance font-semibold text-[clamp(2rem,4.2vw,3.4rem)] leading-[1.04] tracking-[-0.035em]">
              Professionell wie eine Agentur. Einfach wie ein Gespräch.
            </h2>
          </div>
          <ul className="mt-16 grid gap-4 md:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, text, wide, soon }) => (
              <li
                key={title}
                className={`glass hairline-gradient group relative overflow-hidden rounded-3xl p-7 transition duration-300 hover:-translate-y-0.5 ${wide ? "md:col-span-2" : ""}`}
              >
                <div
                  aria-hidden
                  className="-top-24 -right-24 absolute size-56 rounded-full bg-[#6a5af9]/20 opacity-0 blur-3xl transition duration-500 group-hover:opacity-100"
                />
                <span className="grid size-11 place-items-center rounded-2xl bg-brand-gradient text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.3),0_10px_24px_-10px_rgb(106_90_249/0.9)]">
                  <Icon className="size-5" aria-hidden />
                </span>
                <h3 className="mt-6 flex items-center gap-2 font-semibold text-xl tracking-[-0.02em]">
                  {title}
                  {soon && (
                    <span className="rounded-full border border-white/10 px-2 py-0.5 font-medium font-sans text-[11px] text-muted-foreground tracking-normal">
                      geplant
                    </span>
                  )}
                </h3>
                <p className="mt-2 max-w-md text-muted-foreground leading-relaxed">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Ablauf */}
      <section id="ablauf" className="relative scroll-mt-14 overflow-hidden">
        <div
          aria-hidden
          className="-translate-x-1/2 absolute top-0 left-1/2 h-px w-[80%] bg-gradient-to-r from-transparent via-[#8b7dff]/50 to-transparent"
        />
        <div className="mx-auto max-w-[1240px] px-4 py-28 sm:px-6">
          <div className="grid gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
            <div>
              <p className="text-gradient font-medium text-sm">Ablauf</p>
              <h2 className="mt-3 max-w-[14ch] font-semibold text-[clamp(2rem,4.2vw,3.4rem)] leading-[1.04] tracking-[-0.035em]">
                Drei Schritte zur neuen Seite.
              </h2>
            </div>
            <ol className="space-y-4">
              {STEPS.map((s, i) => (
                <li key={s.title} className="glass flex gap-6 rounded-3xl p-6 sm:p-7">
                  <span className="text-gradient font-display font-semibold text-5xl leading-none tracking-[-0.05em]">
                    0{i + 1}
                  </span>
                  <div>
                    <h3 className="font-semibold text-xl tracking-[-0.02em]">{s.title}</h3>
                    <p className="mt-1.5 text-muted-foreground leading-relaxed">{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Abschluss */}
      <section className="px-4 pb-24 sm:px-6">
        <div className="hairline-gradient relative isolate mx-auto max-w-[1240px] overflow-hidden rounded-[32px] px-6 py-20 text-center sm:py-24">
          <Aurora className="opacity-80" />
          <h2 className="mx-auto max-w-[16ch] text-balance font-semibold text-[clamp(2.2rem,5vw,4.2rem)] leading-[1.02] tracking-[-0.04em]">
            Bereit für Ihre <span className="text-gradient">neue Seite?</span>
          </h2>
          <p className="mx-auto mt-5 max-w-lg text-lg text-muted-foreground">
            In wenigen Minuten vom alten Auftritt zum modernen Entwurf.
          </p>
          <Link
            href="/#start"
            className="mt-9 inline-flex h-12 items-center gap-2 rounded-full bg-foreground px-7 font-medium text-background shadow-[0_0_0_1px_rgb(255_255_255/0.2),0_18px_40px_-12px_rgb(139_125_255/0.8)] transition hover:bg-white"
          >
            Jetzt Adresse eingeben <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      </section>
    </>
  );
}
