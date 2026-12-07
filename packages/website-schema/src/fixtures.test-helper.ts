import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { SiteModel } from "./site";

export const FIXTURE_NAMES = ["verein", "dj", "handwerk"] as const;

/** Lädt eine Modell-Fixture aus tests/fixtures/models (frische Kopie bei jedem Aufruf). */
export function loadFixture(name: (typeof FIXTURE_NAMES)[number]): SiteModel {
  const url = new URL(`../../../tests/fixtures/models/${name}.json`, import.meta.url);
  return JSON.parse(readFileSync(fileURLToPath(url), "utf8")) as SiteModel;
}
