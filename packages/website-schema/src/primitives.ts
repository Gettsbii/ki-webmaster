import { z } from "zod";

/** Stabile Kennung für Seiten, Abschnitte, Einträge und Assets: Kleinbuchstaben, Ziffern, Bindestrich. */
export const IdSchema = z
  .string()
  .regex(/^[a-z0-9][a-z0-9-]{0,63}$/, "Ungültige Kennung (erlaubt: a–z, 0–9, Bindestrich, max. 64 Zeichen)");
export type Id = z.infer<typeof IdSchema>;

/** URL-Pfadsegment einer Seite; leerer String steht für die Startseite. */
export const SlugSchema = z
  .string()
  .regex(/^$|^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Ungültiger Seitenpfad (erlaubt: a–z, 0–9, Bindestrich)");

export const HexColorSchema = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Farbe muss im Format #rrggbb angegeben werden");

/** Externe Links in Kundenseiten: nur http(s). mailto/tel werden vom Renderer aus Fakten erzeugt. */
export const WebUrlSchema = z.url({ protocol: /^https?$/, error: "Nur http- oder https-Adressen sind erlaubt" });

/** Kurzer, einzeiliger Text (Überschriften, Bezeichnungen). */
export const ShortTextSchema = z.string().trim().min(1).max(200);
/** Längerer Fließtext; Absätze durch Leerzeile getrennt. Wird immer als Text (nie als HTML) gerendert. */
export const LongTextSchema = z.string().trim().min(1).max(5000);

export const IndustrySchema = z.enum(["club", "musician", "dj", "craft", "small_business", "other"]);
export type Industry = z.infer<typeof IndustrySchema>;
