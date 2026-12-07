import Anthropic from "@anthropic-ai/sdk";
import type { CompleteFn } from "@kiw/ai";

/**
 * Claude über die Anthropic-API, nur serverseitig (CLAUDE.md §3.7: Schlüssel nie im Client).
 * Modell per Umgebungsvariable wählbar; Standard Sonnet 5.5 wegen der Kosten pro Entwurf (ADR-021).
 */
export const DEFAULT_MODEL = "claude-sonnet-5-5";

let cached: Anthropic | null = null;

/** Zugang kommt aus ANTHROPIC_API_KEY oder der Anmeldung über `ant auth login`; das SDK findet beides selbst. */
const NO_ACCESS =
  "kein Claude-Zugang eingerichtet. Bitte ANTHROPIC_API_KEY in apps/web/.env.local eintragen oder ant auth login ausführen (siehe docs/LOKAL_STARTEN.md)";

export function anthropicComplete(): CompleteFn {
  const model = process.env.KIW_CLAUDE_MODEL || DEFAULT_MODEL;
  return async (messages) => {
    let message: Anthropic.Message;
    try {
      cached ??= new Anthropic();
      const stream = cached.messages.stream({
        model,
        max_tokens: 16000,
        messages: messages.map((m) => ({ role: m.role, content: m.content })),
      });
      message = await stream.finalMessage();
    } catch (error) {
      cached = null;
      if (error instanceof Anthropic.AuthenticationError) throw new Error(NO_ACCESS);
      const text = error instanceof Error ? error.message : String(error);
      if (/authentication method|api key/i.test(text)) throw new Error(NO_ACCESS);
      if (/credit balance/i.test(text)) throw new Error("Guthaben im Anthropic-Konto ist aufgebraucht");
      // Keine Details aus der API-Antwort weitergeben (können Konto-Informationen enthalten).
      throw new Error(
        error instanceof Anthropic.APIError ? `Fehler ${error.status ?? ""} der Claude-API` : "Netzwerkfehler",
      );
    }
    if (message.stop_reason === "refusal") throw new Error("Anfrage abgelehnt");
    return message.content.map((block) => (block.type === "text" ? block.text : "")).join("");
  };
}
