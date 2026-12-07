import { z } from "zod";
import { factSchema } from "./fact";
import { IdSchema, LongTextSchema, ShortTextSchema, WebUrlSchema } from "./primitives";

/** Ziel eines Buttons: eigene Seite oder externe Adresse. */
export const LinkTargetSchema = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("page"), pageId: IdSchema }),
  z.strictObject({ kind: z.literal("url"), url: WebUrlSchema }),
]);
export type LinkTarget = z.infer<typeof LinkTargetSchema>;

export const ButtonSchema = z.strictObject({ label: ShortTextSchema, target: LinkTargetSchema });

/** ISO-Datum JJJJ-MM-TT. */
export const IsoDateSchema = z.iso.date({ error: "Datum muss im Format JJJJ-MM-TT angegeben werden" });
/** Uhrzeit HH:MM (24 h). */
export const TimeSchema = z
  .string()
  .regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/, "Uhrzeit muss im Format HH:MM angegeben werden");

const base = { id: IdSchema };

export const HeroSectionSchema = z.strictObject({
  ...base,
  type: z.literal("hero"),
  variant: z.enum(["centered", "split", "image-background"]),
  heading: ShortTextSchema,
  subheading: LongTextSchema.optional(),
  imageAssetId: IdSchema.optional(),
  cta: ButtonSchema.optional(),
});

export const TextSectionSchema = z.strictObject({
  ...base,
  type: z.literal("text"),
  variant: z.enum(["plain", "highlight"]),
  heading: ShortTextSchema.optional(),
  body: LongTextSchema,
});

export const ServicesSectionSchema = z.strictObject({
  ...base,
  type: z.literal("services"),
  variant: z.enum(["cards", "list"]),
  heading: ShortTextSchema,
  intro: LongTextSchema.optional(),
  items: z
    .array(
      z.strictObject({
        id: IdSchema,
        title: ShortTextSchema,
        description: LongTextSchema.optional(),
        price: factSchema(ShortTextSchema).optional(),
      }),
    )
    .max(50),
});

export const GallerySectionSchema = z.strictObject({
  ...base,
  type: z.literal("gallery"),
  variant: z.enum(["grid", "masonry"]),
  heading: ShortTextSchema.optional(),
  items: z
    .array(
      z.strictObject({
        id: IdSchema,
        assetId: IdSchema,
        alt: ShortTextSchema,
        caption: ShortTextSchema.optional(),
      }),
    )
    .max(60),
});

/** Zeigt die Kontaktangaben aus `business`; enthält selbst keine Fakten. */
export const ContactSectionSchema = z.strictObject({
  ...base,
  type: z.literal("contact"),
  variant: z.enum(["simple", "split"]),
  heading: ShortTextSchema,
  intro: LongTextSchema.optional(),
});

/** Zeigt die Öffnungszeiten aus `business`; enthält selbst keine Fakten. */
export const OpeningHoursSectionSchema = z.strictObject({
  ...base,
  type: z.literal("openingHours"),
  variant: z.enum(["table", "compact"]),
  heading: ShortTextSchema,
});

export const EventsSectionSchema = z.strictObject({
  ...base,
  type: z.literal("events"),
  variant: z.enum(["list", "cards"]),
  heading: ShortTextSchema,
  intro: LongTextSchema.optional(),
  items: z
    .array(
      z.strictObject({
        id: IdSchema,
        title: factSchema(ShortTextSchema),
        date: factSchema(IsoDateSchema),
        time: factSchema(TimeSchema).optional(),
        location: factSchema(ShortTextSchema),
        description: LongTextSchema.optional(),
      }),
    )
    .max(100),
});

export const TeamSectionSchema = z.strictObject({
  ...base,
  type: z.literal("team"),
  variant: z.enum(["grid", "list"]),
  heading: ShortTextSchema,
  intro: LongTextSchema.optional(),
  items: z
    .array(
      z.strictObject({
        id: IdSchema,
        name: factSchema(ShortTextSchema),
        role: factSchema(ShortTextSchema),
        bio: LongTextSchema.optional(),
        photoAssetId: IdSchema.optional(),
      }),
    )
    .max(100),
});

export const GigsSectionSchema = z.strictObject({
  ...base,
  type: z.literal("gigs"),
  variant: z.enum(["list", "table"]),
  heading: ShortTextSchema,
  items: z
    .array(
      z.strictObject({
        id: IdSchema,
        date: factSchema(IsoDateSchema),
        venue: factSchema(ShortTextSchema),
        city: factSchema(ShortTextSchema).optional(),
        ticketUrl: factSchema(WebUrlSchema).optional(),
      }),
    )
    .max(200),
});

export const CtaSectionSchema = z.strictObject({
  ...base,
  type: z.literal("cta"),
  variant: z.enum(["banner", "card"]),
  heading: ShortTextSchema,
  body: LongTextSchema.optional(),
  button: ButtonSchema,
});

export const SectionSchema = z.discriminatedUnion("type", [
  HeroSectionSchema,
  TextSectionSchema,
  ServicesSectionSchema,
  GallerySectionSchema,
  ContactSectionSchema,
  OpeningHoursSectionSchema,
  EventsSectionSchema,
  TeamSectionSchema,
  GigsSectionSchema,
  CtaSectionSchema,
]);
export type Section = z.infer<typeof SectionSchema>;
export type SectionType = Section["type"];
export type SectionOf<T extends SectionType> = Extract<Section, { type: T }>;

/** Abschnittstypen mit Einträgen (Listen). */
export const LIST_SECTION_TYPES = ["services", "gallery", "events", "team", "gigs"] as const;
export type ListSectionType = (typeof LIST_SECTION_TYPES)[number];

/**
 * Bearbeitbare Textfelder je Abschnittstyp (Pfad mit Punkt für verschachtelte Felder).
 * Nur diese Felder darf `text.set` ändern – Fakten werden ausschließlich über `fact.set` geändert.
 */
export const SECTION_TEXT_FIELDS: Record<SectionType, readonly string[]> = {
  hero: ["heading", "subheading", "cta.label"],
  text: ["heading", "body"],
  services: ["heading", "intro"],
  gallery: ["heading"],
  contact: ["heading", "intro"],
  openingHours: ["heading"],
  events: ["heading", "intro"],
  team: ["heading", "intro"],
  gigs: ["heading"],
  cta: ["heading", "body", "button.label"],
};

/** Bearbeitbare Textfelder der Einträge je Listentyp. */
export const ITEM_TEXT_FIELDS: Record<ListSectionType, readonly string[]> = {
  services: ["title", "description"],
  gallery: ["alt", "caption"],
  events: ["description"],
  team: ["bio"],
  gigs: [],
};

/** Faktenfelder der Einträge je Listentyp. */
export const ITEM_FACT_FIELDS: Record<ListSectionType, readonly string[]> = {
  services: ["price"],
  gallery: [],
  events: ["title", "date", "time", "location"],
  team: ["name", "role"],
  gigs: ["date", "venue", "city", "ticketUrl"],
};

/** Bild-Felder (Asset-Verweise), die `asset.replace` ändern darf. */
export const SECTION_ASSET_FIELDS: Partial<Record<SectionType, string>> = { hero: "imageAssetId" };
export const ITEM_ASSET_FIELDS: Partial<Record<ListSectionType, string>> = { gallery: "assetId", team: "photoAssetId" };

export function isListSectionType(type: SectionType): type is ListSectionType {
  return (LIST_SECTION_TYPES as readonly string[]).includes(type);
}
