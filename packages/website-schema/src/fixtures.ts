import dj from "../fixtures/dj.json" with { type: "json" };
import handwerk from "../fixtures/handwerk.json" with { type: "json" };
import verein from "../fixtures/verein.json" with { type: "json" };
import { type SiteModel, SiteModelSchema } from "./site";

/**
 * Frei erfundene Beispielmodelle (Verein, DJ, Handwerk) für Tests und für den sichtbar gekennzeichneten
 * Demo-Modus der App. Sie enthalten keine echten Personen- oder Unternehmensdaten.
 */
export const FIXTURE_NAMES = ["verein", "dj", "handwerk"] as const;
export type FixtureName = (typeof FIXTURE_NAMES)[number];

const RAW: Record<FixtureName, unknown> = { verein, dj, handwerk };

export const FIXTURE_LABELS: Record<FixtureName, string> = {
  verein: "Sportverein",
  dj: "DJ",
  handwerk: "Tischlerei",
};

/** Liefert eine frische, gegen das Schema geprüfte Kopie der Beispielseite. */
export function loadFixture(name: FixtureName): SiteModel {
  return SiteModelSchema.parse(structuredClone(RAW[name]));
}
