import { z } from "zod";
import { HexColorSchema } from "./primitives";

/**
 * Kuratierte Schriften. Alle sind unter freier Lizenz (SIL OFL) verfügbar und werden vom Renderer
 * lokal eingebettet – keine externen Font-CDNs. `system-*` nutzt die Systemschrift ohne Download.
 */
export const FONT_IDS = [
  "system-sans",
  "system-serif",
  "inter",
  "source-sans-3",
  "work-sans",
  "merriweather",
  "lora",
  "playfair-display",
  "roboto-slab",
] as const;
export const FontIdSchema = z.enum(FONT_IDS);
export type FontId = z.infer<typeof FontIdSchema>;

export const ThemeColorsSchema = z.strictObject({
  primary: HexColorSchema,
  secondary: HexColorSchema,
  accent: HexColorSchema,
  background: HexColorSchema,
  surface: HexColorSchema,
  text: HexColorSchema,
});
export type ThemeColors = z.infer<typeof ThemeColorsSchema>;

export const ThemeSchema = z.strictObject({
  colors: ThemeColorsSchema,
  fonts: z.strictObject({ heading: FontIdSchema, body: FontIdSchema }),
  radius: z.enum(["none", "sm", "md", "lg"]),
  layoutVariant: z.enum(["classic", "modern", "bold"]),
});
export type Theme = z.infer<typeof ThemeSchema>;
