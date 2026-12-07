import { createHash, timingSafeEqual } from "node:crypto";

/**
 * Schutz der Server-Endpunkte (Abruf fremder Seiten, Claude-Aufrufe kosten Geld):
 * Zugangscode aus KIW_ACCESS_CODE, Größenlimit und einfache Drosselung je Adresse.
 * Ersetzt keine Anmeldung (M3), verhindert aber fremde Nutzung einer öffentlichen Testadresse.
 * Ohne KIW_ACCESS_CODE laufen die Endpunkte nur im Entwicklungsmodus auf localhost.
 */
export type GuardResult = { ok: true } | { ok: false; response: Response };

const json = (status: number, code: string, message: string) =>
  Response.json({ ok: false, error: { code, message } }, { status });

const digest = (value: string) => createHash("sha256").update(value).digest();

export function checkAccessCode(provided: string | null): boolean {
  const expected = process.env.KIW_ACCESS_CODE;
  if (!expected || !provided) return false;
  return timingSafeEqual(digest(provided), digest(expected));
}

/** Höchstens `limit` Anfragen je Minute und Absender (im Speicher einer Instanz; grobe Bremse). */
const hits = new Map<string, number[]>();
export function rateLimited(key: string, limit: number, now = Date.now()): boolean {
  const recent = (hits.get(key) ?? []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > limit;
}

/** Lokaler Betrieb (ADR-021): ohne Zugangscode nur Anfragen an localhost; öffentlich immer mit Code. */
export function isLocalRequest(request: Request): boolean {
  const host = new URL(request.url).hostname;
  return host === "localhost" || host === "127.0.0.1" || host === "[::1]";
}

export function guard(request: Request, { limit, maxBytes }: { limit: number; maxBytes: number }): GuardResult {
  if (!process.env.KIW_ACCESS_CODE) {
    if (!isLocalRequest(request) || process.env.NODE_ENV === "production") {
      return {
        ok: false,
        response: json(503, "NOT_CONFIGURED", "Der Server ist noch nicht eingerichtet (Zugangscode fehlt)."),
      };
    }
  } else if (!checkAccessCode(request.headers.get("x-kiw-access"))) {
    return { ok: false, response: json(401, "ACCESS_DENIED", "Der Zugangscode ist falsch.") };
  }
  const length = Number(request.headers.get("content-length") ?? "0");
  if (length > maxBytes) {
    return { ok: false, response: json(413, "TOO_LARGE", "Die Anfrage ist zu groß.") };
  }
  const who = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unbekannt";
  if (rateLimited(`${new URL(request.url).pathname}|${who}`, limit)) {
    return { ok: false, response: json(429, "RATE_LIMITED", "Zu viele Anfragen. Bitte eine Minute warten.") };
  }
  return { ok: true };
}

/** Liest JSON mit hartem Größenlimit (auch ohne content-length). */
export async function readJson(request: Request, maxBytes: number): Promise<unknown> {
  const text = await request.text();
  if (text.length > maxBytes) throw new Error("zu groß");
  return JSON.parse(text);
}
