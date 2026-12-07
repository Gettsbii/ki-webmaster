import { z } from "zod";
import { IdSchema } from "./primitives";
import {
  ITEM_ASSET_FIELDS,
  ITEM_FACT_FIELDS,
  ITEM_TEXT_FIELDS,
  isListSectionType,
  SECTION_ASSET_FIELDS,
  SECTION_TEXT_FIELDS,
  type Section,
  SectionSchema,
} from "./sections";
import { BUSINESS_FACT_FIELDS, PageSchema, type SiteModel } from "./site";
import { FontIdSchema, ThemeColorsSchema, ThemeSchema } from "./theme";
import { type ValidationIssue, validateSite } from "./validate";

// ---------------------------------------------------------------------------
// Schema der Änderungsoperationen
// ---------------------------------------------------------------------------

const SectionRef = { pageId: IdSchema, sectionId: IdSchema };
const ItemRef = { ...SectionRef, itemId: IdSchema };

const TextTargetSchema = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("site"), field: z.enum(["siteName", "description"]) }),
  z.strictObject({
    kind: z.literal("page"),
    pageId: IdSchema,
    field: z.enum(["title", "seo.title", "seo.description"]),
  }),
  z.strictObject({ kind: z.literal("navigation"), pageId: IdSchema }),
  z.strictObject({ kind: z.literal("section"), ...SectionRef, field: z.string() }),
  z.strictObject({ kind: z.literal("item"), ...ItemRef, field: z.string() }),
]);

const FactTargetSchema = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("business"), field: z.enum(BUSINESS_FACT_FIELDS) }),
  z.strictObject({ kind: z.literal("item"), ...ItemRef, field: z.string() }),
]);

const AssetTargetSchema = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("logo") }),
  z.strictObject({ kind: z.literal("section"), ...SectionRef }),
  z.strictObject({ kind: z.literal("item"), ...ItemRef }),
]);

export const ChangeOperationSchema = z.discriminatedUnion("op", [
  /** Textfeld setzen; `null` entfernt ein optionales Feld. */
  z.strictObject({ op: z.literal("text.set"), target: TextTargetSchema, value: z.string().nullable() }),
  /** Faktenangabe setzen (nur Benutzer); `null` markiert die Angabe als fehlend. */
  z.strictObject({ op: z.literal("fact.set"), target: FactTargetSchema, value: z.unknown() }),
  z.strictObject({ op: z.literal("theme.setColors"), colors: ThemeColorsSchema.partial() }),
  z.strictObject({
    op: z.literal("theme.setFonts"),
    fonts: z.strictObject({ heading: FontIdSchema, body: FontIdSchema }).partial(),
  }),
  z.strictObject({ op: z.literal("theme.setLayoutVariant"), variant: ThemeSchema.shape.layoutVariant }),
  z.strictObject({ op: z.literal("theme.setRadius"), radius: ThemeSchema.shape.radius }),
  z.strictObject({ op: z.literal("section.add"), pageId: IdSchema, index: z.int().min(0), section: SectionSchema }),
  z.strictObject({ op: z.literal("section.remove"), ...SectionRef }),
  z.strictObject({ op: z.literal("section.move"), ...SectionRef, toIndex: z.int().min(0) }),
  z.strictObject({ op: z.literal("section.setVariant"), ...SectionRef, variant: z.string() }),
  /** Eintrag in einem Listenabschnitt; Inhalt wird mit dem Gesamtmodell validiert. */
  z.strictObject({
    op: z.literal("item.add"),
    ...SectionRef,
    index: z.int().min(0),
    item: z.record(z.string(), z.unknown()),
  }),
  z.strictObject({ op: z.literal("item.remove"), ...ItemRef }),
  z.strictObject({ op: z.literal("item.move"), ...ItemRef, toIndex: z.int().min(0) }),
  /** Bild austauschen; `null` entfernt ein optionales Bild. */
  z.strictObject({ op: z.literal("asset.replace"), target: AssetTargetSchema, assetId: IdSchema.nullable() }),
  z.strictObject({
    op: z.literal("page.add"),
    page: PageSchema,
    index: z.int().min(1).optional(),
    navigationLabel: z.string().trim().min(1).max(200).optional(),
  }),
  z.strictObject({ op: z.literal("page.remove"), pageId: IdSchema }),
]);
export type ChangeOperation = z.infer<typeof ChangeOperationSchema>;

export type ChangeActor = "user" | "ai";

export interface ChangeError {
  code: string;
  message: string;
  /** Index der fehlgeschlagenen Operation; fehlt bei Fehlern der abschließenden Gesamtvalidierung. */
  opIndex?: number;
  path?: (string | number)[];
}

export type ApplyChangesResult =
  | { ok: true; value: SiteModel; warnings: ValidationIssue[] }
  | { ok: false; errors: ChangeError[] };

// ---------------------------------------------------------------------------
// Anwendung
// ---------------------------------------------------------------------------

class OpError extends Error {
  constructor(
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

/**
 * Wendet Änderungsoperationen atomar an: Entweder gelingen alle Operationen und das Ergebnis besteht
 * `validateSite`, oder es wird nichts geändert und die Fehler werden zurückgegeben.
 * Die Eingabe wird nie verändert.
 *
 * Für `actor: "ai"` gilt die Faktenregel: keine `fact.set`-Operationen, und neu hinzugefügte Inhalte
 * dürfen nur fehlende (leere) Fakten enthalten.
 */
export function applyChanges(site: SiteModel, operations: unknown[], ctx: { actor: ChangeActor }): ApplyChangesResult {
  const draft = structuredClone(site);
  const errors: ChangeError[] = [];

  operations.forEach((raw, opIndex) => {
    const parsed = ChangeOperationSchema.safeParse(raw);
    if (!parsed.success) {
      errors.push({
        code: "INVALID_OPERATION",
        message: parsed.error.issues.map((i) => i.message).join("; "),
        opIndex,
      });
      return;
    }
    try {
      applyOne(draft, parsed.data, ctx.actor);
    } catch (e) {
      if (e instanceof OpError) errors.push({ code: e.code, message: e.message, opIndex });
      else throw e;
    }
  });
  if (errors.length > 0) return { ok: false, errors };

  const result = validateSite(draft);
  if (!result.ok) {
    return { ok: false, errors: result.errors.map((e) => ({ code: e.code, message: e.message, path: e.path })) };
  }
  return { ok: true, value: result.value, warnings: result.warnings };
}

function applyOne(site: SiteModel, op: ChangeOperation, actor: ChangeActor): void {
  switch (op.op) {
    case "text.set":
      setText(site, op.target, op.value);
      return;
    case "fact.set":
      if (actor === "ai") throw new OpError("AI_FACT_FORBIDDEN", "Die KI darf keine Faktenangaben ändern");
      setFact(site, op.target, op.value);
      return;
    case "theme.setColors":
      Object.assign(site.theme.colors, stripUndefined(op.colors));
      return;
    case "theme.setFonts":
      Object.assign(site.theme.fonts, stripUndefined(op.fonts));
      return;
    case "theme.setLayoutVariant":
      site.theme.layoutVariant = op.variant;
      return;
    case "theme.setRadius":
      site.theme.radius = op.radius;
      return;
    case "section.add": {
      if (actor === "ai") assertNoFacts(op.section);
      const page = findPage(site, op.pageId);
      if (op.index > page.sections.length) throw new OpError("INDEX_OUT_OF_RANGE", "Position außerhalb der Seite");
      page.sections.splice(op.index, 0, op.section);
      return;
    }
    case "section.remove": {
      const page = findPage(site, op.pageId);
      page.sections.splice(sectionIndex(page.sections, op.sectionId), 1);
      return;
    }
    case "section.move": {
      const page = findPage(site, op.pageId);
      const [section] = page.sections.splice(sectionIndex(page.sections, op.sectionId), 1);
      if (!section || op.toIndex > page.sections.length) {
        throw new OpError("INDEX_OUT_OF_RANGE", "Zielposition außerhalb der Seite");
      }
      page.sections.splice(op.toIndex, 0, section);
      return;
    }
    case "section.setVariant": {
      const section = findSection(site, op.pageId, op.sectionId);
      (section as { variant: string }).variant = op.variant;
      return;
    }
    case "item.add": {
      if (actor === "ai") assertNoFacts(op.item);
      const items = listItems(findSection(site, op.pageId, op.sectionId));
      if (op.index > items.length) throw new OpError("INDEX_OUT_OF_RANGE", "Position außerhalb der Liste");
      items.splice(op.index, 0, op.item);
      return;
    }
    case "item.remove": {
      const items = listItems(findSection(site, op.pageId, op.sectionId));
      items.splice(itemIndex(items, op.itemId), 1);
      return;
    }
    case "item.move": {
      const items = listItems(findSection(site, op.pageId, op.sectionId));
      const [item] = items.splice(itemIndex(items, op.itemId), 1);
      if (op.toIndex > items.length) throw new OpError("INDEX_OUT_OF_RANGE", "Zielposition außerhalb der Liste");
      items.splice(op.toIndex, 0, item);
      return;
    }
    case "asset.replace":
      replaceAsset(site, op.target, op.assetId);
      return;
    case "page.add": {
      if (actor === "ai") assertNoFacts(op.page);
      const index = op.index ?? site.pages.length;
      if (index > site.pages.length) throw new OpError("INDEX_OUT_OF_RANGE", "Position außerhalb der Seitenliste");
      site.pages.splice(index, 0, op.page);
      if (op.navigationLabel !== undefined) {
        site.navigation.items.push({ label: op.navigationLabel, pageId: op.page.id });
      }
      return;
    }
    case "page.remove": {
      const index = site.pages.findIndex((p) => p.id === op.pageId);
      if (index === -1) throw new OpError("UNKNOWN_PAGE", `Seite „${op.pageId}“ existiert nicht`);
      if (index === 0) throw new OpError("HOME_PAGE_REQUIRED", "Die Startseite kann nicht entfernt werden");
      site.pages.splice(index, 1);
      site.navigation.items = site.navigation.items.filter((n) => n.pageId !== op.pageId);
      return;
    }
  }
}

// ---------------------------------------------------------------------------
// Hilfsfunktionen
// ---------------------------------------------------------------------------

type Obj = Record<string, unknown>;

function stripUndefined<T extends object>(value: T): Partial<T> {
  return Object.fromEntries(Object.entries(value).filter(([, v]) => v !== undefined)) as Partial<T>;
}

function findPage(site: SiteModel, pageId: string) {
  const page = site.pages.find((p) => p.id === pageId);
  if (!page) throw new OpError("UNKNOWN_PAGE", `Seite „${pageId}“ existiert nicht`);
  return page;
}

function sectionIndex(sections: Section[], sectionId: string): number {
  const index = sections.findIndex((s) => s.id === sectionId);
  if (index === -1) throw new OpError("UNKNOWN_SECTION", `Abschnitt „${sectionId}“ existiert nicht`);
  return index;
}

function findSection(site: SiteModel, pageId: string, sectionId: string): Section {
  const page = findPage(site, pageId);
  return page.sections[sectionIndex(page.sections, sectionId)] as Section;
}

function listItems(section: Section): unknown[] {
  if (!isListSectionType(section.type) || !("items" in section)) {
    throw new OpError("NOT_A_LIST", `Abschnitt „${section.id}“ hat keine Einträge`);
  }
  return section.items as unknown[];
}

function itemIndex(items: unknown[], itemId: string): number {
  const index = items.findIndex((i) => (i as Obj).id === itemId);
  if (index === -1) throw new OpError("UNKNOWN_ITEM", `Eintrag „${itemId}“ existiert nicht`);
  return index;
}

function findItem(site: SiteModel, pageId: string, sectionId: string, itemId: string) {
  const section = findSection(site, pageId, sectionId);
  const items = listItems(section);
  return { section, item: items[itemIndex(items, itemId)] as Obj };
}

/** Setzt `field` (ggf. mit Punkt verschachtelt) in `obj`; `null` entfernt das Feld. */
function setPath(obj: Obj, field: string, value: unknown): void {
  const parts = field.split(".");
  const last = parts.pop() as string;
  let parent: Obj = obj;
  for (const part of parts) {
    const next = parent[part];
    if (typeof next !== "object" || next === null) {
      throw new OpError("UNKNOWN_FIELD", `Feld „${field}“ ist nicht vorhanden`);
    }
    parent = next as Obj;
  }
  if (value === null) delete parent[last];
  else parent[last] = value;
}

function setText(site: SiteModel, target: z.infer<typeof TextTargetSchema>, value: string | null): void {
  switch (target.kind) {
    case "site":
      setPath(site.meta as Obj, target.field, value);
      return;
    case "page":
      setPath(findPage(site, target.pageId) as Obj, target.field, value);
      return;
    case "navigation": {
      const item = site.navigation.items.find((n) => n.pageId === target.pageId);
      if (!item) throw new OpError("UNKNOWN_NAVIGATION", `Kein Menüeintrag für Seite „${target.pageId}“`);
      if (value === null) throw new OpError("REQUIRED_FIELD", "Menüeintrag braucht eine Bezeichnung");
      item.label = value;
      return;
    }
    case "section": {
      const section = findSection(site, target.pageId, target.sectionId);
      if (!SECTION_TEXT_FIELDS[section.type].includes(target.field)) {
        throw new OpError("NOT_A_TEXT_FIELD", `„${target.field}“ ist kein Textfeld von „${section.type}“`);
      }
      setPath(section as Obj, target.field, value);
      return;
    }
    case "item": {
      const { section, item } = findItem(site, target.pageId, target.sectionId, target.itemId);
      const allowed = isListSectionType(section.type) ? ITEM_TEXT_FIELDS[section.type] : [];
      if (!allowed.includes(target.field)) {
        throw new OpError(
          "NOT_A_TEXT_FIELD",
          `„${target.field}“ ist kein Textfeld eines Eintrags von „${section.type}“`,
        );
      }
      setPath(item, target.field, value);
      return;
    }
  }
}

function setFact(site: SiteModel, target: z.infer<typeof FactTargetSchema>, value: unknown): void {
  const fact =
    value === null
      ? { value: null, provenance: { source: "missing" as const }, needsReview: false }
      : { value, provenance: { source: "user" as const }, needsReview: false };

  if (target.kind === "business") {
    const container = (
      target.field === "imprint" || target.field === "privacyPolicy" ? site.business.legal : site.business
    ) as Obj;
    container[target.field] = fact;
    return;
  }
  const { section, item } = findItem(site, target.pageId, target.sectionId, target.itemId);
  const allowed = isListSectionType(section.type) ? ITEM_FACT_FIELDS[section.type] : [];
  if (!allowed.includes(target.field)) {
    throw new OpError(
      "NOT_A_FACT_FIELD",
      `„${target.field}“ ist keine Faktenangabe eines Eintrags von „${section.type}“`,
    );
  }
  item[target.field] = fact;
}

function replaceAsset(site: SiteModel, target: z.infer<typeof AssetTargetSchema>, assetId: string | null): void {
  if (target.kind === "logo") {
    setPath(site.meta as Obj, "logoAssetId", assetId);
    return;
  }
  if (target.kind === "section") {
    const section = findSection(site, target.pageId, target.sectionId);
    const field = SECTION_ASSET_FIELDS[section.type];
    if (!field) throw new OpError("NO_ASSET_FIELD", `Abschnitt „${section.type}“ hat kein Bild`);
    setPath(section as Obj, field, assetId);
    return;
  }
  const { section, item } = findItem(site, target.pageId, target.sectionId, target.itemId);
  const field = isListSectionType(section.type) ? ITEM_ASSET_FIELDS[section.type] : undefined;
  if (!field) throw new OpError("NO_ASSET_FIELD", `Einträge von „${section.type}“ haben kein Bild`);
  setPath(item, field, assetId);
}

/** Wirft, wenn `value` eine Faktenangabe mit Wert enthält (Faktenregel für KI-Operationen). */
function assertNoFacts(value: unknown): void {
  if (Array.isArray(value)) {
    for (const v of value) assertNoFacts(v);
    return;
  }
  if (typeof value !== "object" || value === null) return;
  const obj = value as Obj;
  const provenance = obj.provenance as Obj | undefined;
  if (provenance && typeof provenance === "object" && "needsReview" in obj) {
    if (provenance.source !== "missing" || obj.value !== null) {
      throw new OpError("AI_FACT_FORBIDDEN", "Von der KI hinzugefügte Inhalte dürfen keine Faktenangaben enthalten");
    }
    return;
  }
  for (const v of Object.values(obj)) assertNoFacts(v);
}
