import { lookup } from "node:dns/promises";
import { request as httpRequest } from "node:http";
import { request as httpsRequest } from "node:https";
import { isIP } from "node:net";
import { createBrotliDecompress, createGunzip, createInflate } from "node:zlib";
import { isBlockedAddress } from "./ip";
import { fail, type Resolver, type Result, type Transport, type TransportResponse } from "./types";

export const USER_AGENT = "KI-Webmaster-Import/0.1 (+https://ki-webmaster.example/bot)";

export interface FetchOptions {
  timeoutMs: number;
  maxBytes: number;
  maxRedirects: number;
  resolver?: Resolver;
  transport?: Transport;
}
export const DEFAULT_FETCH: FetchOptions = { timeoutMs: 10_000, maxBytes: 2_000_000, maxRedirects: 5 };

export interface SafeTarget {
  url: URL;
  address: string;
}

const defaultResolver: Resolver = async (host) =>
  (await lookup(host, { all: true, verbatim: true })).map((a) => a.address);

/** Prüft eine Adresse: nur http(s), Port 80/443, keine Zugangsdaten, alle aufgelösten IPs öffentlich. */
export async function assertSafeUrl(
  input: string | URL,
  resolver: Resolver = defaultResolver,
): Promise<Result<SafeTarget>> {
  let url: URL;
  try {
    url = new URL(input);
  } catch {
    return fail("IMPORT_INVALID_URL", "Die Adresse ist ungültig.");
  }
  if (url.protocol !== "http:" && url.protocol !== "https:")
    return fail("IMPORT_INVALID_URL", "Nur http- und https-Adressen sind erlaubt.");
  if (url.username || url.password) return fail("IMPORT_INVALID_URL", "Adressen mit Zugangsdaten sind nicht erlaubt.");
  if (url.port && url.port !== "80" && url.port !== "443")
    return fail("IMPORT_INVALID_URL", "Nur die Standard-Ports 80 und 443 sind erlaubt.");
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (isIP(host))
    return fail("IMPORT_BLOCKED_ADDRESS", "Bitte geben Sie einen Domainnamen statt einer IP-Adresse ein.");
  if (
    !host.includes(".") ||
    /\.(local|localhost|internal|lan|home|corp)$/i.test(host) ||
    host.toLowerCase() === "localhost"
  )
    return fail("IMPORT_BLOCKED_ADDRESS", "Diese Adresse ist nicht öffentlich erreichbar.");
  let addresses: string[];
  try {
    addresses = await resolver(host);
  } catch {
    return fail("IMPORT_DNS_FAILED", "Die Domain konnte nicht gefunden werden.");
  }
  if (addresses.length === 0) return fail("IMPORT_DNS_FAILED", "Die Domain konnte nicht gefunden werden.");
  if (addresses.some(isBlockedAddress))
    return fail("IMPORT_BLOCKED_ADDRESS", "Diese Adresse zeigt auf ein internes Netz und wird nicht abgerufen.");
  return { ok: true, value: { url, address: addresses[0] as string } };
}

/** Standard-Transport: Node http/https, Verbindung zur geprüften IP (lookup fest), SNI mit Originalnamen, Größenlimit auch nach Dekompression. */
export const nodeTransport: Transport = (req) =>
  new Promise<TransportResponse>((resolve, reject) => {
    const isHttps = req.url.protocol === "https:";
    const family = isIP(req.address) === 6 ? 6 : 4;
    const make = isHttps ? httpsRequest : httpRequest;
    const r = make(
      req.url,
      {
        method: "GET",
        headers: req.headers,
        timeout: req.timeoutMs,
        servername: req.url.hostname,
        lookup: (_host, opts, cb) => {
          // Node ruft lookup je nach Option mit all:true oder ohne auf.
          if ((opts as { all?: boolean }).all)
            (cb as (e: null, a: { address: string; family: number }[]) => void)(null, [
              { address: req.address, family },
            ]);
          else (cb as (e: null, a: string, f: number) => void)(null, req.address, family);
        },
      },
      (res) => {
        const encoding = String(res.headers["content-encoding"] ?? "").toLowerCase();
        const stream =
          encoding === "gzip"
            ? res.pipe(createGunzip())
            : encoding === "br"
              ? res.pipe(createBrotliDecompress())
              : encoding === "deflate"
                ? res.pipe(createInflate())
                : res;
        const chunks: Buffer[] = [];
        let size = 0;
        stream.on("data", (chunk: Buffer) => {
          size += chunk.length;
          if (size > req.maxBytes) {
            r.destroy();
            reject(Object.assign(new Error("too large"), { code: "TOO_LARGE" }));
            return;
          }
          chunks.push(chunk);
        });
        stream.on("end", () => {
          const headers: Record<string, string> = {};
          for (const [k, v] of Object.entries(res.headers))
            if (v !== undefined) headers[k] = Array.isArray(v) ? v.join(", ") : v;
          resolve({ status: res.statusCode ?? 0, headers, body: new Uint8Array(Buffer.concat(chunks)) });
        });
        stream.on("error", reject);
      },
    );
    r.on("timeout", () => r.destroy(Object.assign(new Error("timeout"), { code: "TIMEOUT" })));
    r.on("error", reject);
    r.end();
  });

export interface FetchedResource {
  finalUrl: URL;
  status: number;
  contentType: string;
  body: string;
}

/** Ruft eine Adresse sicher ab: jede Weiterleitung wird neu geprüft; nur HTML/Text wird angenommen. */
export async function safeFetch(
  input: string | URL,
  opts: Partial<FetchOptions> = {},
  accept: "html" | "text" = "html",
): Promise<Result<FetchedResource>> {
  const o = { ...DEFAULT_FETCH, ...opts };
  const transport = o.transport ?? nodeTransport;
  let current = input;
  for (let hop = 0; hop <= o.maxRedirects; hop++) {
    const target = await assertSafeUrl(current, o.resolver);
    if (!target.ok) return target;
    let res: TransportResponse;
    try {
      res = await transport({
        url: target.value.url,
        address: target.value.address,
        headers: {
          "user-agent": USER_AGENT,
          accept: accept === "html" ? "text/html,application/xhtml+xml;q=0.9,*/*;q=0.1" : "text/plain,*/*;q=0.1",
          "accept-encoding": "gzip, deflate, br",
          "accept-language": "de,en;q=0.5",
        },
        timeoutMs: o.timeoutMs,
        maxBytes: o.maxBytes,
      });
    } catch (e) {
      const code = (e as { code?: string }).code;
      if (code === "TOO_LARGE") return fail("IMPORT_TOO_LARGE", "Die Seite ist zu groß.");
      if (code === "TIMEOUT") return fail("IMPORT_TIMEOUT", "Die Seite hat zu lange nicht geantwortet.");
      return fail("IMPORT_NETWORK", "Die Seite konnte nicht abgerufen werden.");
    }
    if (res.status >= 300 && res.status < 400 && res.headers.location) {
      current = new URL(res.headers.location, target.value.url);
      continue;
    }
    if (res.status < 200 || res.status >= 300)
      return fail("IMPORT_HTTP_ERROR", `Die Seite antwortete mit Status ${res.status}.`);
    const contentType = (res.headers["content-type"] ?? "").toLowerCase();
    const okType =
      accept === "html"
        ? /text\/html|application\/xhtml/.test(contentType)
        : /^text\//.test(contentType) || contentType === "";
    if (!okType) return fail("IMPORT_NOT_HTML", "Unter dieser Adresse liegt keine Webseite.");
    const charset = /charset=([\w-]+)/.exec(contentType)?.[1] ?? "utf-8";
    let body: string;
    try {
      body = new TextDecoder(charset).decode(res.body);
    } catch {
      body = new TextDecoder("utf-8").decode(res.body);
    }
    return { ok: true, value: { finalUrl: target.value.url, status: res.status, contentType, body } };
  }
  return fail("IMPORT_TOO_MANY_REDIRECTS", "Zu viele Weiterleitungen.");
}
