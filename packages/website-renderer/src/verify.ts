import type { StaticFile } from "./render";

export interface CheckIssue {
  code: "EXTERNAL_RESOURCE" | "BROKEN_LINK" | "SCRIPT_FOUND" | "MISSING_INDEX" | "MISSING_TITLE";
  file: string;
  message: string;
}
export interface ExportCheckReport {
  ok: boolean;
  errors: CheckIssue[];
  warnings: CheckIssue[];
}

const text = (f: StaticFile) => (typeof f.body === "string" ? f.body : new TextDecoder().decode(f.body));

/**
 * Prüft eine gerenderte Seite vor dem Export: Startseite vorhanden, jede Seite mit Titel,
 * keine Skripte, keine Ressourcen von Fremdservern, alle internen Links auflösbar.
 */
export function verifyStaticSite(files: StaticFile[]): ExportCheckReport {
  const errors: CheckIssue[] = [];
  const warnings: CheckIssue[] = [];
  const paths = new Set(files.map((f) => f.path));
  if (!paths.has("index.html")) errors.push({ code: "MISSING_INDEX", file: "index.html", message: "Startseite fehlt" });
  for (const file of files) {
    if (!file.path.endsWith(".html")) continue;
    const html = text(file);
    if (!/<title>[^<]+<\/title>/.test(html))
      errors.push({ code: "MISSING_TITLE", file: file.path, message: "Seitentitel fehlt" });
    if (/<script\b/i.test(html))
      errors.push({ code: "SCRIPT_FOUND", file: file.path, message: "Seite enthält ein Skript" });
    for (const m of html.matchAll(/<(?:link|img|script|iframe|source)\b[^>]*\b(?:src|href)="(https?:)?\/\/[^"]*"/gi)) {
      errors.push({ code: "EXTERNAL_RESOURCE", file: file.path, message: `Externe Ressource: ${m[0].slice(0, 120)}` });
    }
    for (const m of html.matchAll(/\bhref="([^"#:]+\.(?:html|css))"/g)) {
      const target = m[1] ?? "";
      if (!paths.has(target))
        errors.push({ code: "BROKEN_LINK", file: file.path, message: `Link auf fehlende Datei ${target}` });
    }
  }
  return { ok: errors.length === 0, errors, warnings };
}
