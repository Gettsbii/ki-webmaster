import { describe, expect, it } from "vitest";
import { FIXTURE_NAMES, loadFixture } from "./fixtures.test-helper";
import { migrateSite } from "./migrate";
import { validateSite } from "./validate";

function codes(result: ReturnType<typeof validateSite>): string[] {
  return result.ok ? [] : result.errors.map((e) => e.code);
}

describe("validateSite – Fixtures", () => {
  it.each(FIXTURE_NAMES)("Fixture „%s“ ist gültig", (name) => {
    const result = validateSite(loadFixture(name));
    expect(result.ok, JSON.stringify(result.ok ? [] : result.errors, null, 2)).toBe(true);
  });

  it("warnt bei fehlendem Impressum und fehlender Datenschutzerklärung", () => {
    const result = validateSite(loadFixture("verein"));
    expect(result.warnings.filter((w) => w.code === "LEGAL_MISSING")).toHaveLength(2);
  });

  it("vollständige Rechtstexte erzeugen keine Warnung", () => {
    expect(validateSite(loadFixture("handwerk")).warnings).toEqual([]);
  });
});

describe("validateSite – Faktenregel", () => {
  it("lehnt eine KI-Herkunft bei Fakten ab", () => {
    const site = loadFixture("verein");
    (site.business.email.provenance as unknown) = { source: "ai" };
    expect(codes(validateSite(site))).toContain("SCHEMA_INVALID");
  });

  it("lehnt einen Wert bei als fehlend markierter Angabe ab", () => {
    const site = loadFixture("verein");
    site.business.phone = { value: "0000 000000", provenance: { source: "missing" }, needsReview: false };
    expect(codes(validateSite(site))).toContain("SCHEMA_INVALID");
  });

  it("lehnt eine Angabe ohne Wert ab, die nicht als fehlend markiert ist", () => {
    const site = loadFixture("verein");
    site.business.phone = { value: null, provenance: { source: "user" }, needsReview: false };
    expect(codes(validateSite(site))).toContain("SCHEMA_INVALID");
  });

  it("verlangt eine Quelladresse bei importierten Angaben", () => {
    const site = loadFixture("verein");
    (site.business.email.provenance as unknown) = { source: "imported" };
    expect(codes(validateSite(site))).toContain("SCHEMA_INVALID");
  });
});

describe("validateSite – Struktur", () => {
  it("lehnt unbekannte Abschnittstypen ab", () => {
    const site = loadFixture("verein");
    (site.pages[0]?.sections as unknown[] | undefined)?.push({ id: "x", type: "shop", variant: "grid" });
    expect(codes(validateSite(site))).toContain("SCHEMA_INVALID");
  });

  it("lehnt unbekannte Zusatzfelder ab (z. B. HTML aus der KI)", () => {
    const site = loadFixture("verein");
    (site.pages[0]?.sections[0] as Record<string, unknown>).html = "<script>alert(1)</script>";
    expect(codes(validateSite(site))).toContain("SCHEMA_INVALID");
  });

  it("lehnt javascript:-Links ab", () => {
    const site = loadFixture("verein");
    const hero = site.pages[0]?.sections[0];
    if (hero?.type !== "hero") throw new Error("Fixture erwartet Hero");
    (hero.cta as unknown) = { label: "x", target: { kind: "url", url: "javascript:alert(1)" } };
    expect(codes(validateSite(site))).toContain("SCHEMA_INVALID");
  });

  it("erkennt doppelte Abschnittskennungen", () => {
    const site = loadFixture("verein");
    const first = site.pages[0]?.sections[0];
    if (!first) throw new Error("Fixture unvollständig");
    site.pages[1]?.sections.push({ ...first });
    expect(codes(validateSite(site))).toContain("DUPLICATE_ID");
  });

  it("erkennt doppelte Seitenpfade und falschen Startseitenpfad", () => {
    const site = loadFixture("verein");
    if (site.pages[1]) site.pages[1].slug = "kontakt";
    if (site.pages[0]) site.pages[0].slug = "start";
    expect(codes(validateSite(site))).toEqual(expect.arrayContaining(["DUPLICATE_SLUG", "HOME_SLUG"]));
  });

  it("erkennt Verweise auf nicht vorhandene Seiten und Bilder", () => {
    const site = loadFixture("dj");
    site.navigation.items.push({ label: "Fehlt", pageId: "gibt-es-nicht" });
    site.assets = site.assets.filter((a) => a.id !== "publikum");
    const result = validateSite(site);
    expect(codes(result)).toEqual(expect.arrayContaining(["UNKNOWN_PAGE", "UNKNOWN_ASSET"]));
  });

  it("lehnt ungültige Datumswerte bei Terminen ab", () => {
    const site = loadFixture("verein");
    const events = site.pages[0]?.sections.find((s) => s.type === "events");
    if (events?.type !== "events" || !events.items[0]) throw new Error("Fixture erwartet Termine");
    events.items[0].date = { value: "3. Juli", provenance: { source: "user" }, needsReview: false };
    expect(codes(validateSite(site))).toContain("SCHEMA_INVALID");
  });

  it("warnt bei zu geringem Textkontrast", () => {
    const site = loadFixture("handwerk");
    site.theme.colors.text = "#dddddd";
    const result = validateSite(site);
    expect(result.ok).toBe(true);
    expect(result.warnings.map((w) => w.code)).toContain("LOW_CONTRAST");
  });
});

describe("migrateSite", () => {
  it("akzeptiert Version 1", () => {
    expect(migrateSite(loadFixture("dj")).ok).toBe(true);
  });

  it("lehnt unbekannte Versionen verständlich ab", () => {
    const result = migrateSite({ ...loadFixture("dj"), schemaVersion: 99 });
    expect(result.ok).toBe(false);
    expect(codes(result)).toEqual(["UNSUPPORTED_SCHEMA_VERSION"]);
  });
});
