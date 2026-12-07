import { describe, expect, it } from "vitest";
import { normalizeWebsiteUrl } from "./website-url";

describe("normalizeWebsiteUrl", () => {
  it("ergänzt https:// und normalisiert", () => {
    expect(normalizeWebsiteUrl("  Mein-Verein.DE ")).toEqual({
      ok: true,
      url: "https://mein-verein.de/",
      hostname: "mein-verein.de",
    });
    expect(normalizeWebsiteUrl("http://www.example.de/ueber-uns#team")).toMatchObject({
      ok: true,
      url: "http://www.example.de/ueber-uns",
    });
  });

  it.each([
    ["", "Bitte geben Sie"],
    ["mein verein.de", "Leerzeichen"],
    ["ftp://example.de", "http"],
    ["javascript:alert(1)", "gültigen"],
    ["https://user:pw@example.de", "Zugangsdaten"],
    ["192.168.0.1", "IP-Adresse"],
    ["http://[::1]/", "IP-Adresse"],
    ["localhost", "vollständige Domain"],
    ["example.de:8080", "Port"],
  ])("lehnt „%s“ verständlich ab", (input, fragment) => {
    const result = normalizeWebsiteUrl(input);
    expect(result.ok).toBe(false);
    expect(!result.ok && result.message).toContain(fragment);
  });
});
