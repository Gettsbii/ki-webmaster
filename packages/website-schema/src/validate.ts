import type { z } from "zod";
import { contrastRatio, WCAG_AA_NORMAL } from "./contrast";
import type { LinkTarget } from "./sections";
import { type SiteModel, SiteModelSchema } from "./site";

export type IssuePath = (string | number)[];

export interface ValidationIssue {
  code: string;
  message: string;
  path: IssuePath;
}

export type SiteValidationResult =
  | { ok: true; value: SiteModel; warnings: ValidationIssue[] }
  | { ok: false; errors: ValidationIssue[]; warnings: ValidationIssue[] };

function fromZod(error: z.ZodError): ValidationIssue[] {
  return error.issues.map((issue) => ({
    code: "SCHEMA_INVALID",
    message: issue.message,
    path: issue.path.map((p) => (typeof p === "symbol" ? String(p) : p)),
  }));
}

/**
 * Prüft ein beliebiges Objekt gegen `SiteModel` v1.
 *
 * Fehler (blockierend): Schemaverstöße, doppelte Kennungen/Pfade, ungültige Verweise auf Seiten oder Assets.
 * Warnungen (nicht blockierend): zu geringer Farbkontrast, fehlende Rechtstexte.
 */
export function validateSite(input: unknown): SiteValidationResult {
  const parsed = SiteModelSchema.safeParse(input);
  if (!parsed.success) return { ok: false, errors: fromZod(parsed.error), warnings: [] };

  const site = parsed.data;
  const errors = [...checkIdentifiers(site), ...checkReferences(site)];
  const warnings = [...checkContrast(site), ...checkLegal(site)];
  return errors.length > 0 ? { ok: false, errors, warnings } : { ok: true, value: site, warnings };
}

function checkIdentifiers(site: SiteModel): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const dup = (seen: Set<string>, id: string, path: IssuePath, what: string) => {
    if (seen.has(id)) issues.push({ code: "DUPLICATE_ID", message: `${what} „${id}“ ist doppelt vergeben`, path });
    seen.add(id);
  };

  const pageIds = new Set<string>();
  const slugs = new Set<string>();
  const sectionIds = new Set<string>();
  site.pages.forEach((page, pi) => {
    dup(pageIds, page.id, ["pages", pi, "id"], "Seitenkennung");
    if (slugs.has(page.slug)) {
      issues.push({
        code: "DUPLICATE_SLUG",
        message: `Seitenpfad „${page.slug}“ ist doppelt`,
        path: ["pages", pi, "slug"],
      });
    }
    slugs.add(page.slug);
    if (pi === 0 && page.slug !== "") {
      issues.push({
        code: "HOME_SLUG",
        message: "Die erste Seite (Startseite) muss den leeren Pfad haben",
        path: ["pages", 0, "slug"],
      });
    }
    if (pi > 0 && page.slug === "") {
      issues.push({
        code: "HOME_SLUG",
        message: "Nur die Startseite darf den leeren Pfad haben",
        path: ["pages", pi, "slug"],
      });
    }
    page.sections.forEach((section, si) => {
      dup(sectionIds, section.id, ["pages", pi, "sections", si, "id"], "Abschnittskennung");
      if ("items" in section) {
        const itemIds = new Set<string>();
        section.items.forEach((item, ii) => {
          dup(itemIds, item.id, ["pages", pi, "sections", si, "items", ii, "id"], "Eintragskennung");
        });
      }
    });
  });

  const assetIds = new Set<string>();
  site.assets.forEach((asset, ai) => {
    dup(assetIds, asset.id, ["assets", ai, "id"], "Asset-Kennung");
  });
  return issues;
}

function checkReferences(site: SiteModel): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const pageIds = new Set(site.pages.map((p) => p.id));
  const assetIds = new Set(site.assets.map((a) => a.id));

  const page = (id: string, path: IssuePath) => {
    if (!pageIds.has(id)) issues.push({ code: "UNKNOWN_PAGE", message: `Seite „${id}“ existiert nicht`, path });
  };
  const asset = (id: string | undefined, path: IssuePath) => {
    if (id !== undefined && !assetIds.has(id)) {
      issues.push({ code: "UNKNOWN_ASSET", message: `Bild „${id}“ existiert nicht`, path });
    }
  };
  const link = (target: LinkTarget | undefined, path: IssuePath) => {
    if (target?.kind === "page") page(target.pageId, [...path, "pageId"]);
  };

  site.navigation.items.forEach((item, i) => {
    page(item.pageId, ["navigation", "items", i, "pageId"]);
  });
  asset(site.meta.logoAssetId, ["meta", "logoAssetId"]);

  site.pages.forEach((p, pi) => {
    p.sections.forEach((s, si) => {
      const at: IssuePath = ["pages", pi, "sections", si];
      switch (s.type) {
        case "hero":
          asset(s.imageAssetId, [...at, "imageAssetId"]);
          link(s.cta?.target, [...at, "cta", "target"]);
          break;
        case "cta":
          link(s.button.target, [...at, "button", "target"]);
          break;
        case "gallery":
          s.items.forEach((item, ii) => {
            asset(item.assetId, [...at, "items", ii, "assetId"]);
          });
          break;
        case "team":
          s.items.forEach((item, ii) => {
            asset(item.photoAssetId, [...at, "items", ii, "photoAssetId"]);
          });
          break;
        default:
          break;
      }
    });
  });
  return issues;
}

function checkContrast(site: SiteModel): ValidationIssue[] {
  const { colors } = site.theme;
  const pairs: [keyof typeof colors, keyof typeof colors][] = [
    ["text", "background"],
    ["text", "surface"],
  ];
  return pairs
    .filter(([fg, bg]) => contrastRatio(colors[fg], colors[bg]) < WCAG_AA_NORMAL)
    .map(([fg, bg]) => ({
      code: "LOW_CONTRAST",
      message: `Kontrast zwischen „${fg}“ und „${bg}“ liegt unter ${WCAG_AA_NORMAL}:1 (WCAG AA)`,
      path: ["theme", "colors", fg],
    }));
}

function checkLegal(site: SiteModel): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  if (site.business.legal.imprint.value === null) {
    issues.push({
      code: "LEGAL_MISSING",
      message: "Impressum fehlt – bitte vor einer Veröffentlichung ergänzen",
      path: ["business", "legal", "imprint"],
    });
  }
  if (site.business.legal.privacyPolicy.value === null) {
    issues.push({
      code: "LEGAL_MISSING",
      message: "Datenschutzerklärung fehlt – bitte vor einer Veröffentlichung ergänzen",
      path: ["business", "legal", "privacyPolicy"],
    });
  }
  return issues;
}
