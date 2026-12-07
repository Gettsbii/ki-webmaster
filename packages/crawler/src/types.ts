export type ImportErrorCode =
  | "IMPORT_INVALID_URL"
  | "IMPORT_BLOCKED_ADDRESS"
  | "IMPORT_DNS_FAILED"
  | "IMPORT_TIMEOUT"
  | "IMPORT_TOO_LARGE"
  | "IMPORT_NOT_HTML"
  | "IMPORT_HTTP_ERROR"
  | "IMPORT_ROBOTS_DISALLOWED"
  | "IMPORT_TOO_MANY_REDIRECTS"
  | "IMPORT_NETWORK";

export interface ImportError {
  code: ImportErrorCode;
  message: string;
}
export type Result<T> = { ok: true; value: T } | { ok: false; error: ImportError };

export const fail = (code: ImportErrorCode, message: string): { ok: false; error: ImportError } => ({
  ok: false,
  error: { code, message },
});

/** Löst einen Hostnamen in alle IP-Adressen auf (injizierbar für Tests). */
export type Resolver = (hostname: string) => Promise<string[]>;

export interface TransportRequest {
  url: URL;
  /** Geprüfte IP-Adresse, zu der verbunden werden muss (Schutz vor DNS-Rebinding). */
  address: string;
  headers: Record<string, string>;
  timeoutMs: number;
  maxBytes: number;
}
export interface TransportResponse {
  status: number;
  headers: Record<string, string>;
  body: Uint8Array;
}
/** Führt genau eine HTTP-Anfrage ohne Weiterleitung aus (injizierbar für Tests). */
export type Transport = (req: TransportRequest) => Promise<TransportResponse>;

export interface ExtractedPage {
  url: string;
  title: string;
  description: string;
  headings: string[];
  text: string;
  links: { href: string; text: string }[];
  images: { src: string; alt: string }[];
  emails: string[];
  phones: string[];
}

export interface ImportResult {
  startUrl: string;
  pages: ExtractedPage[];
  /** Zusammengeführter Text aller Seiten – Eingabe für die KI-Erstellung. */
  combinedText: string;
  skipped: { url: string; reason: string }[];
}
