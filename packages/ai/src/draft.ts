import { FONT_IDS, IndustrySchema } from "@kiw/website-schema";
import { z } from "zod";

/**
 * Vereinfachtes Format, das die KI ausfüllt. Es enthält keine IDs und keine Herkunftsangaben:
 * beides setzt `draftToSiteModel` deterministisch. Faktenfelder (Kontakt, Termine, Preise, Personen,
 * Rechtstexte) dürfen nur wörtlich aus dem Quelltext stammen und werden dagegen geprüft.
 */
const opt = <T extends z.ZodType>(schema: T) => schema.nullish();
const Hex = z.string().regex(/^#[0-9a-fA-F]{6}$/);
const PageRef = z.string().describe("slug der Zielseite, leer für die Startseite");

export const DraftSectionSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("hero"),
    variant: opt(z.enum(["centered", "split", "image-background"])),
    heading: z.string(),
    subheading: opt(z.string()),
    ctaLabel: opt(z.string()),
    ctaPage: opt(PageRef),
  }),
  z.object({
    type: z.literal("text"),
    variant: opt(z.enum(["plain", "highlight"])),
    heading: opt(z.string()),
    body: z.string(),
  }),
  z.object({
    type: z.literal("services"),
    variant: opt(z.enum(["cards", "list"])),
    heading: z.string(),
    intro: opt(z.string()),
    items: z.array(z.object({ title: z.string(), description: opt(z.string()), price: opt(z.string()) })),
  }),
  z.object({
    type: z.literal("contact"),
    variant: opt(z.enum(["simple", "split"])),
    heading: z.string(),
    intro: opt(z.string()),
  }),
  z.object({ type: z.literal("openingHours"), variant: opt(z.enum(["table", "compact"])), heading: z.string() }),
  z.object({
    type: z.literal("events"),
    variant: opt(z.enum(["list", "cards"])),
    heading: z.string(),
    intro: opt(z.string()),
    items: z.array(
      z.object({
        title: z.string(),
        date: z.string().describe("JJJJ-MM-TT"),
        time: opt(z.string().describe("HH:MM")),
        location: opt(z.string()),
        description: opt(z.string()),
      }),
    ),
  }),
  z.object({
    type: z.literal("team"),
    variant: opt(z.enum(["grid", "list"])),
    heading: z.string(),
    intro: opt(z.string()),
    items: z.array(z.object({ name: z.string(), role: opt(z.string()), bio: opt(z.string()) })),
  }),
  z.object({
    type: z.literal("gigs"),
    variant: opt(z.enum(["list", "table"])),
    heading: z.string(),
    items: z.array(
      z.object({
        date: z.string().describe("JJJJ-MM-TT"),
        venue: z.string(),
        city: opt(z.string()),
        ticketUrl: opt(z.string()),
      }),
    ),
  }),
  z.object({
    type: z.literal("cta"),
    variant: opt(z.enum(["banner", "card"])),
    heading: z.string(),
    body: opt(z.string()),
    buttonLabel: z.string(),
    targetPage: PageRef,
  }),
]);
export type DraftSection = z.infer<typeof DraftSectionSchema>;

export const DraftThemeSchema = z.object({
  primary: Hex,
  secondary: Hex,
  accent: Hex,
  background: Hex,
  surface: Hex,
  text: Hex,
  headingFont: z.enum(FONT_IDS),
  bodyFont: z.enum(FONT_IDS),
  radius: z.enum(["none", "sm", "md", "lg"]),
  layoutVariant: z.enum(["classic", "modern", "bold"]),
});

export const DraftBusinessSchema = z.object({
  name: opt(z.string()),
  email: opt(z.string()),
  phone: opt(z.string()),
  street: opt(z.string()),
  postalCode: opt(z.string()),
  city: opt(z.string()),
  openingHours: opt(
    z.array(
      z.object({
        day: z.enum(["mon", "tue", "wed", "thu", "fri", "sat", "sun"]),
        opens: z.string().describe("HH:MM"),
        closes: z.string().describe("HH:MM"),
      }),
    ),
  ),
  openingNotes: opt(z.array(z.string())),
  imprint: opt(z.string()),
  privacyPolicy: opt(z.string()),
});

export const DraftPageSchema = z.object({
  slug: z.string().describe("leer für die Startseite, sonst kurz und kebab-case"),
  title: z.string(),
  navLabel: z.string(),
  seoDescription: opt(z.string()),
  sections: z.array(DraftSectionSchema),
});

export type DraftPage = z.infer<typeof DraftPageSchema>;
export type DraftBusiness = z.infer<typeof DraftBusinessSchema>;

export const DraftSchema = z.object({
  siteName: z.string(),
  description: opt(z.string()),
  industry: IndustrySchema,
  theme: DraftThemeSchema,
  business: DraftBusinessSchema,
  pages: z.array(DraftPageSchema).min(1),
});
export type Draft = z.infer<typeof DraftSchema>;
