# DATA_MODEL.md – Datenmodell, Mandantentrennung, Berechtigungen

> Status: **Entwurf, noch nicht als Migration umgesetzt.** Spalten mit (MVP) werden im MVP angelegt; der Rest ist vorgesehen, damit spätere Phasen kein Umbau des Kerns erfordern.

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

## 6. Website-Modell (`SiteModel`, Schema v1 – Entwurf)

Definiert in `packages/website-schema` (Zod). Gespeichert in `site_versions.model`.

```ts
type Provenance =
  | { source: 'imported'; importPageId: string; excerpt?: string }
  | { source: 'user' }
  | { source: 'ai_text' }          // nur für Fließtexte/Überschriften, die KI sprachlich überarbeitet hat
  | { source: 'missing' };         // Angabe fehlt, muss vom Benutzer ergänzt werden

interface Fact<T> { value: T | null; provenance: Provenance; needsReview: boolean }
// Regel: Fact-Felder dürfen nie provenance 'ai_text' haben.

interface SiteModel {
  schemaVersion: 1;
  meta: {
    language: 'de' | string;
    siteName: string;
    industry: 'club' | 'musician' | 'dj' | 'craft' | 'small_business' | 'other';
    description?: string;
  };
  theme: {
    colors: { primary: string; secondary: string; background: string; surface: string; text: string; accent: string };
    fonts: { heading: FontId; body: FontId };   // nur aus kuratierter, lokal einbettbarer Liste
    radius: 'none' | 'sm' | 'md' | 'lg';
    layoutVariant: 'classic' | 'modern' | 'bold';
  };
  business: {
    name: Fact<string>;
    email?: Fact<string>; phone?: Fact<string>;
    address?: Fact<{ street: string; postalCode: string; city: string; country?: string }>;
    openingHours?: Fact<OpeningHours>;
    legal: { imprint: Fact<string>; privacyPolicy: Fact<string> };  // nie generiert
  };
  navigation: { items: { label: string; pageId: string }[] };
  pages: Page[];               // erste Seite = Startseite (slug '')
  assets: AssetRef[];          // Verweise auf assets.id + Alt-Text
}

interface Page { id: string; slug: string; title: string; seo: { title: string; description?: string }; sections: Section[] }

type Section =                      // diskriminierte Union über `type`, jede mit id + variant
  | HeroSection | TextSection | ServicesSection | GallerySection | ContactSection
  | OpeningHoursSection | EventsSection | SponsorsSection | TeamSection
  | GigsSection | BookingRequestSection | ReferencesSection | CtaSection;
// Faktenhaltige Unterfelder (Termine, Preise, Personen, Kontakt) sind Fact<…>.
```

## 7. Änderungsoperationen (`ChangeOperation`, v1 – Entwurf)

```ts
type ChangeOperation =
  | { op: 'theme.setColors'; colors: Partial<Theme['colors']> }
  | { op: 'theme.setFonts'; fonts: Partial<Theme['fonts']> }
  | { op: 'theme.setLayoutVariant'; variant: Theme['layoutVariant'] }
  | { op: 'text.set'; path: TextPath; value: string }               // nur Textfelder, keine Facts
  | { op: 'fact.set'; path: FactPath; value: unknown }              // nur aus Editor/Benutzer, provenance 'user'
  | { op: 'section.add'; pageId: string; index: number; section: Section }
  | { op: 'section.remove'; pageId: string; sectionId: string }
  | { op: 'section.move'; pageId: string; sectionId: string; toIndex: number }
  | { op: 'section.setVariant'; pageId: string; sectionId: string; variant: string }
  | { op: 'asset.replace'; path: AssetPath; assetId: string }
  | { op: 'page.add'; page: Page } | { op: 'page.remove'; pageId: string };
```

- `applyChanges` ist rein und atomar: entweder alle Operationen gelingen und das Ergebnis validiert, oder es wird nichts geändert.
- Die KI darf `fact.set` **nicht** erzeugen; `applyChanges` erhält dafür den Kontext `actor: 'user' | 'ai'` und lehnt ab.
- Pfade (`TextPath` usw.) sind stabile IDs (Seiten-/Abschnitts-IDs + Feldname), keine Array-Indizes.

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
