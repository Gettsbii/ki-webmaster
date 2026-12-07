import { describe, expect, it } from "vitest";
import type { Draft } from "./draft";
import { type CompleteFn, draftToSiteModel, generateSiteModel, SourceText } from "./index";

const SOURCE = `Schreinerei Holzwurm (fiktiv) – Ihr Partner für Möbel nach Maß seit 1985.
Wir fertigen Küchen, Treppen und Einbauschränke aus heimischem Holz.
Kontakt: Tel. 0000 / 123 456, E-Mail: info@holzwurm.example
Adresse: Am Sägewerk 3, 00000 Musterdorf
Öffnungszeiten: Mo–Fr 7:30 bis 16:30 Uhr
Tag der offenen Werkstatt am 12.09. ab 10 Uhr in der Werkstatt.
Küchenplanung ab 490 € (Testwert)`;

function draft(overrides: Partial<Draft["business"]> = {}): Draft {
  return {
    siteName: "Schreinerei Holzwurm (fiktiv)",
    description: "Möbel nach Maß",
    industry: "craft",
    theme: {
      primary: "#7c4a1e",
      secondary: "#3f2a14",
      accent: "#d9a066",
      background: "#fffdf9",
      surface: "#f6efe6",
      text: "#2a1d10",
      headingFont: "lora",
      bodyFont: "inter",
      radius: "md",
      layoutVariant: "modern",
    },
    business: {
      name: "Schreinerei Holzwurm (fiktiv)",
      email: "info@holzwurm.example",
      phone: "0000 123456",
      street: "Am Sägewerk 3",
      postalCode: "00000",
      city: "Musterdorf",
      openingHours: [{ day: "mon", opens: "07:30", closes: "16:30" }],
      imprint: null,
      privacyPolicy: null,
      ...overrides,
    },
    pages: [
      {
        slug: "",
        title: "Start",
        navLabel: "Start",
        sections: [
          { type: "hero", heading: "Möbel nach Maß", subheading: "Seit 1985", ctaLabel: "Kontakt", ctaPage: "kontakt" },
          {
            type: "services",
            heading: "Leistungen",
            items: [
              { title: "Küchenplanung", price: "ab 490 € (Testwert)" },
              { title: "Treppen", price: "ab 2.000 €" },
            ],
          },
          {
            type: "events",
            heading: "Termine",
            items: [{ title: "Tag der offenen Werkstatt", date: "2027-09-12", time: "10:00", location: "Werkstatt" }],
          },
        ],
      },
      {
        slug: "Kontakt",
        title: "Kontakt",
        navLabel: "Kontakt",
        sections: [
          { type: "contact", heading: "Kontakt" },
          { type: "openingHours", heading: "Öffnungszeiten" },
        ],
      },
    ],
  };
}

describe("SourceText", () => {
  const src = new SourceText(SOURCE);
  it("findet Telefonnummern unabhängig von Trennzeichen und +49", () => {
    expect(src.hasPhone("0000 123456")).toBe(true);
    expect(src.hasPhone("+49 000 123456")).toBe(true);
    expect(src.hasPhone("0000 999999")).toBe(false);
  });
  it("findet deutsche Datums- und Uhrzeitangaben", () => {
    expect(src.hasDate("2027-09-12")).toBe(true);
    expect(src.hasDate("2027-09-13")).toBe(false);
    expect(src.hasTime("07:30")).toBe(true);
    expect(src.hasTime("10:00")).toBe(true);
    expect(src.hasTime("18:00")).toBe(false);
  });
  it("vergleicht Texte ohne Leerraum- und Satzzeichenunterschiede", () => {
    expect(src.hasText("Am Sägewerk 3")).toBe(true);
    expect(src.hasText("am  sägewerk 3")).toBe(true);
    expect(src.hasText("Am Hafen 1")).toBe(false);
  });
});

describe("draftToSiteModel", () => {
  it("übernimmt belegte Fakten mit Herkunft und verwirft erfundene", () => {
    const { site, report } = draftToSiteModel(draft(), { url: "https://holzwurm.example/", text: SOURCE });
    expect(site.business.phone.value).toBe("0000 123456");
    expect(site.business.phone.provenance).toEqual({ source: "imported", sourceUrl: "https://holzwurm.example/" });
    const services = site.pages[0]?.sections.find((s) => s.type === "services");
    if (services?.type !== "services") throw new Error("services fehlt");
    expect(services.items[0]?.price?.value).toBe("ab 490 € (Testwert)");
    expect(services.items[1]?.price?.value).toBeNull(); // „ab 2.000 €“ steht nicht im Text
    expect(report.dropped.map((d) => d.value)).toContain("ab 2.000 €");
  });

  it("verwirft nicht belegte Kontaktdaten", () => {
    const { site } = draftToSiteModel(draft({ email: "chef@erfunden.example", phone: "0171 5555555" }), {
      url: "https://holzwurm.example/",
      text: SOURCE,
    });
    expect(site.business.email.value).toBeNull();
    expect(site.business.phone.value).toBeNull();
  });

  it("markiert Termine zur Prüfung und löst Seitenverweise auf", () => {
    const { site } = draftToSiteModel(draft(), { url: "https://holzwurm.example/", text: SOURCE });
    const events = site.pages[0]?.sections.find((s) => s.type === "events");
    if (events?.type !== "events") throw new Error("events fehlt");
    expect(events.items[0]?.date).toMatchObject({ value: "2027-09-12", needsReview: true });
    const hero = site.pages[0]?.sections[0];
    if (hero?.type !== "hero") throw new Error("hero fehlt");
    expect(hero.cta?.target).toEqual({ kind: "page", pageId: "kontakt" });
    expect(site.pages.map((p) => p.slug)).toEqual(["", "kontakt"]);
  });

  it("korrigiert unlesbare Farben", () => {
    const d = draft();
    d.theme.text = "#fffdf8";
    const { site } = draftToSiteModel(d, { url: "https://holzwurm.example/", text: SOURCE });
    expect(site.theme.colors.text).toBe("#000000");
  });
});

describe("generateSiteModel", () => {
  const input = { sourceUrl: "https://holzwurm.example/", sourceText: SOURCE };

  it("erzeugt ein gültiges Modell aus einer KI-Antwort im Codeblock", async () => {
    const complete: CompleteFn = async () => `Hier ist der Entwurf:\n\`\`\`json\n${JSON.stringify(draft())}\n\`\`\``;
    const result = await generateSiteModel(input, complete);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value.site.pages).toHaveLength(2);
  });

  it("korrigiert eine ungültige erste Antwort", async () => {
    const answers = ['{"siteName": 1}', JSON.stringify(draft())];
    const seen: number[] = [];
    const complete: CompleteFn = async (messages) => {
      seen.push(messages.length);
      return answers.shift() ?? "";
    };
    const result = await generateSiteModel(input, complete);
    expect(result.ok && result.value.repairs).toBe(1);
    expect(seen).toEqual([1, 3]);
  });

  it("meldet zu kurzen Text und KI-Fehler verständlich", async () => {
    const short = await generateSiteModel({ ...input, sourceText: "zu kurz" }, async () => "");
    expect(short.ok || short.error.code).toBe("SOURCE_TOO_SHORT");
    const failing = await generateSiteModel(input, async () => {
      throw new Error("rate_limited");
    });
    expect(failing.ok || failing.error.code).toBe("AI_UNAVAILABLE");
  });
});
