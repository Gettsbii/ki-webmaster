import { type SiteModel, validateSite } from "@kiw/website-schema";
import { DraftSchema } from "./draft";
import { buildGenerationPrompt, buildRepairPrompt, MAX_SOURCE_CHARS } from "./prompt";
import { type ConversionReport, draftToSiteModel } from "./to-site";

/** Transportunabhängiger KI-Aufruf: erhält Nachrichten, liefert den Antworttext. */
export type CompleteFn = (messages: { role: "user" | "assistant"; content: string }[]) => Promise<string>;

export type AiErrorCode = "SOURCE_TOO_SHORT" | "AI_UNAVAILABLE" | "AI_INVALID_OUTPUT" | "MODEL_INVALID";
export interface AiError {
  code: AiErrorCode;
  message: string;
}
export type GenerateResult =
  | { ok: true; value: { site: SiteModel; report: ConversionReport; repairs: number } }
  | { ok: false; error: AiError };

/** Zieht das JSON-Objekt aus einer Antwort (auch wenn die KI doch einen Codeblock verwendet). */
export function extractJson(text: string): unknown {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end <= start) throw new Error("Kein JSON-Objekt in der Antwort");
  return JSON.parse(text.slice(start, end + 1));
}

/**
 * Erzeugt aus dem Text einer alten Webseite ein geprüftes `SiteModel`.
 * Ablauf: Anweisung → KI-Antwort → JSON + Zod-Prüfung (bis zu `maxRepairs` Korrekturrunden)
 * → deterministische Umwandlung mit Faktenabgleich → `validateSite`.
 */
export async function generateSiteModel(
  input: { sourceUrl: string; sourceText: string },
  complete: CompleteFn,
  opts: { maxRepairs?: number } = {},
): Promise<GenerateResult> {
  const text = input.sourceText.trim();
  if (text.length < 80) {
    return {
      ok: false,
      error: {
        code: "SOURCE_TOO_SHORT",
        message: "Bitte fügen Sie etwas mehr Text Ihrer alten Webseite ein (mindestens einige Sätze).",
      },
    };
  }
  const messages: { role: "user" | "assistant"; content: string }[] = [
    {
      role: "user",
      content: buildGenerationPrompt({ sourceUrl: input.sourceUrl, sourceText: text.slice(0, MAX_SOURCE_CHARS) }),
    },
  ];
  const maxRepairs = opts.maxRepairs ?? 1;
  for (let attempt = 0; attempt <= maxRepairs; attempt++) {
    let answer: string;
    try {
      answer = await complete(messages);
    } catch (e) {
      const message = e instanceof Error ? e.message : String(e);
      return {
        ok: false,
        error: { code: "AI_UNAVAILABLE", message: `Die KI ist gerade nicht erreichbar (${message}).` },
      };
    }
    let problems: string[];
    try {
      const parsed = DraftSchema.safeParse(extractJson(answer));
      if (parsed.success) {
        const { site, report } = draftToSiteModel(parsed.data, { url: input.sourceUrl, text });
        const checked = validateSite(site);
        if (!checked.ok) {
          return {
            ok: false,
            error: {
              code: "MODEL_INVALID",
              message: `Der Entwurf ist unvollständig: ${checked.errors.map((e) => e.message).join("; ")}`,
            },
          };
        }
        return { ok: true, value: { site: checked.value, report, repairs: attempt } };
      }
      problems = parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`);
    } catch (e) {
      problems = [e instanceof Error ? e.message : String(e)];
    }
    messages.push(
      { role: "assistant", content: answer },
      { role: "user", content: buildRepairPrompt(answer, problems) },
    );
  }
  return {
    ok: false,
    error: {
      code: "AI_INVALID_OUTPUT",
      message: "Die KI hat keinen verwertbaren Entwurf geliefert. Bitte versuchen Sie es erneut.",
    },
  };
}
