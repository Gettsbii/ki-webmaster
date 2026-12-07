import { z } from "zod";
import { WebUrlSchema } from "./primitives";

/**
 * Herkunft einer Faktenangabe (Kontakt, Termin, Preis, Person, Rechtstext).
 *
 * Es gibt bewusst KEINE Herkunft „KI“: Fakten stammen entweder wörtlich aus dem Import,
 * vom Benutzer oder fehlen. Ein von der KI erfundener Wert ist damit im Modell nicht darstellbar.
 */
export const ProvenanceSchema = z.discriminatedUnion("source", [
  z.strictObject({ source: z.literal("imported"), sourceUrl: WebUrlSchema }),
  z.strictObject({ source: z.literal("user") }),
  z.strictObject({ source: z.literal("missing") }),
]);
export type Provenance = z.infer<typeof ProvenanceSchema>;

export interface Fact<T> {
  value: T | null;
  provenance: Provenance;
  /** Angabe ist unsicher (z. B. mehrdeutiger Fund, alter Termin) und soll vom Benutzer geprüft werden. */
  needsReview: boolean;
}

/**
 * Erzeugt ein Schema für eine Faktenangabe.
 * Regel: `missing` ⇔ `value === null`.
 */
export function factSchema<T>(value: z.ZodType<T>) {
  return z
    .strictObject({
      value: value.nullable(),
      provenance: ProvenanceSchema,
      needsReview: z.boolean(),
    })
    .superRefine((fact, ctx) => {
      const isMissing = fact.provenance.source === "missing";
      if (isMissing && fact.value !== null) {
        ctx.addIssue({ code: "custom", message: "Fehlende Angabe darf keinen Wert enthalten", path: ["value"] });
      }
      if (!isMissing && fact.value === null) {
        ctx.addIssue({
          code: "custom",
          message: "Angabe ohne Wert muss als fehlend (missing) gekennzeichnet sein",
          path: ["provenance"],
        });
      }
    });
}

export function missingFact(): Fact<never> {
  return { value: null, provenance: { source: "missing" }, needsReview: false };
}

export function userFact<T>(value: T): Fact<T> {
  return { value, provenance: { source: "user" }, needsReview: false };
}
