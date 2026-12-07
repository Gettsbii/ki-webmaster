# DATA_MODEL.md – Datenmodell, Mandantentrennung, Berechtigungen

> Status: Tabellen **Entwurf, noch nicht als Migration umgesetzt**; Webseitenmodell (§6–7) **implementiert**. Spalten mit (MVP) werden im MVP angelegt; der Rest ist vorgesehen, damit spätere Phasen kein Umbau des Kerns erfordern.

## 1. Grundsätze

- Alle fachlichen Tabellen enthalten `organization_id` (Mandant). Ausnahme: `profiles` (1:1 zu `auth.users`) und globale Konfiguration (`plans`).
- Primärschlüssel `uuid` (`gen_random_uuid()`), Zeitstempel `created_at`, `updated_at` (`timestamptz`).
- RLS ist auf **allen** Tabellen im Schema `public` aktiviert. Kein Tabellenzugriff ohne Policy.
- Hilfsfunktion `is_org_member(org uuid, min_role role)` (`security definer`, `stable`) prüft Mitgliedschaft und Rolle.
- Schreibzugriffe mit Außenwirkung (Kosten, Status von Jobs, Käufe) erfolgen serverseitig mit Service-Role-Client nach expliziter Berechtigungsprüfung; Clients schreiben diese Tabellen nicht direkt.
- Modellversionen (`site_versions`) sind unveränderlich (kein UPDATE per Policy).

## 2. Rollen

| Rolle | Rechte |
|---|---|
| `owner` | alles inkl. Organisation löschen, Abrechnung, Mitglieder verwalten |
| `admin` | Mitglieder einladen/entfernen (außer owner), Projekte verwalten, veröffentlichen |
| `editor` | Projekte bearbeiten, KI-Änderungen, Export (wenn freigeschaltet) |
| `viewer` | nur lesen, Vorschau |

MVP: Jeder Benutzer erhält bei Registrierung eine persönliche Organisation mit Rolle `owner` (F-006). Mehrere Mitglieder und Rollenwechsel folgen in Phase 6 (F-007, F-008).

## 3. Tabellen

### Identität und Mandanten

| Tabelle | Wichtige Spalten | MVP |
|---|---|---|
| `profiles` | `id` (= auth.users.id), `display_name`, `locale` | ✔ |
| `organizations` | `id`, `name`, `kind` (`club`/`musician`/`dj`/`craft`/`small_business`/`other`), `created_by` | ✔ |
| `organization_members` | `organization_id`, `user_id`, `role`, PK (organization_id, user_id) | ✔ |
| `organization_invitations` | `organization_id`, `email`, `role`, `token_hash`, `expires_at`, `accepted_at` | – |

### Projekte und Versionen

| Tabelle | Wichtige Spalten | MVP |
|---|---|---|
| `projects` | `id`, `organization_id`, `name`, `source_url`, `status` (`draft`/`importing`/`import_failed`/`generating`/`ready`/`archived`), `purchase_status` (`free`/`purchased`), `current_version_id`, `deleted_at` | ✔ |
| `site_versions` | `id`, `project_id`, `organization_id`, `version_number`, `schema_version`, `model` (jsonb, validiertes `SiteModel`), `source` (`generation`/`editor`/`ai_change`/`voice`/`restore`), `parent_version_id`, `change_summary`, `created_by` | ✔ |
| `change_requests` | `id`, `project_id`, `organization_id`, `input_kind` (`text`/`voice`), `instruction`, `classification` (`standard`/`complex`), `proposed_operations` (jsonb), `status` (`pending`/`accepted`/`rejected`/`failed`/`complex_request`), `base_version_id`, `result_version_id` | ✔ (text) |

### Import

| Tabelle | Wichtige Spalten | MVP |
|---|---|---|
| `imports` | `id`, `project_id`, `organization_id`, `url`, `status` (`queued`/`running`/`succeeded`/`partial`/`failed`), `error_code`, `detected_industry`, `industry_confidence`, `rights_confirmed_at`, `rights_confirmed_by` | ✔ |
| `import_pages` | `id`, `import_id`, `organization_id`, `url`, `http_status`, `title`, `extracted` (jsonb, validiertes `ExtractedPage`), `warnings` (jsonb) | ✔ |
| `assets` | `id`, `organization_id`, `project_id`, `kind` (`image`/`logo`/`document`), `origin` (`imported`/`uploaded`), `source_url`, `storage_path`, `mime_type`, `bytes`, `width`, `height`, `alt`, `sha256`, `rights_status` (`unconfirmed`/`confirmed_by_user`) | ✔ |

### Jobs, KI-Nutzung, Export

| Tabelle | Wichtige Spalten | MVP |
|---|---|---|
| `jobs` | `id`, `organization_id`, `project_id`, `type` (`import`/`generate`/`change`/`export`/`deploy`), `status`, `progress` (0–100), `error_code`, `error_message`, `inngest_run_id`, `started_at`, `finished_at` | ✔ |
| `ai_usage` | `id`, `organization_id`, `project_id`, `job_id`, `purpose` (`generation`/`change`/`classification`), `model`, `input_tokens`, `output_tokens`, `cache_read_tokens`, `cost_micro_usd`, `credits_charged` | ✔ |
| `exports` | `id`, `organization_id`, `project_id`, `site_version_id`, `status`, `storage_path`, `bytes`, `check_report` (jsonb), `expires_at` | ✔ |

### Geschäftsfunktionen (Phase 6)

| Tabelle | Wichtige Spalten | MVP |
|---|---|---|
| `plans` | `id` (`free`, `export_once`, `sub_s`, `sub_m`, `sub_l`), `name`, `kind` (`free`/`one_time`/`subscription`), `price_cents`, `currency`, `stripe_price_id`, `limits` (jsonb: imports, generations, ai_changes, credits_monthly, …), `features` (jsonb), `active` | ✔ (nur `free`, für Limits) |
| `subscriptions` | `organization_id`, `plan_id`, `stripe_customer_id`, `stripe_subscription_id`, `status`, `current_period_end`, `cancel_at_period_end` | – |
| `purchases` | `organization_id`, `project_id`, `plan_id`, `stripe_checkout_session_id`, `amount_cents`, `status` | – |
| `credit_ledger` | `organization_id`, `delta`, `reason` (`monthly_grant`/`ai_job`/`refund`/`manual`), `ai_usage_id`, Saldo = Summe | – |
| `stripe_events` | `id` (Stripe-Event-ID, Idempotenz), `type`, `processed_at` | – |

### Hosting (Phase 7)

| Tabelle | Wichtige Spalten |
|---|---|
| `deployments` | `organization_id`, `project_id`, `site_version_id`, `provider`, `provider_deployment_id`, `status`, `url`, `approved_by`, `approved_at` |
| `domains` | `organization_id`, `project_id`, `hostname`, `verification_status`, `dns_instructions` (jsonb) |

## 4. RLS-Policies (Muster)

```sql
-- Lesen: Mitglieder der Organisation
create policy "members read projects" on projects
  for select using (is_org_member(organization_id, 'viewer'));
-- Schreiben: ab editor
create policy "editors write projects" on projects
  for update using (is_org_member(organization_id, 'editor'))
  with check (is_org_member(organization_id, 'editor'));
-- site_versions: insert ab editor, kein update/delete
-- jobs, ai_usage, exports, purchases, subscriptions, credit_ledger: nur select für Mitglieder; Schreiben nur Service-Role
```

Storage-Buckets: `imports` (privat), `assets` (privat), `exports` (privat). Pfadkonvention `{organization_id}/{project_id}/…`; Storage-Policies prüfen das erste Pfadsegment gegen `is_org_member`.

RLS wird mit eigenen Tests geprüft (zwei Organisationen, Kreuzzugriff muss scheitern) – siehe `docs/TESTING.md`.

## 5. Löschung und Datenschutz

- Projekt löschen (F-013): Soft-Delete (`deleted_at`), endgültige Löschung inkl. Storage-Dateien durch Job nach Frist (Frist mit Jens festzulegen).
- Konto löschen: Organisationen, in denen der Benutzer einziger `owner` ist, werden mitgelöscht (nach Bestätigung).
- Abrechnungsrelevante Daten (`purchases`, Rechnungsbezug) unterliegen ggf. Aufbewahrungspflichten → vor Umsetzung rechtlich klären.

---

## 6. Website-Modell (`SiteModel`, Schema v1 – implementiert)

Implementiert in `packages/website-schema` (Zod 4, `src/site.ts`, `src/sections.ts`, `src/fact.ts`, `src/theme.ts`). Gespeichert in `site_versions.model`. Alle Objekte sind „strict“: unbekannte Felder (z. B. HTML aus einer KI-Antwort) werden abgelehnt.

### 6.1 Fakten und Herkunft

```ts
type Provenance =
  | { source: 'imported'; sourceUrl: string }   // wörtlich aus der importierten Seite (http/https)
  | { source: 'user' }                           // vom Benutzer eingegeben oder bestätigt
  | { source: 'missing' };                       // Angabe fehlt
interface Fact<T> { value: T | null; provenance: Provenance; needsReview: boolean }
```

- Es gibt **keine** Herkunft „KI“ – ein erfundener Fakt ist im Modell nicht darstellbar.
- `missing` ⇔ `value === null` (wird erzwungen).
- `needsReview` markiert unsichere Funde (F-023).

Faktenfelder: alle Felder von `business` (Name, E-Mail, Telefon, Adresse, Öffnungszeiten, Impressum, Datenschutz) sowie in Einträgen: Termine (Titel, Datum, Uhrzeit, Ort), Team (Name, Funktion), Leistungen (Preis), Auftritte (Datum, Ort, Stadt, Ticketlink).

### 6.2 Aufbau

```ts
interface SiteModel {
  schemaVersion: 1;
  meta: { language: 'de' | 'de-DE' | …; siteName; industry: Industry; description?; logoAssetId? };
  theme: { colors: { primary; secondary; accent; background; surface; text };  // #rrggbb
           fonts: { heading: FontId; body: FontId };                            // kuratierte Liste (OFL/System)
           radius: 'none'|'sm'|'md'|'lg'; layoutVariant: 'classic'|'modern'|'bold' };
  business: { name; email; phone; address; openingHours; legal: { imprint; privacyPolicy } };  // alles Fact<…>
  navigation: { items: { label; pageId }[] };          // max. 12
  pages: Page[];                                       // 1–20, erste Seite = Startseite (slug '')
  assets: { id; kind: 'image'|'logo'; alt; width?; height? }[];
}
interface Page { id; slug; title; seo: { title; description? }; sections: Section[] }  // max. 30 Abschnitte
```

### 6.3 Abschnittstypen (v1)

| Typ | Varianten | Inhalte | Funktion |
|---|---|---|---|
| `hero` | centered, split, image-background | heading, subheading?, imageAssetId?, cta? | – |
| `text` | plain, highlight | heading?, body | – |
| `services` | cards, list | heading, intro?, items[title, description?, price?(Fakt)] | F-050 |
| `gallery` | grid, masonry | heading?, items[assetId, alt, caption?] | F-049 |
| `contact` | simple, split | heading, intro? – zeigt `business`-Kontakt | F-053 |
| `openingHours` | table, compact | heading – zeigt `business.openingHours` | F-051 |
| `events` | list, cards | heading, intro?, items[title, date, time?, location (Fakten), description?] | F-044 |
| `team` | grid, list | heading, intro?, items[name, role (Fakten), bio?, photoAssetId?] | F-046 |
| `gigs` | list, table | heading, items[date, venue, city?, ticketUrl? (Fakten)] | F-047 |
| `cta` | banner, card | heading, body?, button | – |

Noch nicht enthalten (spätere Erweiterung der Union, ohne Versionswechsel möglich): Sponsoren (F-045), Booking-Anfrage (F-048), Referenzprojekte (F-052).

### 6.4 Validierung (`validateSite`)

Fehler: Schemaverstöße, doppelte Kennungen (Seiten, Abschnitte site-weit, Einträge je Abschnitt, Assets), doppelte Seitenpfade, Startseitenpfad, Verweise auf unbekannte Seiten/Assets. Warnungen: Textkontrast unter 4,5:1 (`text` auf `background`/`surface`), fehlendes Impressum/Datenschutz.

## 7. Änderungsoperationen (`ChangeOperation`, v1 – implementiert)

| Operation | Wirkung | KI erlaubt |
|---|---|---|
| `text.set` (Ziel: site / page / navigation / section / item + Feld) | Textfeld setzen, `null` entfernt optionales Feld; nur Felder aus `SECTION_TEXT_FIELDS`/`ITEM_TEXT_FIELDS` | ja |
| `fact.set` (Ziel: business-Feld / item-Faktenfeld) | Fakt setzen (Herkunft `user`), `null` = fehlend | **nein** |
| `theme.setColors`, `theme.setFonts`, `theme.setLayoutVariant`, `theme.setRadius` | Design | ja |
| `section.add`, `section.remove`, `section.move`, `section.setVariant` | Abschnitte | ja (`add` nur mit leeren Fakten) |
| `item.add`, `item.remove`, `item.move` | Einträge in Listenabschnitten | ja (`add` nur mit leeren Fakten) |
| `asset.replace` (Ziel: logo / section / item) | Bild tauschen, nur vorhandene Assets | ja |
| `page.add` (optional mit Menüeintrag), `page.remove` | Seiten; Startseite nicht entfernbar | ja (`add` nur mit leeren Fakten) |

`applyChanges(site, ops, { actor })` ist rein und atomar: Eingabe wird nie verändert; entweder gelingen alle Operationen und das Ergebnis besteht `validateSite`, oder es werden Fehler (mit `opIndex`) zurückgegeben. Ziele werden über stabile IDs adressiert, nicht über Array-Positionen.

## 8. Importergebnis (`ImportResult`)

```ts
interface ImportResult {
  rootUrl: string;
  pages: ExtractedPage[];            // ≤ 5
  detectedIndustry: { value: Industry; confidence: number; signals: string[] };
  warnings: ImportWarning[];         // z. B. JS_RENDERED_CONTENT, ROBOTS_DISALLOWED, PAGE_LIMIT_REACHED
}
interface ExtractedPage {
  url: string; title: string; metaDescription?: string; lang?: string;
  headings: { level: 1|2|3|4|5|6; text: string }[];
  blocks: { kind: 'paragraph'|'list'|'table'; text: string }[];
  navigation: { label: string; href: string }[];
  images: { src: string; alt?: string; width?: number; height?: number }[];
  contacts: { emails: string[]; phones: string[]; addresses: string[] };   // nur wörtliche Funde
  openingHoursRaw?: string[];
}
```
