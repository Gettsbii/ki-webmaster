import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { gzipSync } from "node:zlib";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  assertSafeUrl,
  crawlSite,
  extractPage,
  isAllowedByRobots,
  isBlockedAddress,
  nodeTransport,
  safeFetch,
  type Transport,
} from "./index";

describe("isBlockedAddress", () => {
  it.each([
    "127.0.0.1",
    "10.1.2.3",
    "172.16.0.1",
    "192.168.1.1",
    "169.254.169.254",
    "100.64.0.1",
    "0.0.0.0",
    "224.0.0.1",
    "::1",
    "::",
    "fc00::1",
    "fe80::1",
    "::ffff:127.0.0.1",
    "::ffff:7f00:1",
    "64:ff9b::a00:1",
    "2002:c0a8:101::1",
    "kein-ip",
  ])("sperrt %s", (ip) => expect(isBlockedAddress(ip)).toBe(true));

  it.each(["93.184.216.34", "1.1.1.1", "2606:4700:4700::1111", "::ffff:8.8.8.8"])("erlaubt %s", (ip) =>
    expect(isBlockedAddress(ip)).toBe(false),
  );
});

const resolver = async (host: string) => {
  const table: Record<string, string[]> = {
    "verein.example": ["93.184.216.34"],
    "www.verein.example": ["93.184.216.34"],
    "intern.example": ["93.184.216.34", "10.0.0.5"],
    "metadata.example": ["169.254.169.254"],
  };
  const hit = table[host];
  if (!hit) throw new Error("ENOTFOUND");
  return hit;
};

describe("assertSafeUrl", () => {
  it("lässt öffentliche Domains zu", async () => {
    const r = await assertSafeUrl("https://verein.example/", resolver);
    expect(r.ok && r.value.address).toBe("93.184.216.34");
  });
  it.each([
    ["ftp://verein.example/", "IMPORT_INVALID_URL"],
    ["https://user:pw@verein.example/", "IMPORT_INVALID_URL"],
    ["https://verein.example:8080/", "IMPORT_INVALID_URL"],
    ["http://127.0.0.1/", "IMPORT_BLOCKED_ADDRESS"],
    ["http://[::1]/", "IMPORT_BLOCKED_ADDRESS"],
    ["http://localhost/", "IMPORT_BLOCKED_ADDRESS"],
    ["http://drucker.local/", "IMPORT_BLOCKED_ADDRESS"],
    ["https://intern.example/", "IMPORT_BLOCKED_ADDRESS"],
    ["https://metadata.example/", "IMPORT_BLOCKED_ADDRESS"],
    ["https://unbekannt.example/", "IMPORT_DNS_FAILED"],
  ])("lehnt %s ab", async (url, code) => {
    const r = await assertSafeUrl(url, resolver);
    expect(r.ok || r.error.code).toBe(code);
  });
});

const html = (body: string, title = "Test") =>
  `<!doctype html><html><head><title>${title}</title><meta name="description" content="Beschreibung &amp; mehr"><style>.x{}</style></head><body>${body}<script>alert(1)</script></body></html>`;

function fakeTransport(
  pages: Record<string, { status?: number; type?: string; body?: string; location?: string }>,
): Transport {
  return async (req) => {
    const page = pages[req.url.toString()];
    if (!page) return { status: 404, headers: { "content-type": "text/html" }, body: new Uint8Array() };
    const headers: Record<string, string> = { "content-type": page.type ?? "text/html; charset=utf-8" };
    if (page.location) headers.location = page.location;
    return { status: page.status ?? 200, headers, body: new TextEncoder().encode(page.body ?? "") };
  };
}

describe("safeFetch", () => {
  it("prüft jede Weiterleitung neu", async () => {
    const transport = fakeTransport({
      "https://verein.example/": { status: 302, location: "https://metadata.example/" },
    });
    const r = await safeFetch("https://verein.example/", { resolver, transport });
    expect(r.ok || r.error.code).toBe("IMPORT_BLOCKED_ADDRESS");
  });
  it("begrenzt Weiterleitungen und lehnt Nicht-HTML ab", async () => {
    const loop = fakeTransport({ "https://verein.example/": { status: 301, location: "/" } });
    const r1 = await safeFetch("https://verein.example/", { resolver, transport: loop });
    expect(r1.ok || r1.error.code).toBe("IMPORT_TOO_MANY_REDIRECTS");
    const pdf = fakeTransport({ "https://verein.example/": { type: "application/pdf" } });
    const r2 = await safeFetch("https://verein.example/", { resolver, transport: pdf });
    expect(r2.ok || r2.error.code).toBe("IMPORT_NOT_HTML");
  });
});

describe("extractPage", () => {
  it("liefert Text ohne Skripte, mit Überschriften, Links und Kontakt", () => {
    const page = extractPage(
      html(
        '<h1>TSV&nbsp;Musterstadt</h1><p>Training <b>dienstags</b> 18:00 Uhr</p><a href="/kontakt">Kontakt</a><a href="mailto:info@tsv.example">Mail</a><a href="tel:+49%20000%20123">Tel</a><a href="javascript:x()">x</a><img src="/bild.jpg" alt="Sportplatz">',
      ),
      "https://verein.example/",
    );
    expect(page.title).toBe("Test");
    expect(page.description).toBe("Beschreibung & mehr");
    expect(page.headings).toEqual(["TSV Musterstadt"]);
    expect(page.text).toContain("Training dienstags 18:00 Uhr");
    expect(page.text).not.toContain("alert");
    expect(page.links.map((l) => l.href)).toEqual(["https://verein.example/kontakt"]);
    expect(page.emails).toEqual(["info@tsv.example"]);
    expect(page.phones).toEqual(["+49 000 123"]);
    expect(page.images).toEqual([{ src: "https://verein.example/bild.jpg", alt: "Sportplatz" }]);
  });
});

describe("isAllowedByRobots", () => {
  const robots = "User-agent: *\nDisallow: /intern\nAllow: /intern/oeffentlich\n\nUser-agent: badbot\nDisallow: /";
  it("wertet Disallow und Allow aus", () => {
    expect(isAllowedByRobots(robots, "/")).toBe(true);
    expect(isAllowedByRobots(robots, "/intern/x")).toBe(false);
    expect(isAllowedByRobots(robots, "/intern/oeffentlich/a")).toBe(true);
    expect(isAllowedByRobots("User-agent: *\nDisallow: /", "/kontakt")).toBe(false);
  });
});

describe("crawlSite", () => {
  it("lädt Startseite und priorisierte Unterseiten derselben Domain", async () => {
    const transport = fakeTransport({
      "https://verein.example/": {
        body: html(
          '<p>Willkommen beim Verein</p><a href="/galerie">Galerie</a><a href="https://www.verein.example/kontakt">Kontakt</a><a href="/intern">Intern</a><a href="https://fremd.example/">Partner</a><a href="/flyer.pdf">Flyer</a>',
          "Start",
        ),
      },
      "https://verein.example/robots.txt": { type: "text/plain", body: "User-agent: *\nDisallow: /intern" },
      "https://www.verein.example/kontakt": { body: html("<p>Tel. 0000 123456</p>", "Kontakt") },
      "https://verein.example/galerie": { body: html("<p>Bilder</p>", "Galerie") },
    });
    const progress: string[] = [];
    const r = await crawlSite("https://verein.example/", { resolver, transport, maxPages: 3 }, (p) =>
      progress.push(p.kind),
    );
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.value.pages.map((p) => p.title)).toEqual(["Start", "Kontakt", "Galerie"]);
    expect(r.value.combinedText).toContain("Tel. 0000 123456");
    expect(progress.at(-1)).toBe("done");
  });

  it("respektiert ein generelles Verbot in robots.txt", async () => {
    const transport = fakeTransport({
      "https://verein.example/": { body: html("<p>x</p>") },
      "https://verein.example/robots.txt": { type: "text/plain", body: "User-agent: *\nDisallow: /" },
    });
    const r = await crawlSite("https://verein.example/", { resolver, transport });
    expect(r.ok || r.error.code).toBe("IMPORT_ROBOTS_DISALLOWED");
  });
});

describe("nodeTransport", () => {
  let port = 0;
  const server = createServer((req, res) => {
    if (req.url === "/gross") {
      res.writeHead(200, { "content-type": "text/html", "content-encoding": "gzip" });
      res.end(gzipSync(Buffer.alloc(500_000, "a")));
      return;
    }
    res.writeHead(200, { "content-type": "text/html", "content-encoding": "gzip", "x-host": req.headers.host ?? "" });
    res.end(gzipSync(Buffer.from("<p>Hallo</p>")));
  });
  beforeAll(async () => {
    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
    port = (server.address() as AddressInfo).port;
  });
  afterAll(() => new Promise<void>((resolve) => server.close(() => resolve())));

  it("verbindet zur geprüften IP, sendet den Originalnamen und entpackt gzip", async () => {
    const res = await nodeTransport({
      url: new URL(`http://nicht-aufloesbar.example:${port}/`),
      address: "127.0.0.1",
      headers: {},
      timeoutMs: 5000,
      maxBytes: 10_000,
    });
    expect(new TextDecoder().decode(res.body)).toBe("<p>Hallo</p>");
    expect(res.headers["x-host"]).toBe(`nicht-aufloesbar.example:${port}`);
  });

  it("bricht ab, wenn die entpackte Antwort zu groß ist", async () => {
    await expect(
      nodeTransport({
        url: new URL(`http://nicht-aufloesbar.example:${port}/gross`),
        address: "127.0.0.1",
        headers: {},
        timeoutMs: 5000,
        maxBytes: 100_000,
      }),
    ).rejects.toMatchObject({ code: "TOO_LARGE" });
  });
});
