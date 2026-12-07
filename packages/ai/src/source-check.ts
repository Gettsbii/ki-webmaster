/**
 * Prüft, ob eine von der KI gelieferte Faktenangabe wörtlich im Quelltext der alten Webseite steht.
 * Nur so belegte Angaben werden übernommen (Architekturprinzip 4: keine erfundenen Fakten).
 */

const MONTHS = [
  ["januar", "jan"],
  ["februar", "feb"],
  ["märz", "maerz", "mär", "mrz"],
  ["april", "apr"],
  ["mai"],
  ["juni", "jun"],
  ["juli", "jul"],
  ["august", "aug"],
  ["september", "sept", "sep"],
  ["oktober", "okt"],
  ["november", "nov"],
  ["dezember", "dez"],
];

/** Vereinheitlicht Text: Kleinschreibung, Unicode-Normalform, einheitliche Striche und Anführungszeichen. */
export function normalize(text: string): string {
  return text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[‐-―−]/g, "-")
    .replace(/[‘’‚‛]/g, "'")
    .replace(/[“”„‟«»]/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

const compact = (text: string) => normalize(text).replace(/[\s.,;:!?'"()-]/g, "");
const digits = (text: string) => text.replace(/\D/g, "");

export class SourceText {
  private readonly norm: string;
  private readonly compactText: string;
  private readonly digitText: string;

  constructor(readonly raw: string) {
    this.norm = normalize(raw);
    this.compactText = compact(raw);
    this.digitText = digits(raw);
  }

  /** Text ist (bis auf Leerraum und Satzzeichen) enthalten. */
  hasText(value: string): boolean {
    const c = compact(value);
    return c.length > 0 && this.compactText.includes(c);
  }

  hasEmail(value: string): boolean {
    return this.norm.includes(normalize(value));
  }

  /** Telefonnummer: Ziffernfolge enthalten, auch bei +49 statt 0. */
  hasPhone(value: string): boolean {
    const d = digits(value);
    if (d.length < 5) return false;
    const variants = [d, d.replace(/^49/, "0"), d.replace(/^0049/, "0"), d.replace(/^0/, "49")];
    // Ziffern der Quelle ohne Trenner können Nummern zusammenziehen; dafür reicht die Teilfolge.
    return variants.some((v) => this.digitText.includes(v));
  }

  /** Uhrzeit HH:MM in üblicher Schreibweise (7:30, 07.30, 7 Uhr). */
  hasTime(value: string): boolean {
    const m = /^(\d{2}):(\d{2})$/.exec(value);
    if (!m) return false;
    const h = String(Number(m[1]));
    const min = m[2] ?? "00";
    const patterns = [`${h}:${min}`, `${h}.${min}`, `0${h}:${min}`.slice(-5), `0${h}.${min}`.slice(-5)];
    if (min === "00") patterns.push(`${h} uhr`, `${h}uhr`);
    return patterns.some((p) => new RegExp(`(^|[^\\d])${p.replace(".", "\\.")}`).test(this.norm));
  }

  /** ISO-Datum JJJJ-MM-TT in deutscher Schreibweise (12.3., 12.03.2027, 12. März). */
  hasDate(value: string): boolean {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    if (!m) return false;
    if (this.norm.includes(value)) return true;
    const day = Number(m[3]);
    const month = Number(m[2]);
    const dd = `0?${day}`;
    const numeric = new RegExp(`(^|[^\\d])${dd}\\.\\s?0?${month}\\.`);
    if (numeric.test(this.norm)) return true;
    const names = MONTHS[month - 1] ?? [];
    return names.some((name) => new RegExp(`(^|[^\\d])${dd}\\.?\\s${name}`).test(this.norm));
  }

  /** Adresse/Link ohne Protokoll und abschließenden Schrägstrich. */
  hasUrl(value: string): boolean {
    const v = normalize(value)
      .replace(/^https?:\/\//, "")
      .replace(/^www\./, "")
      .replace(/\/$/, "");
    return v.length > 3 && this.norm.includes(v);
  }
}
