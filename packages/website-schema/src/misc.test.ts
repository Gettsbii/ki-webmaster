import { describe, expect, it } from "vitest";
import { sectionCatalog } from "./catalog";
import { contrastRatio, readableTextOn } from "./contrast";
import { SectionSchema } from "./sections";

describe("contrast", () => {
  it("berechnet bekannte WCAG-Werte", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 5);
    expect(contrastRatio("#ffffff", "#ffffff")).toBeCloseTo(1, 5);
    expect(contrastRatio("#777777", "#ffffff")).toBeCloseTo(4.48, 2);
  });

  it("wählt lesbare Textfarbe", () => {
    expect(readableTextOn("#0b5d3b")).toBe("#ffffff");
    expect(readableTextOn("#f2b705")).toBe("#000000");
  });

  it("lehnt ungültige Farben ab", () => {
    expect(() => contrastRatio("red", "#ffffff")).toThrow();
  });
});

describe("sectionCatalog", () => {
  it("enthält jeden Abschnittstyp genau einmal mit seinen Varianten", () => {
    const catalog = sectionCatalog();
    expect(catalog).toHaveLength(SectionSchema.options.length);
    expect(new Set(catalog.map((c) => c.type)).size).toBe(catalog.length);
    expect(catalog.find((c) => c.type === "events")).toMatchObject({
      label: "Veranstaltungen",
      variants: ["list", "cards"],
      recommendedFor: ["club"],
    });
  });
});
