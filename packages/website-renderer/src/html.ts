/** Escapt Text für HTML-Inhalt und Attributwerte. */
export function esc(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/** Mehrzeiliger Text: Absätze an Leerzeilen, Zeilenumbrüche als <br>. */
export function paragraphs(text: string, className?: string): string {
  const cls = className ? ` class="${className}"` : "";
  return text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p${cls}>${esc(p).replaceAll("\n", "<br>")}</p>`)
    .join("");
}

const WEEKDAYS = ["So.", "Mo.", "Di.", "Mi.", "Do.", "Fr.", "Sa."];
const MONTHS = ["Jan.", "Feb.", "März", "Apr.", "Mai", "Juni", "Juli", "Aug.", "Sept.", "Okt.", "Nov.", "Dez."];

/** Deterministische deutsche Datumsdarstellung für ISO-Datum JJJJ-MM-TT. */
export function formatDate(iso: string): { weekday: string; day: string; month: string; year: string; long: string } {
  const [y = 0, m = 1, d = 1] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  const weekday = WEEKDAYS[date.getUTCDay()] ?? "";
  const month = MONTHS[m - 1] ?? "";
  return { weekday, day: String(d), month, year: String(y), long: `${weekday} ${d}. ${month} ${y}` };
}

export const WEEKDAY_LABELS: Record<string, string> = {
  mon: "Montag",
  tue: "Dienstag",
  wed: "Mittwoch",
  thu: "Donnerstag",
  fri: "Freitag",
  sat: "Samstag",
  sun: "Sonntag",
};
