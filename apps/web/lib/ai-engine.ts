import {
  type ChangeProposal,
  createPlan,
  type DraftBusiness,
  type DraftPage,
  extractBusiness,
  generatePage,
  proposeChanges,
  type SitePlan,
  type SourceInput,
  type StepResult,
} from "@kiw/ai";
import type { SiteModel } from "@kiw/website-schema";
import { getSample, sampleComplete } from "./claude-sample";

/**
 * Einheitlicher Zugang zu Claude für die Oberfläche (ADR-021):
 * - „artifact“: Vorschau als Claude-Artefakt, Claude über `window.claude` (Prompts im Browser).
 * - „server“: eigene App (lokal oder gehostet), Claude und Seitenabruf über die Route Handler `/api/ai` und `/api/import`.
 */
export interface ImportedSite {
  startUrl: string;
  pages: { url: string; title: string; chars: number }[];
  combinedText: string;
  skipped: { url: string; reason: string }[];
}

export interface AiEngine {
  kind: "artifact" | "server";
  createPlan(input: SourceInput): Promise<StepResult<SitePlan>>;
  extractBusiness(input: SourceInput): Promise<StepResult<DraftBusiness>>;
  generatePage(input: SourceInput, plan: SitePlan, pageIndex: number): Promise<StepResult<DraftPage>>;
  proposeChanges(input: { site: SiteModel; instruction: string }): Promise<StepResult<ChangeProposal>>;
  /** Nur mit Server verfügbar. */
  importSite?: (url: string) => Promise<StepResult<ImportedSite>>;
}

/** Läuft die Seite als Claude-Artefakt? (dort gibt es keinen eigenen Server) */
export function isArtifactRuntime(): boolean {
  return typeof window !== "undefined" && "claude" in window;
}

const ACCESS_KEY = "kiw-access-code";
export function getAccessCode(): string {
  if (typeof window === "undefined") return "";
  return window.sessionStorage.getItem(ACCESS_KEY) ?? "";
}
export function setAccessCode(code: string): void {
  window.sessionStorage.setItem(ACCESS_KEY, code.trim());
}

/** Antwort des Servers prüfen; Netz- und Serverfehler werden zu verständlichen Meldungen. */
async function post<T>(path: string, body: unknown): Promise<StepResult<T>> {
  let response: Response;
  try {
    response = await fetch(path, {
      method: "POST",
      headers: { "content-type": "application/json", "x-kiw-access": getAccessCode() },
      body: JSON.stringify(body),
    });
  } catch {
    return {
      ok: false,
      error: { code: "AI_UNAVAILABLE", message: "Der Server ist nicht erreichbar. Läuft die App noch (pnpm dev)?" },
    };
  }
  let data: unknown;
  try {
    data = await response.json();
  } catch {
    return {
      ok: false,
      error: { code: "AI_UNAVAILABLE", message: `Unerwartete Antwort vom Server (Status ${response.status}).` },
    };
  }
  if (typeof data === "object" && data !== null && "ok" in data) {
    const result = data as { ok: boolean; value?: T; error?: { code?: string; message?: string } };
    if (result.ok) return { ok: true, value: result.value as T };
    const message = result.error?.message ?? "Unbekannter Fehler.";
    const code = result.error?.code;
    return {
      ok: false,
      error: {
        code: code === "SOURCE_TOO_SHORT" || code === "AI_INVALID_OUTPUT" ? code : "AI_UNAVAILABLE",
        message: code === "ACCESS_DENIED" ? `${message} Bitte oben den Zugangscode prüfen.` : message,
      },
    };
  }
  return { ok: false, error: { code: "AI_UNAVAILABLE", message: "Unerwartete Antwort vom Server." } };
}

const serverEngine: AiEngine = {
  kind: "server",
  createPlan: (input) => post("/api/ai", { task: "plan", input }),
  extractBusiness: (input) => post("/api/ai", { task: "business", input }),
  generatePage: (input, plan, pageIndex) => post("/api/ai", { task: "page", input, plan, pageIndex }),
  proposeChanges: ({ site, instruction }) => post("/api/ai", { task: "changes", site, instruction }),
  importSite: (url) => post("/api/import", { url }),
};

/** Liefert die passende Anbindung oder null, wenn Claude im Artefakt nicht freigegeben ist. */
export async function connectEngine(onChars?: (chars: number) => void): Promise<AiEngine | null> {
  if (!isArtifactRuntime()) return serverEngine;
  const sample = await getSample();
  if (!sample) return null;
  const complete = sampleComplete(sample, onChars);
  return {
    kind: "artifact",
    createPlan: (input) => createPlan(input, complete),
    extractBusiness: (input) => extractBusiness(input, complete),
    generatePage: (input, plan, i) => generatePage(input, plan, i, complete),
    proposeChanges: (input) => proposeChanges(input, complete),
  };
}
