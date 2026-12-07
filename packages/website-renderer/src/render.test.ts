import { applyChanges, type SiteModel } from "@kiw/website-schema";
import { FIXTURE_NAMES, loadFixture } from "@kiw/website-schema/fixtures";
import { describe, expect, it } from "vitest";
import { renderPreviewDocument, renderSite, verifyStaticSite } from "./index";

const html = (files: ReturnType<typeof renderSite>, path: string) =>
  String(files.find((f) => f.path === path)?.body ?? "");

describe("renderSite", () => {
  it.each(FIXTURE_NAMES)("erzeugt für %s eine geprüfte statische Seite", (name) => {
    const site = loadFixture(name);
    const files = renderSite(site, { mode: "production" });
    expect(files.map((f) => f.path)).toContain("index.html");
    expect(files.map((f) => f.path)).toContain("styles.css");
    expect(files.filter((f) => f.path.endsWith(".html")).length).toBeGreaterThanOrEqual(site.pages.length);
    const report = verifyStaticSite(files);
    expect(report.errors).toEqual([]);
  });

  it("ist deterministisch", () => {
    const site = loadFixture("dj");
    expect(renderSite(site, { mode: "production" })).toEqual(renderSite(site, { mode: "production" }));
  });

  it("markiert fehlende Fakten nur in der Vorschau", () => {
    const site = loadFixture("verein"); // Impressum und Datenschutz fehlen
    const preview = html(renderSite(site, { mode: "preview" }), "index.html");
    const prod = html(renderSite(site, { mode: "production" }), "index.html");
    expect(preview).toContain("Impressum fehlt");
    expect(prod).not.toContain("kiw-missing");
    expect(prod).not.toContain("kiw-review");
    expect(renderSite(site, { mode: "production" }).map((f) => f.path)).not.toContain("impressum.html");
  });

  it("erzeugt Rechtstexte, wenn sie vorhanden sind", () => {
    const files = renderSite(loadFixture("handwerk"), { mode: "production" });
    expect(files.map((f) => f.path)).toEqual(expect.arrayContaining(["impressum.html", "datenschutz.html"]));
  });

  it("escapt Benutzertexte", () => {
    const site = loadFixture("verein");
    const result = applyChanges(
      site,
      [{ op: "text.set", target: { kind: "site", field: "siteName" }, value: '<script>alert("x")</script>' }],
      {
        actor: "user",
      },
    );
    if (!result.ok) throw new Error(JSON.stringify(result.errors));
    const out = html(renderSite(result.value, { mode: "production" }), "index.html");
    expect(out).not.toContain("<script>");
    expect(out).toContain("&lt;script&gt;");
  });

  it("verwendet Bilder aus dem assetResolver", () => {
    const site: SiteModel = loadFixture("handwerk");
    const files = renderSite(site, { mode: "production", assetResolver: (id) => ({ src: `assets/${id}.jpg` }) });
    expect(files.some((f) => String(f.body).includes('src="assets/'))).toBe(true);
  });
});

describe("renderPreviewDocument", () => {
  it("bettet das Stylesheet ein", () => {
    const site = loadFixture("verein");
    const doc = renderPreviewDocument(site, site.pages[0]?.id ?? "", { mode: "preview" });
    expect(doc).toContain("<style>");
    expect(doc).not.toContain('href="styles.css"');
  });
});

describe("verifyStaticSite", () => {
  it("meldet Skripte, Fremdressourcen und kaputte Links", () => {
    const report = verifyStaticSite([
      {
        path: "index.html",
        contentType: "text/html",
        body: '<title>x</title><script></script><img src="https://cdn.example/x.png"><a href="fehlt.html">x</a>',
      },
    ]);
    expect(report.errors.map((e) => e.code).sort()).toEqual(["BROKEN_LINK", "EXTERNAL_RESOURCE", "SCRIPT_FOUND"]);
  });
});
