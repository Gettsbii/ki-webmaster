import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const crawlSite = vi.fn();
vi.mock("@kiw/crawler", () => ({ crawlSite: (...args: unknown[]) => crawlSite(...args) }));
const complete = vi.fn();
vi.mock("@/lib/server/anthropic", () => ({ anthropicComplete: () => complete }));

const { POST: importPost } = await import("./import/route");
const { POST: aiPost } = await import("./ai/route");
const { rateLimited } = await import("@/lib/server/guard");

function req(path: string, body: unknown, headers: Record<string, string> = {}, host = "localhost:3000") {
  return new Request(`http://${host}${path}`, {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
}

const SOURCE = "Schreinerei (fiktiv). ".repeat(10);

describe("Server-Endpunkte", () => {
  beforeEach(() => {
    vi.unstubAllEnvs();
    crawlSite.mockReset();
    complete.mockReset();
  });
  afterEach(() => vi.unstubAllEnvs());

  it("liefert gelesene Seiten ohne Volltext je Seite", async () => {
    crawlSite.mockResolvedValue({
      ok: true,
      value: {
        startUrl: "https://holzwurm.example/",
        pages: [{ url: "https://holzwurm.example/", title: "Start", text: "abc" }],
        combinedText: "abc",
        skipped: [],
      },
    });
    const res = await importPost(req("/api/import", { url: "holzwurm.example" }, {}, "localhost:3001"));
    const data = await res.json();
    expect(data.ok).toBe(true);
    expect(data.value.pages).toEqual([{ url: "https://holzwurm.example/", title: "Start", chars: 3 }]);
    expect(crawlSite).toHaveBeenCalledWith("https://holzwurm.example/", expect.objectContaining({ maxPages: 5 }));
  });

  it("lehnt ohne Zugangscode außerhalb von localhost ab", async () => {
    const res = await importPost(req("/api/import", { url: "holzwurm.example" }, {}, "kiw.example"));
    expect(res.status).toBe(503);
  });

  it("prüft den Zugangscode, wenn einer gesetzt ist", async () => {
    vi.stubEnv("KIW_ACCESS_CODE", "geheim-123");
    const wrong = await importPost(req("/api/import", { url: "holzwurm.example" }, { "x-kiw-access": "falsch" }));
    expect(wrong.status).toBe(401);
    crawlSite.mockResolvedValue({ ok: false, error: { code: "IMPORT_DNS_FAILED", message: "x" } });
    const right = await importPost(
      req("/api/import", { url: "holzwurm.example" }, { "x-kiw-access": "geheim-123" }, "kiw.example"),
    );
    expect(right.status).toBe(422);
  });

  it("nimmt nur feste Aufgaben an und baut die Prompts selbst", async () => {
    const bad = await aiPost(req("/api/ai", { task: "frei", prompt: "Hallo" }, {}, "localhost:3002"));
    expect(bad.status).toBe(400);
    complete.mockResolvedValue("{}");
    const res = await aiPost(
      req(
        "/api/ai",
        { task: "plan", input: { sourceUrl: "https://holzwurm.example/", sourceText: SOURCE, instructions: "dunkel" } },
        {},
        "localhost:3002",
      ),
    );
    const data = await res.json();
    expect(data.ok).toBe(false);
    expect(data.error.code).toBe("AI_INVALID_OUTPUT");
    expect(complete.mock.calls[0]?.[0]?.[0]?.content).toContain("WÜNSCHE DES KUNDEN");
  });

  it("bremst zu viele Anfragen", () => {
    const t = 1_000_000;
    for (let i = 0; i < 3; i++) expect(rateLimited("test|1", 3, t + i)).toBe(false);
    expect(rateLimited("test|1", 3, t + 10)).toBe(true);
    expect(rateLimited("test|1", 3, t + 70_000)).toBe(false);
  });
});
