import type { CompleteFn } from "@kiw/ai";

/**
 * Zugriff auf Claude über die Laufzeit der Claude-Artefakte (`window.claude.use("sample")`).
 * Nur in der Vorschau als Artefakt verfügbar; in der Next.js-App liefert `getSample()` null.
 * Serverseitige Anbindung über die Anthropic-API folgt mit M4 (ADR-012).
 */
type SampleMessage = { role: "user" | "assistant"; content: string };
type SampleFn = (
  input: string | SampleMessage[],
  opts?: { onText?: (p: { text: string; delta: string }) => void; modelTier?: "quick" | "default" | "complex" },
) => Promise<{ text: string; truncated: boolean }>;

interface ClaudeRuntime {
  use: (name: string) => Promise<unknown>;
}

function runtime(): ClaudeRuntime | null {
  if (typeof window === "undefined") return null;
  const candidate: unknown = (window as unknown as { claude?: unknown }).claude;
  if (typeof candidate === "object" && candidate !== null && typeof (candidate as ClaudeRuntime).use === "function") {
    return candidate as ClaudeRuntime;
  }
  return null;
}

/** Liefert die sample-Funktion oder null (nicht verfügbar, nicht freigegeben oder Zeitüberschreitung). */
export async function getSample(timeoutMs = 20_000): Promise<SampleFn | null> {
  const claude = runtime();
  if (!claude) return null;
  const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), timeoutMs));
  const sample = await Promise.race([claude.use("sample").catch(() => null), timeout]);
  return typeof sample === "function" ? (sample as SampleFn) : null;
}

/** Fehlercode einer abgelehnten sample-Anfrage (z. B. not_granted, rate_limited). */
export function sampleErrorCode(error: unknown): string | undefined {
  if (typeof error === "object" && error !== null && "code" in error) {
    const code = (error as { code: unknown }).code;
    return typeof code === "string" ? code : undefined;
  }
  return undefined;
}

/** Macht aus der sample-Funktion eine transportunabhängige CompleteFn für @kiw/ai. */
export function sampleComplete(sample: SampleFn, onProgress?: (chars: number) => void): CompleteFn {
  return async (messages) => {
    try {
      const result = await sample(messages, {
        modelTier: "default",
        onText: ({ text }) => onProgress?.(text.length),
      });
      return result.text;
    } catch (error) {
      const code = sampleErrorCode(error);
      if (code === "not_granted") throw new Error("Zugriff auf Claude wurde nicht erlaubt");
      if (code === "rate_limited") throw new Error("zu viele Anfragen, bitte kurz warten");
      throw error instanceof Error ? error : new Error(code ?? "unbekannter Fehler");
    }
  };
}
