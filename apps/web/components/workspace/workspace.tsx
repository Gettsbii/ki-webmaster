"use client";

import type { ConversionReport } from "@kiw/ai";
import {
  applyChanges,
  type ChangeOperation,
  type SiteModel,
  type ValidationIssue,
  validateSite,
} from "@kiw/website-schema";
import { type FixtureName, loadFixture } from "@kiw/website-schema/fixtures";
import { Check } from "lucide-react";
import { useCallback, useMemo, useRef, useState } from "react";
import { type Device, DeviceFrame, DeviceSwitcher } from "@/components/preview/device-frame";
import { SiteFrame } from "@/components/preview/site-frame";
import { cn } from "@/lib/utils";
import { DemoBadge } from "./demo-badge";
import { DraftPanel } from "./draft-panel";
import { EditPanel } from "./edit-panel";
import { ExportPanel } from "./export-panel";
import { ImportPanel } from "./import-panel";
import { PlanView } from "./plan-view";
import { useGeneration } from "./use-generation";

type Step = "import" | "draft" | "edit" | "export";
const STEPS: { id: Step; label: string }[] = [
  { id: "import", label: "Import" },
  { id: "draft", label: "Entwurf" },
  { id: "edit", label: "Bearbeiten" },
  { id: "export", label: "Export" },
];

function warningsOf(site: SiteModel): ValidationIssue[] {
  return validateSite(site).warnings;
}

export function Workspace({
  sourceUrl,
  hostname,
  initialFixture,
}: {
  sourceUrl: string;
  hostname: string;
  /** Beispiel direkt öffnen (überspringt den simulierten Import). */
  initialFixture?: FixtureName | undefined;
}) {
  const [step, setStep] = useState<Step>(initialFixture ? "draft" : "import");
  const [reached, setReached] = useState<Step>(initialFixture ? "draft" : "import");
  const [fixture, setFixture] = useState<FixtureName>(initialFixture ?? "verein");
  const [site, setSite] = useState<SiteModel>(() => loadFixture(initialFixture ?? "verein"));
  /** Herkunft des aktuellen Entwurfs: KI aus eingefügtem Text oder fiktive Beispielseite. */
  const [origin, setOrigin] = useState<"ai" | "example" | null>(initialFixture ? "example" : null);
  const [report, setReport] = useState<ConversionReport | null>(null);
  const [history, setHistory] = useState<SiteModel[]>([]);
  const lastKey = useRef<string | undefined>(undefined);
  const [device, setDevice] = useState<Device>("desktop");
  const [pageId, setPageId] = useState<string | undefined>(undefined);

  const warnings = useMemo(() => warningsOf(site), [site]);
  const reachedIndex = STEPS.findIndex((s) => s.id === reached);

  const go = (next: Step) => {
    setStep(next);
    if (STEPS.findIndex((s) => s.id === next) > reachedIndex) setReached(next);
  };

  const chooseFixture = (name: FixtureName) => {
    setOrigin("example");
    setFixture(name);
    setSite(loadFixture(name));
    setHistory([]);
    setPageId(undefined);
    lastKey.current = undefined;
  };

  /** Wendet Operationen über applyChanges an; gleiche coalesceKey-Folgen (z. B. Farbregler) ergeben einen Rückgängig-Schritt. */
  const apply = useCallback(
    (ops: ChangeOperation[], coalesceKey?: string): string | null => {
      const result = applyChanges(site, ops, { actor: "user" });
      if (!result.ok) return result.errors.map((e) => e.message).join(" ");
      if (coalesceKey === undefined || coalesceKey !== lastKey.current) setHistory((h) => [...h, site]);
      lastKey.current = coalesceKey;
      setSite(result.value);
      return null;
    },
    [site],
  );

  const acceptGenerated = (generated: SiteModel, conversion: ConversionReport) => {
    setSite(generated);
    setOrigin("ai");
    setReport(conversion);
    setHistory([]);
    setPageId(undefined);
    lastKey.current = undefined;
    go("draft");
  };

  const gen = useGeneration({ sourceUrl, onGenerated: acceptGenerated });

  const undo = () => {
    const previous = history.at(-1);
    if (!previous) return;
    setHistory((h) => h.slice(0, -1));
    setSite(previous);
    lastKey.current = undefined;
  };

  const showPreview = step !== "import";

  return (
    <div className="flex min-h-[calc(100dvh-3.5rem)] flex-col">
      <div className="sticky top-14 z-30 border-b bg-background">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-4 px-4 py-3">
          <div className="min-w-0">
            <p className="text-muted-foreground text-xs">Neues Projekt</p>
            <h1 className="flex items-center gap-2 truncate font-semibold">
              {hostname} {origin === "example" && <DemoBadge>Beispielseite</DemoBadge>}
              {origin === "ai" && <DemoBadge>Nicht gespeichert</DemoBadge>}
            </h1>
          </div>
          <nav aria-label="Arbeitsschritte">
            <ol className="flex items-center gap-1 sm:gap-2">
              {STEPS.map((s, i) => {
                const enabled = i <= reachedIndex;
                const done = i < reachedIndex;
                return (
                  <li key={s.id} className="flex items-center gap-1 sm:gap-2">
                    {i > 0 && <span className="h-px w-3 bg-border sm:w-6" aria-hidden />}
                    <button
                      type="button"
                      disabled={!enabled}
                      onClick={() => setStep(s.id)}
                      aria-current={step === s.id ? "step" : undefined}
                      className={cn(
                        "flex items-center gap-1.5 rounded-full px-2.5 py-1 text-sm transition-colors disabled:opacity-40",
                        step === s.id ? "bg-primary text-primary-foreground" : "hover:bg-muted",
                      )}
                    >
                      <span
                        className={cn(
                          "grid size-5 place-items-center rounded-full border text-xs",
                          step === s.id && "border-primary-foreground/40",
                        )}
                      >
                        {done ? <Check className="size-3" aria-label="erledigt" /> : i + 1}
                      </span>
                      <span className="hidden sm:inline">{s.label}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </nav>
        </div>
      </div>

      <div className="mx-auto grid w-full max-w-[1600px] flex-1 gap-0 lg:grid-cols-[380px_1fr]">
        <aside className="border-b p-5 lg:border-r lg:border-b-0">
          {step === "import" && (
            <ImportPanel
              hostname={hostname}
              sourceUrl={sourceUrl}
              gen={gen}
              onExamples={() => {
                chooseFixture(fixture);
                go("draft");
              }}
            />
          )}
          {step === "draft" && (
            <DraftPanel
              origin={origin}
              report={report}
              onBackToImport={() => {
                gen.reset();
                setStep("import");
              }}
              fixture={fixture}
              onFixture={chooseFixture}
              site={site}
              warnings={warnings}
              onNext={() => go("edit")}
            />
          )}
          {step === "edit" && (
            <EditPanel
              site={site}
              apply={apply}
              warnings={warnings}
              canUndo={history.length > 0}
              onUndo={undo}
              onNext={() => go("export")}
            />
          )}
          {step === "export" && <ExportPanel warnings={warnings} />}
        </aside>

        <section aria-label="Vorschau" className="flex min-h-[70vh] flex-col bg-muted/40 p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-muted-foreground text-xs">
              So sieht Ihre neue Webseite aus · Links in der Vorschau wechseln die Seite
            </p>
            <DeviceSwitcher value={device} onChange={setDevice} />
          </div>
          <div className="flex-1">
            {step === "import" && gen.phase === "plan" ? (
              <PlanView gen={gen} />
            ) : step === "import" && gen.partialSite ? (
              <DeviceFrame device={device} address={`${hostname} (entsteht gerade)`}>
                <SiteFrame site={gen.partialSite} pageId={pageId} onNavigate={setPageId} />
              </DeviceFrame>
            ) : step === "import" && (gen.phase === "planning" || gen.phase === "building") ? (
              <div className="grid h-full place-items-center rounded-xl border border-dashed bg-background/60 p-8 text-center text-sm">
                <div className="space-y-3">
                  <div className="mx-auto size-10 animate-spin rounded-full border-4 border-primary/20 border-t-primary" />
                  <p className="font-medium">
                    {gen.phase === "planning"
                      ? "Claude liest Ihre Inhalte und erstellt einen Plan …"
                      : "Die erste Seite wird geschrieben …"}
                  </p>
                  {gen.chars > 0 && (
                    <p className="text-muted-foreground text-xs">{Math.round(gen.chars / 100) / 10}k Zeichen</p>
                  )}
                </div>
              </div>
            ) : showPreview ? (
              <DeviceFrame device={device} address={`${hostname} (Vorschau)`}>
                <SiteFrame site={site} pageId={pageId} onNavigate={setPageId} />
              </DeviceFrame>
            ) : (
              <div className="grid h-full place-items-center rounded-xl border border-dashed bg-background/60 p-8 text-center text-muted-foreground text-sm">
                <div>
                  <p>Die Vorschau erscheint, sobald der Import abgeschlossen ist.</p>
                  <p className="mt-1 text-xs">Quelle: {sourceUrl}</p>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
