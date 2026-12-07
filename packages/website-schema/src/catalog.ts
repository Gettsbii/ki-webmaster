import type { Industry } from "./primitives";
import { SectionSchema, type SectionType } from "./sections";

export interface SectionDescriptor {
  type: SectionType;
  /** Deutsche Bezeichnung für Editor und KI-Prompts. */
  label: string;
  variants: readonly string[];
  /** Branchen, für die der Abschnitt typischerweise empfohlen wird; leer = allgemein. */
  recommendedFor: readonly Industry[];
}

const LABELS: Record<SectionType, string> = {
  hero: "Einleitung (Kopfbereich)",
  text: "Textabschnitt",
  services: "Leistungen und Produkte",
  gallery: "Bildergalerie",
  contact: "Kontakt",
  openingHours: "Öffnungszeiten",
  events: "Veranstaltungen",
  team: "Team und Mitglieder",
  gigs: "Auftritte",
  cta: "Handlungsaufruf",
};

const RECOMMENDED: Record<SectionType, readonly Industry[]> = {
  hero: [],
  text: [],
  services: ["craft", "small_business", "dj", "musician"],
  gallery: [],
  contact: [],
  openingHours: ["craft", "small_business"],
  events: ["club"],
  team: ["club", "craft"],
  gigs: ["musician", "dj"],
  cta: [],
};

/** Katalog aller Abschnittstypen mit erlaubten Varianten – abgeleitet aus dem Schema, damit beides nie auseinanderläuft. */
export function sectionCatalog(): SectionDescriptor[] {
  return SectionSchema.options.map((option) => {
    const type = option.shape.type.value as SectionType;
    return { type, label: LABELS[type], variants: option.shape.variant.options, recommendedFor: RECOMMENDED[type] };
  });
}
