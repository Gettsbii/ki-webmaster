import {
  createPlan,
  extractBusiness,
  generatePage,
  MAX_SOURCE_CHARS,
  PlanSchema,
  proposeChanges,
  type StepResult,
} from "@kiw/ai";
import { SiteModelSchema } from "@kiw/website-schema";
import { z } from "zod";
import { anthropicComplete } from "@/lib/server/anthropic";
import { guard, readJson } from "@/lib/server/guard";

export const runtime = "nodejs";
export const maxDuration = 300;

const Source = z.object({
  sourceUrl: z.url().max(2000),
  sourceText: z.string().max(MAX_SOURCE_CHARS),
  instructions: z.string().max(1500).optional(),
});

/** Feste Aufgaben statt freier Prompts: Der Server baut die Prompts selbst (kein offener Claude-Zugang). */
const TaskSchema = z.discriminatedUnion("task", [
  z.object({ task: z.literal("plan"), input: Source }),
  z.object({ task: z.literal("business"), input: Source }),
  z.object({ task: z.literal("page"), input: Source, plan: PlanSchema, pageIndex: z.number().int().min(0).max(5) }),
  z.object({ task: z.literal("changes"), site: SiteModelSchema, instruction: z.string().max(1000) }),
]);

export async function POST(request: Request) {
  const checked = guard(request, { limit: 20, maxBytes: 400_000 });
  if (!checked.ok) return checked.response;
  let body: z.infer<typeof TaskSchema>;
  try {
    body = TaskSchema.parse(await readJson(request, 400_000));
  } catch {
    return Response.json({ ok: false, error: { code: "BAD_REQUEST", message: "Ungültige Anfrage." } }, { status: 400 });
  }
  const complete = anthropicComplete();
  let result: StepResult<unknown>;
  switch (body.task) {
    case "plan":
      result = await createPlan(body.input, complete);
      break;
    case "business":
      result = await extractBusiness(body.input, complete);
      break;
    case "page":
      if (body.pageIndex >= body.plan.pages.length) {
        return Response.json(
          { ok: false, error: { code: "BAD_REQUEST", message: "Seite fehlt im Plan." } },
          { status: 400 },
        );
      }
      result = await generatePage(body.input, body.plan, body.pageIndex, complete);
      break;
    case "changes":
      result = await proposeChanges({ site: body.site, instruction: body.instruction }, complete);
      break;
  }
  // Fachliche Fehler (z. B. ungültige KI-Antwort) kommen als { ok: false } mit Status 200 zurück.
  return Response.json(result);
}
