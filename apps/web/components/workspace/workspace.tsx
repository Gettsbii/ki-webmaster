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
import { Check, Download } from "lucide-react";
import { type ReactNode, useCallback, useMemo, useRef, useState } from "react";
import { type Device, DeviceFrame, DeviceSwitcher } from "@/components/preview/device-frame";
import { SiteFrame } from "@/components/preview/site-frame";
import { cn } from "@/lib/utils";
import { AssistantChat } from "./assistant-chat";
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
  wish = "",
}: {
  sourceUrl: string;
  hostname: string;
  /** Wünsche aus dem Startfeld. */
  wish?: string;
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

  const gen = useGeneration({ sourceUrl, initialInstructions: wish, onGenerated: acceptGenerated });

  const undo = () => {
    const previous = history.at(-1);
    if (!previous) return;
    setHistory((h) => h.slice(0, -1));
    setSite(previous);
    lastKey.current = undefined;
  };

  const applyAi = (next: SiteModel) => {
    setHistory((h) => [...h, site]);
    lastKey.current = undefined;
    setSite(next);
  };

  const showPreview = step !== "import";
  const generating =
    step === "import" && (gen.phase === "importing" || gen.phase === "planning" || gen.phase === "building");

  return (
    <div className="flex flex-col bg-background lg:fixed lg:inset-x-0 lg:top-14 lg:bottom-0 lg:z-30">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b bg-[#090b15]/90 px-4 py-2.5 backdrop-blur-xl">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-brand-gradient font-display font-semibold text-sm text-white">
            {hostname.slice(0, 1).toUpperCase()}
          </span>
          <div className="min-w-0">
            <h1 className="truncate font-display font-semibold text-sm leading-tight">{hostname}</h1>
            <p className="text-muted-foreground text-xs leading-tight">
              {origin === "ai" ? "Von Claude erstellt · nicht gespeichert" : "Neues Projekt"}
            </p>
          </div>
          {origin === "example" && <DemoBadge>Beispielseite</DemoBadge>}
        </div>
        <nav aria-label="Arbeitsschritte" className="order-last w-full sm:order-none sm:w-auto">
          <ol className="flex items-center gap-0.5 rounded-full border bg-muted/60 p-1">
            {STEPS.map((s, i) => {
              const enabled = i <= reachedIndex;
              const done = i < reachedIndex;
              return (
                <li key={s.id} className="flex-1 sm:flex-none">
                  <button
                    type="button"
                    disabled={!enabled}
                    onClick={() => setStep(s.id)}
                    aria-current={step === s.id ? "step" : undefined}
                    className={cn(
                      "flex w-full items-center justify-center gap-1.5 rounded-full px-3 py-1.5 font-medium text-[13px] transition disabled:opacity-40",
                      step === s.id
                        ? "bg-background text-foreground shadow-sm"
                        : "text-muted-foreground enabled:hover:text-foreground",
                    )}
                  >
                    {done ? (
                      <Check className="size-3.5 text-primary" aria-label="erledigt" />
                    ) : (
                      <span className="text-[11px] tabular-nums opacity-60">{i + 1}</span>
                    )}
                    {s.label}
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>
        <div className="flex items-center gap-2">
          <DeviceSwitcher value={device} onChange={setDevice} />
          <button
            type="button"
            onClick={() => go("export")}
            disabled={!showPreview}
            className="hidden h-8 items-center gap-1.5 rounded-full bg-foreground px-3.5 font-medium text-[13px] text-background transition hover:bg-foreground/85 disabled:opacity-40 md:inline-flex"
          >
            <Download className="size-3.5" aria-hidden /> Exportieren
          </button>
        </div>
      </div>

      <div className="grid min-h-0 flex-1 lg:grid-cols-[420px_1fr]">
        <aside className="flex min-h-0 flex-col border-b bg-[#090b15] lg:border-r lg:border-b-0" aria-label="Assistent">
          <div className="min-h-0 flex-1 overflow-y-auto p-5">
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
          </div>
          {showPreview && (
            <AssistantChat
              site={site}
              connect={gen.connect}
              onApply={applyAi}
              onUndo={undo}
              canUndo={history.length > 0}
            />
          )}
        </aside>

        <section
          aria-label="Vorschau"
          className="relative isolate flex min-h-[78vh] flex-col overflow-hidden bg-[#080a14] bg-[radial-gradient(rgb(255_255_255/0.07)_1px,transparent_1px)] p-3 [background-size:18px_18px] sm:p-6 lg:min-h-0"
        >
          <div
            aria-hidden
            className="-z-10 -translate-x-1/2 pointer-events-none absolute top-[-30%] left-1/2 h-[80%] w-[90%] rounded-full bg-[radial-gradient(closest-side,rgb(106_90_249/0.28),rgb(54_228_255/0.08)_60%,transparent)] blur-2xl"
          />
          <div className="min-h-0 flex-1">
            {step === "import" && gen.phase === "plan" ? (
              <div className="h-full overflow-y-auto rounded-2xl">
                <PlanView gen={gen} />
              </div>
            ) : step === "import" && gen.partialSite ? (
              <DeviceFrame device={device} address={`${hostname} · entsteht gerade`}>
                <SiteFrame site={gen.partialSite} pageId={pageId} onNavigate={setPageId} />
              </DeviceFrame>
            ) : generating ? (
              <CanvasMessage>
                <div className="mx-auto size-12 animate-spin rounded-full border-4 border-primary/15 border-t-primary" />
                <p className="mt-5 font-display font-semibold text-lg">
                  {gen.phase === "importing"
                    ? `${hostname} wird gelesen …`
                    : gen.phase === "planning"
                      ? "Claude liest Ihre Inhalte …"
                      : "Die erste Seite entsteht …"}
                </p>
                <p className="mt-1 text-muted-foreground text-sm">
                  {gen.phase === "importing"
                    ? "Startseite und wichtige Unterseiten werden abgerufen. Das dauert meist unter einer Minute."
                    : gen.phase === "planning"
                      ? gen.imported
                        ? `${gen.imported.pages.length} Seiten gelesen. Gleich sehen Sie, was gefunden wurde, und einen Plan.`
                        : "Gleich sehen Sie, was gefunden wurde, und einen Plan für die neue Webseite."
                      : "Fertige Seiten erscheinen hier sofort."}
                </p>
                {gen.chars > 0 && (
                  <p className="mt-3 text-muted-foreground text-xs tabular-nums">
                    {Math.round(gen.chars / 100) / 10}k Zeichen
                  </p>
                )}
              </CanvasMessage>
            ) : showPreview ? (
              <DeviceFrame device={device} address={`${hostname} · Vorschau`}>
                <SiteFrame site={site} pageId={pageId} onNavigate={setPageId} />
              </DeviceFrame>
            ) : (
              <CanvasMessage>
                <div className="mx-auto grid w-48 gap-2 opacity-70" aria-hidden>
                  <div className="h-24 rounded-xl bg-gradient-to-br from-primary/25 to-primary/5" />
                  <div className="h-3 w-3/4 rounded-full bg-foreground/10" />
                  <div className="h-3 w-1/2 rounded-full bg-foreground/10" />
                  <div className="grid grid-cols-3 gap-2 pt-1">
                    <div className="h-10 rounded-lg bg-foreground/5" />
                    <div className="h-10 rounded-lg bg-foreground/5" />
                    <div className="h-10 rounded-lg bg-foreground/5" />
                  </div>
                </div>
                <p className="mt-6 font-display font-semibold text-lg">Hier entsteht Ihre neue Webseite</p>
                <p className="mt-1 text-muted-foreground text-sm">
                  {gen.canImport
                    ? "Links Wünsche ergänzen und die Webseite einlesen lassen. Claude plant, Sie geben frei, dann wird gebaut."
                    : "Links Text einfügen und Wünsche ergänzen. Claude plant, Sie geben frei, dann wird gebaut."}
                </p>
              </CanvasMessage>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

function CanvasMessage({ children }: { children: ReactNode }) {
  return (
    <div className="grid h-full min-h-[60vh] place-items-center glass rounded-3xl p-8 text-center lg:min-h-0">
      <div className="max-w-sm">{children}</div>
    </div>
  );
}
