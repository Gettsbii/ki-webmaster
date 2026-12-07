import { describe, expect, it } from "vitest";
import { applyChanges, type ChangeOperation } from "./changes";
import { loadFixture } from "./fixtures.test-helper";
import type { SiteModel } from "./site";

const user = { actor: "user" } as const;
const ai = { actor: "ai" } as const;

function ok(result: ReturnType<typeof applyChanges>): SiteModel {
  if (!result.ok) throw new Error(JSON.stringify(result.errors, null, 2));
  return result.value;
}
function errorCodes(result: ReturnType<typeof applyChanges>): string[] {
  return result.ok ? [] : result.errors.map((e) => e.code);
}

describe("applyChanges – Design", () => {
  it("ändert Farben, Schriften, Variante und Radius", () => {
    const ops: ChangeOperation[] = [
      { op: "theme.setColors", colors: { primary: "#123456" } },
      { op: "theme.setFonts", fonts: { heading: "lora" } },
      { op: "theme.setLayoutVariant", variant: "bold" },
      { op: "theme.setRadius", radius: "none" },
    ];
    const site = ok(applyChanges(loadFixture("verein"), ops, ai));
    expect(site.theme.colors.primary).toBe("#123456");
    expect(site.theme.colors.text).toBe("#1a1a1a");
    expect(site.theme.fonts).toEqual({ heading: "lora", body: "source-sans-3" });
    expect(site.theme.layoutVariant).toBe("bold");
    expect(site.theme.radius).toBe("none");
  });

  it("lehnt ungültige Farben und nicht kuratierte Schriften ab", () => {
    const base = loadFixture("verein");
    expect(errorCodes(applyChanges(base, [{ op: "theme.setColors", colors: { primary: "red" } }], user))).toEqual([
      "INVALID_OPERATION",
    ]);
    expect(errorCodes(applyChanges(base, [{ op: "theme.setFonts", fonts: { body: "comic-sans" } }], user))).toEqual([
      "INVALID_OPERATION",
    ]);
  });
});

describe("applyChanges – Texte", () => {
  it("ändert Textfelder von Seite, Abschnitt, Eintrag und Menü", () => {
    const site = ok(
      applyChanges(
        loadFixture("verein"),
        [
          { op: "text.set", target: { kind: "site", field: "siteName" }, value: "Neuer Name" },
          { op: "text.set", target: { kind: "page", pageId: "home", field: "seo.title" }, value: "Start" },
          {
            op: "text.set",
            target: { kind: "section", pageId: "home", sectionId: "hero", field: "heading" },
            value: "Hallo",
          },
          {
            op: "text.set",
            target: { kind: "section", pageId: "home", sectionId: "hero", field: "cta.label" },
            value: "Los",
          },
          {
            op: "text.set",
            target: { kind: "item", pageId: "home", sectionId: "termine", itemId: "sommerfest", field: "description" },
            value: "Neu",
          },
          { op: "text.set", target: { kind: "navigation", pageId: "kontakt" }, value: "Schreiben Sie uns" },
        ],
        ai,
      ),
    );
    const hero = site.pages[0]?.sections[0];
    expect(site.meta.siteName).toBe("Neuer Name");
    expect(site.pages[0]?.seo.title).toBe("Start");
    expect(hero?.type === "hero" && hero.heading).toBe("Hallo");
    expect(hero?.type === "hero" && hero.cta?.label).toBe("Los");
    expect(site.navigation.items.at(-1)?.label).toBe("Schreiben Sie uns");
  });

  it("entfernt optionale Textfelder mit null, aber keine Pflichtfelder", () => {
    const base = loadFixture("verein");
    const removed = ok(
      applyChanges(
        base,
        [
          {
            op: "text.set",
            target: { kind: "section", pageId: "home", sectionId: "hero", field: "subheading" },
            value: null,
          },
        ],
        user,
      ),
    );
    expect(removed.pages[0]?.sections[0]).not.toHaveProperty("subheading");
    const required = applyChanges(
      base,
      [
        {
          op: "text.set",
          target: { kind: "section", pageId: "home", sectionId: "hero", field: "heading" },
          value: null,
        },
      ],
      user,
    );
    expect(errorCodes(required)).toContain("SCHEMA_INVALID");
  });

  it("erlaubt über text.set keine Faktenfelder", () => {
    const result = applyChanges(
      loadFixture("verein"),
      [
        {
          op: "text.set",
          target: { kind: "item", pageId: "home", sectionId: "termine", itemId: "sommerfest", field: "date" },
          value: "2030-01-01",
        },
      ],
      user,
    );
    expect(errorCodes(result)).toEqual(["NOT_A_TEXT_FIELD"]);
  });

  it("Texte werden unverändert gespeichert (Escaping ist Aufgabe des Renderers)", () => {
    const site = ok(
      applyChanges(
        loadFixture("verein"),
        [
          {
            op: "text.set",
            target: { kind: "section", pageId: "home", sectionId: "hero", field: "heading" },
            value: "<b>Fett</b>",
          },
        ],
        user,
      ),
    );
    const hero = site.pages[0]?.sections[0];
    expect(hero?.type === "hero" && hero.heading).toBe("<b>Fett</b>");
  });
});

describe("applyChanges – Faktenregel", () => {
  it("Benutzer darf Fakten setzen; Herkunft wird „user“", () => {
    const site = ok(
      applyChanges(
        loadFixture("verein"),
        [{ op: "fact.set", target: { kind: "business", field: "phone" }, value: "0000 111111" }],
        user,
      ),
    );
    expect(site.business.phone).toEqual({ value: "0000 111111", provenance: { source: "user" }, needsReview: false });
  });

  it("Benutzer kann eine unsichere Angabe bestätigen (needsReview entfällt)", () => {
    const site = ok(
      applyChanges(
        loadFixture("verein"),
        [
          {
            op: "fact.set",
            target: { kind: "item", pageId: "home", sectionId: "termine", itemId: "jhv", field: "date" },
            value: "2027-03-12",
          },
        ],
        user,
      ),
    );
    const events = site.pages[0]?.sections.find((s) => s.type === "events");
    expect(events?.type === "events" && events.items[1]?.date.needsReview).toBe(false);
  });

  it("null markiert eine Angabe als fehlend", () => {
    const site = ok(
      applyChanges(
        loadFixture("handwerk"),
        [{ op: "fact.set", target: { kind: "business", field: "imprint" }, value: null }],
        user,
      ),
    );
    expect(site.business.legal.imprint.provenance.source).toBe("missing");
  });

  it("Faktenwerte werden validiert", () => {
    const result = applyChanges(
      loadFixture("verein"),
      [{ op: "fact.set", target: { kind: "business", field: "email" }, value: "keine-mail" }],
      user,
    );
    expect(errorCodes(result)).toContain("SCHEMA_INVALID");
  });

  it("KI darf keine Fakten setzen", () => {
    const result = applyChanges(
      loadFixture("verein"),
      [{ op: "fact.set", target: { kind: "business", field: "phone" }, value: "0000 111111" }],
      ai,
    );
    expect(errorCodes(result)).toEqual(["AI_FACT_FORBIDDEN"]);
  });

  it("KI darf Einträge nur mit fehlenden Fakten hinzufügen", () => {
    const missing = { value: null, provenance: { source: "missing" }, needsReview: false };
    const invented = { value: "2027-12-24", provenance: { source: "user" }, needsReview: false };
    const add = (date: unknown) =>
      applyChanges(
        loadFixture("verein"),
        [
          {
            op: "item.add",
            pageId: "home",
            sectionId: "termine",
            index: 0,
            item: { id: "neu", title: missing, date, location: missing },
          },
        ],
        ai,
      );
    expect(add(missing).ok).toBe(true);
    expect(errorCodes(add(invented))).toEqual(["AI_FACT_FORBIDDEN"]);
  });

  it("KI darf keine Abschnitte mit erfundenen Fakten hinzufügen", () => {
    const section = {
      id: "team-neu",
      type: "team",
      variant: "grid",
      heading: "Team",
      items: [
        {
          id: "p1",
          name: { value: "Erfunden", provenance: { source: "user" }, needsReview: false },
          role: { value: null, provenance: { source: "missing" }, needsReview: false },
        },
      ],
    };
    const result = applyChanges(loadFixture("verein"), [{ op: "section.add", pageId: "home", index: 1, section }], ai);
    expect(errorCodes(result)).toEqual(["AI_FACT_FORBIDDEN"]);
  });
});

describe("applyChanges – Abschnitte, Einträge, Seiten, Bilder", () => {
  it("fügt Abschnitte hinzu, verschiebt, ändert Variante und entfernt sie", () => {
    const site = ok(
      applyChanges(
        loadFixture("handwerk"),
        [
          {
            op: "section.add",
            pageId: "home",
            index: 1,
            section: { id: "intro", type: "text", variant: "plain", body: "Hallo" },
          },
          { op: "section.move", pageId: "home", sectionId: "intro", toIndex: 3 },
          { op: "section.setVariant", pageId: "home", sectionId: "zeiten", variant: "compact" },
          { op: "section.remove", pageId: "home", sectionId: "referenzen" },
        ],
        user,
      ),
    );
    expect(site.pages[0]?.sections.map((s) => `${s.id}:${s.variant}`)).toEqual([
      "hero:centered",
      "zeiten:compact",
      "intro:plain",
    ]);
  });

  it("lehnt ungültige Varianten ab", () => {
    const result = applyChanges(
      loadFixture("handwerk"),
      [{ op: "section.setVariant", pageId: "home", sectionId: "zeiten", variant: "karussell" }],
      user,
    );
    expect(errorCodes(result)).toContain("SCHEMA_INVALID");
  });

  it("verschiebt und entfernt Einträge", () => {
    const site = ok(
      applyChanges(
        loadFixture("handwerk"),
        [
          { op: "item.move", pageId: "leistungen", sectionId: "leistungen", itemId: "reparatur", toIndex: 0 },
          { op: "item.remove", pageId: "leistungen", sectionId: "leistungen", itemId: "innenausbau" },
        ],
        user,
      ),
    );
    const services = site.pages[1]?.sections[0];
    expect(services?.type === "services" && services.items.map((i) => i.id)).toEqual(["reparatur", "moebel"]);
  });

  it("tauscht Bilder nur gegen vorhandene Assets", () => {
    const base = loadFixture("dj");
    const swapped = ok(
      applyChanges(
        base,
        [{ op: "asset.replace", target: { kind: "section", pageId: "home", sectionId: "hero" }, assetId: "publikum" }],
        ai,
      ),
    );
    const hero = swapped.pages[0]?.sections[0];
    expect(hero?.type === "hero" && hero.imageAssetId).toBe("publikum");
    const unknown = applyChanges(
      base,
      [
        {
          op: "asset.replace",
          target: { kind: "item", pageId: "home", sectionId: "galerie", itemId: "bild-1" },
          assetId: "fehlt",
        },
      ],
      user,
    );
    expect(errorCodes(unknown)).toContain("UNKNOWN_ASSET");
  });

  it("fügt Seiten mit Menüeintrag hinzu und entfernt sie samt Menüeintrag", () => {
    const page = { id: "news", slug: "neuigkeiten", title: "Neuigkeiten", seo: { title: "Neuigkeiten" }, sections: [] };
    const added = ok(applyChanges(loadFixture("verein"), [{ op: "page.add", page, navigationLabel: "News" }], user));
    expect(added.navigation.items.at(-1)).toEqual({ label: "News", pageId: "news" });
    const removed = ok(applyChanges(added, [{ op: "page.remove", pageId: "news" }], user));
    expect(removed.navigation.items.map((n) => n.pageId)).not.toContain("news");
  });

  it("verhindert das Entfernen der Startseite und verwaiste Verweise", () => {
    const base = loadFixture("verein");
    expect(errorCodes(applyChanges(base, [{ op: "page.remove", pageId: "home" }], user))).toEqual([
      "HOME_PAGE_REQUIRED",
    ]);
    // Kontakt wird vom Hero-Button und vom CTA verlinkt
    expect(errorCodes(applyChanges(base, [{ op: "page.remove", pageId: "kontakt" }], user))).toContain("UNKNOWN_PAGE");
  });
});

describe("applyChanges – Atomarität", () => {
  it("ändert bei einem Fehler nichts und lässt die Eingabe unverändert", () => {
    const base = loadFixture("verein");
    const snapshot = structuredClone(base);
    const result = applyChanges(
      base,
      [
        { op: "theme.setColors", colors: { primary: "#000000" } },
        { op: "section.remove", pageId: "home", sectionId: "gibt-es-nicht" },
      ],
      user,
    );
    expect(result.ok).toBe(false);
    expect(errorCodes(result)).toEqual(["UNKNOWN_SECTION"]);
    expect(base).toEqual(snapshot);
  });

  it("verändert die Eingabe auch bei Erfolg nicht", () => {
    const base = loadFixture("verein");
    const snapshot = structuredClone(base);
    ok(applyChanges(base, [{ op: "theme.setColors", colors: { primary: "#000000" } }], user));
    expect(base).toEqual(snapshot);
  });

  it("meldet ungültige Operationen mit ihrem Index", () => {
    const result = applyChanges(
      loadFixture("verein"),
      [{ op: "theme.setRadius", radius: "md" }, { op: "code.generate" }],
      ai,
    );
    expect(result.ok).toBe(false);
    expect(!result.ok && result.errors[0]).toMatchObject({ code: "INVALID_OPERATION", opIndex: 1 });
  });
});
