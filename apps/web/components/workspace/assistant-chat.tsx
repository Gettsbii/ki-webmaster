"use client";

import { type CompleteFn, proposeChanges } from "@kiw/ai";
import type { SiteModel } from "@kiw/website-schema";
import { ArrowUp, Loader2, Undo2 } from "lucide-react";
import { type FormEvent, type KeyboardEvent, useEffect, useId, useRef, useState } from "react";
import { BrandMark } from "@/components/brand-mark";
import { cn } from "@/lib/utils";

const SUGGESTIONS = [
  "Farben wärmer und freundlicher",
  "Schlichteres, ruhigeres Layout",
  "Startseite: Überschrift kürzer und knackiger",
  "Runde Ecken und modernere Schrift",
];

export interface ChatMessage {
  id: number;
  role: "user" | "assistant";
  text: string;
  /** Änderung, die mit dieser Antwort angewendet wurde (für „Rückgängig“). */
  applied?: boolean;
  error?: boolean;
}

/**
 * Assistent im Arbeitsbereich: Änderungswünsche in Worten → Claude schlägt typisierte Änderungsoperationen vor
 * → `applyChanges` (Akteur „ai“, Faktenangaben gesperrt). Funktioniert, wo Claude verfügbar ist (Artefakt-Vorschau).
 */
export function AssistantChat({
  site,
  connect,
  onApply,
  onUndo,
  canUndo,
}: {
  site: SiteModel;
  connect: () => Promise<CompleteFn | null>;
  onApply: (next: SiteModel) => void;
  onUndo: () => void;
  canUndo: boolean;
}) {
  const inputId = useId();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const nextId = useRef(1);
  const listRef = useRef<HTMLOListElement>(null);

  // biome-ignore lint/correctness/useExhaustiveDependencies: bei neuen Nachrichten nach unten scrollen
  useEffect(() => {
    listRef.current?.lastElementChild?.scrollIntoView({ block: "nearest" });
  }, [messages.length]);

  const push = (message: Omit<ChatMessage, "id">) => {
    const id = nextId.current++;
    setMessages((list) => [...list, { ...message, id }]);
  };

  async function send(wish: string) {
    const instruction = wish.trim();
    if (!instruction || busy) return;
    setText("");
    push({ role: "user", text: instruction });
    setBusy(true);
    const complete = await connect();
    if (!complete) {
      push({
        role: "assistant",
        error: true,
        text: "Claude ist hier nicht verfügbar. Änderungswünsche funktionieren derzeit in der Vorschau als Claude-Artefakt.",
      });
      setBusy(false);
      return;
    }
    const result = await proposeChanges({ site, instruction }, complete);
    if (!result.ok) {
      push({ role: "assistant", error: true, text: result.error.message });
    } else if (result.value.operationCount === 0) {
      push({ role: "assistant", text: result.value.summary });
    } else {
      onApply(result.value.site);
      push({ role: "assistant", text: result.value.summary, applied: true });
    }
    setBusy(false);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    void send(text);
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void send(text);
    }
  }

  const lastApplied = [...messages].reverse().find((m) => m.applied)?.id;

  return (
    <div className="border-t bg-background">
      {messages.length > 0 && (
        <ol ref={listRef} className="max-h-60 space-y-3 overflow-y-auto px-4 pt-4" aria-live="polite">
          {messages.map((m) =>
            m.role === "user" ? (
              <li
                key={m.id}
                className="ml-8 rounded-2xl rounded-br-md bg-primary px-3.5 py-2 text-primary-foreground text-sm"
              >
                {m.text}
              </li>
            ) : (
              <li key={m.id} className="mr-4 flex gap-2.5">
                <BrandMark className="mt-0.5 size-5 shrink-0" />
                <div className="min-w-0 space-y-1.5">
                  <p
                    className={cn(
                      "rounded-2xl rounded-tl-md bg-muted px-3.5 py-2 text-sm leading-relaxed",
                      m.error && "bg-destructive/10 text-destructive",
                    )}
                  >
                    {m.text}
                  </p>
                  {m.applied && m.id === lastApplied && canUndo && (
                    <button
                      type="button"
                      onClick={onUndo}
                      className="inline-flex items-center gap-1 text-muted-foreground text-xs hover:text-foreground"
                    >
                      <Undo2 className="size-3" aria-hidden /> Rückgängig
                    </button>
                  )}
                </div>
              </li>
            ),
          )}
          {busy && (
            <li className="mr-4 flex items-center gap-2.5 text-muted-foreground text-sm">
              <Loader2 className="size-4 animate-spin text-primary" aria-hidden /> Claude überarbeitet die Seite …
            </li>
          )}
        </ol>
      )}
      <form onSubmit={submit} className="p-3">
        {messages.length === 0 && (
          <ul className="mb-2 flex flex-wrap gap-1.5" aria-label="Vorschläge">
            {SUGGESTIONS.map((s) => (
              <li key={s}>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void send(s)}
                  className="rounded-full border bg-muted/50 px-2.5 py-1 text-[12.5px] text-muted-foreground transition hover:border-primary/40 hover:bg-secondary hover:text-foreground"
                >
                  {s}
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className="rounded-2xl border bg-background shadow-[0_8px_30px_-18px_rgb(11_13_23/0.35)] focus-within:border-primary/50 focus-within:ring-[3px] focus-within:ring-primary/15">
          <label htmlFor={inputId} className="sr-only">
            Änderungswunsch an Claude
          </label>
          <textarea
            id={inputId}
            value={text}
            onChange={(e) => setText(e.target.value.slice(0, 1000))}
            onKeyDown={onKeyDown}
            rows={2}
            disabled={busy}
            placeholder="Was soll Claude ändern? z. B. „Mach die Startseite einladender“"
            className="block w-full resize-none bg-transparent px-3.5 pt-3 text-sm outline-none placeholder:text-muted-foreground/80"
          />
          <div className="flex items-center justify-between gap-2 px-2.5 pb-2.5">
            <span className="text-[11px] text-muted-foreground">
              Fakten wie Kontakt oder Termine ändert Claude nicht.
            </span>
            <button
              type="submit"
              disabled={busy || !text.trim()}
              aria-label="Wunsch senden"
              className="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground transition hover:bg-cobalt-deep disabled:opacity-40"
            >
              {busy ? (
                <Loader2 className="size-4 animate-spin" aria-hidden />
              ) : (
                <ArrowUp className="size-4" aria-hidden />
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
