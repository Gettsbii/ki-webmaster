export type WebsiteUrlResult = { ok: true; url: string; hostname: string } | { ok: false; message: string };

/**
 * Prüft und normalisiert die vom Benutzer eingegebene Webseitenadresse (Benutzerführung im Formular).
 *
 * Achtung: Das ist KEIN Schutz vor SSRF. Der serverseitige Abruf prüft die Adresse erneut inklusive
 * DNS-Auflösung und gesperrter Adressbereiche (F-017, packages/crawler).
 */
export function normalizeWebsiteUrl(input: string): WebsiteUrlResult {
  const trimmed = input.trim();
  if (trimmed === "") return { ok: false, message: "Bitte geben Sie die Adresse Ihrer Webseite ein." };
  if (/\s/.test(trimmed)) return { ok: false, message: "Die Adresse darf keine Leerzeichen enthalten." };

  const withScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  let url: URL;
  try {
    url = new URL(withScheme);
  } catch {
    return { ok: false, message: "Das sieht nicht nach einer gültigen Webseitenadresse aus." };
  }

  if (url.protocol !== "https:" && url.protocol !== "http:") {
    return { ok: false, message: "Nur Adressen mit http:// oder https:// sind möglich." };
  }
  if (url.username || url.password) {
    return { ok: false, message: "Die Adresse darf keine Zugangsdaten enthalten." };
  }
  const hostname = url.hostname.toLowerCase();
  if (/^\[.*\]$/.test(hostname) || /^\d{1,3}(\.\d{1,3}){3}$/.test(hostname)) {
    return { ok: false, message: "Bitte geben Sie einen Domainnamen ein, keine IP-Adresse." };
  }
  if (!/^[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,63}$/.test(hostname) && !/^xn--/.test(hostname.split(".").at(-1) ?? "")) {
    return { ok: false, message: "Bitte geben Sie eine vollständige Domain ein, z. B. mein-verein.de." };
  }
  if (url.port !== "") {
    return { ok: false, message: "Adressen mit abweichendem Port werden nicht unterstützt." };
  }
  url.hash = "";
  return { ok: true, url: url.toString(), hostname };
}
