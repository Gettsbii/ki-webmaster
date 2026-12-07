import { z } from "zod";
import { factSchema } from "./fact";
import { IdSchema, IndustrySchema, ShortTextSchema, SlugSchema } from "./primitives";
import { SectionSchema, TimeSchema } from "./sections";
import { ThemeSchema } from "./theme";

export const CURRENT_SCHEMA_VERSION = 1 as const;

export const WeekdaySchema = z.enum(["mon", "tue", "wed", "thu", "fri", "sat", "sun"]);

export const OpeningHoursSchema = z.strictObject({
  regular: z
    .array(z.strictObject({ day: WeekdaySchema, opens: TimeSchema, closes: TimeSchema }))
    .max(28)
    .refine((slots) => slots.every((s) => s.opens < s.closes), "Öffnungszeit muss vor der Schließzeit liegen"),
  /** Freitext-Hinweise, z. B. „Termine nach Vereinbarung“. */
  notes: z.array(ShortTextSchema).max(10).optional(),
});
export type OpeningHours = z.infer<typeof OpeningHoursSchema>;

export const AddressSchema = z.strictObject({
  street: ShortTextSchema,
  postalCode: z.string().trim().min(3).max(12),
  city: ShortTextSchema,
  country: ShortTextSchema.optional(),
});
export type Address = z.infer<typeof AddressSchema>;

/** Rechtstexte können lang sein; sie werden nie generiert, sondern nur importiert oder vom Benutzer eingegeben. */
const LegalTextSchema = z.string().trim().min(1).max(50_000);

export const BusinessSchema = z.strictObject({
  name: factSchema(ShortTextSchema),
  email: factSchema(z.email({ error: "Ungültige E-Mail-Adresse" })),
  phone: factSchema(
    z
      .string()
      .trim()
      .regex(/^\+?[0-9 ()/-]{5,30}$/, "Ungültige Telefonnummer"),
  ),
  address: factSchema(AddressSchema),
  openingHours: factSchema(OpeningHoursSchema),
  legal: z.strictObject({
    imprint: factSchema(LegalTextSchema),
    privacyPolicy: factSchema(LegalTextSchema),
  }),
});
export type Business = z.infer<typeof BusinessSchema>;
export const BUSINESS_FACT_FIELDS = [
  "name",
  "email",
  "phone",
  "address",
  "openingHours",
  "imprint",
  "privacyPolicy",
] as const;
export type BusinessFactField = (typeof BUSINESS_FACT_FIELDS)[number];

export const AssetSchema = z.strictObject({
  id: IdSchema,
  kind: z.enum(["image", "logo"]),
  /** Beschreibender Alternativtext (Barrierefreiheit). */
  alt: ShortTextSchema,
  width: z.int().positive().optional(),
  height: z.int().positive().optional(),
});
export type Asset = z.infer<typeof AssetSchema>;

export const PageSchema = z.strictObject({
  id: IdSchema,
  slug: SlugSchema,
  title: ShortTextSchema,
  seo: z.strictObject({
    title: ShortTextSchema,
    description: z.string().trim().min(1).max(300).optional(),
  }),
  sections: z.array(SectionSchema).max(30),
});
export type Page = z.infer<typeof PageSchema>;

export const SiteModelSchema = z.strictObject({
  schemaVersion: z.literal(CURRENT_SCHEMA_VERSION),
  meta: z.strictObject({
    language: z.string().regex(/^[a-z]{2}(?:-[A-Z]{2})?$/, "Sprachcode wie „de“ oder „de-DE“"),
    siteName: ShortTextSchema,
    industry: IndustrySchema,
    description: z.string().trim().min(1).max(300).optional(),
    logoAssetId: IdSchema.optional(),
  }),
  theme: ThemeSchema,
  business: BusinessSchema,
  navigation: z.strictObject({
    items: z.array(z.strictObject({ label: ShortTextSchema, pageId: IdSchema })).max(12),
  }),
  /** Die erste Seite ist die Startseite und hat den leeren Pfad. */
  pages: z.array(PageSchema).min(1).max(20),
  assets: z.array(AssetSchema).max(300),
});
export type SiteModel = z.infer<typeof SiteModelSchema>;
