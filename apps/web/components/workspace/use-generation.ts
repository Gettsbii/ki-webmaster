"use client";

import {
  assembleDraft,
  type CompleteFn,
  type ConversionReport,
  createPlan,
  type DraftPage,
  draftToSiteModel,
  extractBusiness,
  generatePage,
  type SitePlan,
} from "@kiw/ai";
import { type SiteModel, validateSite } from "@kiw/website-schema";
import { useCallback, useRef, useState } from "react";
import { getSample, sampleComplete } from "@/lib/claude-sample";

export type TaskStatus = "pending" | "running" | "done" | "failed" | "skipped";
export interface Task {
  id: string;
  label: string;
  status: TaskStatus;
  detail?: string;
}

export type Phase = "input" | "planning" | "plan" | "building" | "done";

/**
 * Steuert die sichtbare, mehrstufige KI-Erstellung:
 * Text → Plan (Freigabe durch den Benutzer) → Aufgabenliste (Kontaktdaten, Seiten, Faktenabgleich, Gestaltung).
 */
export function useGeneration({
  sourceUrl,
  initialInstructions = "",
  onGenerated,
}: {
  sourceUrl: string;
  /** Wünsche aus dem Startfeld (Parameter `wunsch`). */
  initialInstructions?: string;
  onGenerated: (site: SiteModel, report: ConversionReport) => void;
}) {
  const [instructions, setInstructions] = useState(initialInstructions.slice(0, 1500));
  const [phase, setPhase] = useState<Phase>("input");
  const [error, setError] = useState<string | null>(null);
  const [chars, setChars] = useState(0);
  const [plan, setPlan] = useState<SitePlan | null>(null);
  const [included, setIncluded] = useState<boolean[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [partialSite, setPartialSite] = useState<SiteModel | null>(null);
  const complete = useRef<CompleteFn | null>(null);
  const sourceText = useRef("");

  const connect = useCallback(async (): Promise<CompleteFn | null> => {
    if (complete.current) return complete.current;
    const sample = await getSample();
    if (!sample) return null;
    complete.current = sampleComplete(sample, setChars);
    return complete.current;
  }, []);

  const startPlan = useCallback(
    async (text: string) => {
      setError(null);
      setPhase("planning");
      setChars(0);
      sourceText.current = text;
      const fn = await connect();
      if (!fn) {
        setError(
          "Claude ist hier nicht verfügbar. Die KI-Erstellung funktioniert derzeit in der Vorschau als Claude-Artefakt; die Anbindung für die eigenständige App folgt.",
        );
        setPhase("input");
        return;
      }
      const result = await createPlan({ sourceUrl, sourceText: text, instructions }, fn);
      if (!result.ok) {
        setError(result.error.message);
        setPhase("input");
        return;
      }
      setPlan(result.value);
      setIncluded(result.value.pages.map(() => true));
      setPhase("plan");
    },
    [connect, sourceUrl, instructions],
  );

  const togglePage = useCallback((index: number) => {
    if (index === 0) return; // Startseite ist Pflicht
    setIncluded((list) => list.map((v, i) => (i === index ? !v : v)));
  }, []);

  const build = useCallback(async () => {
    const fn = complete.current;
    if (!plan || !fn) return;
    const input = { sourceUrl, sourceText: sourceText.current, instructions };
    const chosen: SitePlan = { ...plan, pages: plan.pages.filter((_, i) => included[i]) };
    const list: Task[] = [
      { id: "business", label: "Kontaktdaten, Öffnungszeiten und Rechtliches übernehmen", status: "pending" },
      ...chosen.pages.map((p, i) => ({
        id: `page-${i}`,
        label: `Seite „${p.title}“ schreiben`,
        status: "pending" as const,
      })),
      { id: "check", label: "Angaben mit Ihrem Text abgleichen", status: "pending" },
      { id: "render", label: "Webseite gestalten", status: "pending" },
    ];
    setTasks(list);
    setPhase("building");
    setPartialSite(null);
    const update = (id: string, status: TaskStatus, detail?: string) =>
      setTasks((current) =>
        current.map((t) => (t.id === id ? { id: t.id, label: t.label, status, ...(detail ? { detail } : {}) } : t)),
      );

    update("business", "running");
    setChars(0);
    const business = await extractBusiness(input, fn);
    update("business", business.ok ? "done" : "failed", business.ok ? undefined : business.error.message);
    const businessValue = business.ok ? business.value : null;

    const pages: DraftPage[] = [];
    for (let i = 0; i < chosen.pages.length; i++) {
      update(`page-${i}`, "running");
      setChars(0);
      const page = await generatePage(input, chosen, i, fn);
      if (page.ok) {
        // Die erste Seite ist immer die Startseite.
        pages.push(i === 0 ? { ...page.value, slug: "" } : page.value);
        update(`page-${i}`, "done", `${page.value.sections.length} Abschnitte`);
        const preview = draftToSiteModel(assembleDraft(chosen, businessValue, pages), {
          url: sourceUrl,
          text: input.sourceText,
        });
        if (validateSite(preview.site).ok) setPartialSite(preview.site);
      } else {
        update(`page-${i}`, "failed", page.error.message);
      }
    }

    update("check", "running");
    if (pages.length === 0) {
      update("check", "failed");
      setError("Es konnte keine Seite erstellt werden. Bitte erneut versuchen.");
      setPhase("plan");
      return;
    }
    const { site, report } = draftToSiteModel(assembleDraft(chosen, businessValue, pages), {
      url: sourceUrl,
      text: input.sourceText,
    });
    update(
      "check",
      "done",
      `${report.verified} Angaben belegt${report.dropped.length ? `, ${report.dropped.length} nicht übernommen` : ""}`,
    );
    update("render", "running");
    const checked = validateSite(site);
    if (!checked.ok) {
      update("render", "failed", checked.errors.map((e) => e.message).join("; "));
      setError("Der Entwurf ist unvollständig. Bitte erneut versuchen.");
      return;
    }
    update("render", "done");
    setPartialSite(checked.value);
    setPhase("done");
    // Kurz stehen lassen, damit die abgehakte Liste sichtbar ist.
    setTimeout(() => onGenerated(checked.value, report), 1200);
  }, [plan, included, sourceUrl, instructions, onGenerated]);

  const reset = useCallback(() => {
    setPhase("input");
    setPlan(null);
    setTasks([]);
    setPartialSite(null);
    setError(null);
  }, []);

  return {
    instructions,
    setInstructions,
    connect,
    phase,
    error,
    chars,
    plan,
    included,
    togglePage,
    tasks,
    partialSite,
    startPlan,
    build,
    reset,
  };
}

export type Generation = ReturnType<typeof useGeneration>;
