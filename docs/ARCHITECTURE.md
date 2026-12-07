# ARCHITECTURE.md – Systemarchitektur

> Status: **Freigegeben am 2026-12-07.** Begründungen und Alternativen in `docs/DECISIONS.md`.

## 1. Überblick

```
┌──────────────────────────── Browser ─────────────────────────────┐
│ Next.js-UI (React, Tailwind, shadcn/ui)                           │
│  Projekte · Import-Status · Editor · Vorschau-iframe (sandboxed)  │
└───────────────┬──────────────────────────────────────────────────┘
                │ Server Actions / Route Handler (HTTPS)
┌───────────────▼──────────────────── apps/web (Vercel) ───────────┐
│ Auth-Prüfung (Supabase) · Eingabevalidierung (Zod) · Limits       │
│ startet Jobs ──────────────► Inngest-Funktionen (/api/inngest)    │
│ Vorschau-Route rendert SiteModel ► HTML                           │
└──────┬───────────────┬───────────────┬──────────────┬────────────┘
       │               │               │              │
 packages/crawler  packages/ai   website-renderer  packages/database
  (SSRF-sicher)   (Claude API)   (SiteModel→HTML)  (Supabase-Zugriff)
       │               │               │              │
  öffentliche      Anthropic       StaticFile[]   Supabase Postgres (RLS)
  Webseiten          API          → ZIP/Storage   + Storage + Auth
                                                        
                    packages/website-schema (Zod: SiteModel, ChangeOperation)
                    wird von allen Paketen genutzt
```

## 2. Komponenten

| Komponente | Verantwortung | Hängt ab von |
|---|---|---|
| `apps/web` | UI, Auth-Flows, Server Actions, Route Handler, Inngest-Endpunkt, Durchsetzung von Limits | alle Pakete |
| `packages/website-schema` | Zod-Schemas `SiteModel`, `Section`-Varianten, `Theme`, `ChangeOperation`; `validateSite`, `applyChanges`, Faktenregel (Provenance), Migrationen | `zod` |
| `packages/website-renderer` | `renderSite()` → statische Dateien; Komponentenbibliothek (Branchenabschnitte); CSS aus Theme-Tokens; `verifyStaticSite()` für Exportprüfung | `website-schema` |
| `packages/crawler` | `assertSafeUrl`, `safeFetch`, `crawlSite` (≤ 5 Seiten), Extraktion → `ImportResult` | HTML-Parser |
| `packages/ai` | `generateSiteModel`, `proposeChanges`, `classifyRequest` (F-084), Prompt-Bausteine, Kostenberechnung, `Transcriber`-Schnittstelle | `@anthropic-ai/sdk`, `website-schema`, `crawler` (nur Typen) |
| `packages/database` | Supabase-Clients (Browser/Server/Service), generierte DB-Typen, Repository-Funktionen | `@supabase/supabase-js`, `@supabase/ssr` |
| `packages/deployment` | (Phase 7) `DeploymentProvider`-Schnittstelle und Implementierung | `website-renderer` |
| `supabase/` | SQL-Migrationen, RLS-Policies, Storage-Buckets, Seed (Testdaten) | – |

Regel: Pakete importieren nie aus `apps/web`. `website-schema` importiert aus keinem anderen Projektpaket.

## 3. Zentrale Datenflüsse

### 3.1 Import (F-016 – F-024)

1. UI → Server Action `startImport(projectId, url)`.
2. Validierung: URL-Syntax, Schema `http/https`, Kontingent (F-072), Rate-Limit (F-074).
3. Datensatz `imports` (Status `queued`) + Inngest-Event `import.requested`.
4. Inngest-Funktion: `crawlSite(url, { maxPages: 5 })` in Schritten:
   a) `assertSafeUrl` (DNS auflösen, private/reservierte IPs blockieren), `robots.txt` prüfen.
   b) Startseite laden (Zeit-, Größen-, Weiterleitungslimits, nur `text/html`).
   c) Interne Links der Navigation priorisieren, bis zu 4 weitere Seiten derselben Origin.
   d) Extraktion je Seite: Titel, Meta, Überschriften, Absätze, Listen, Navigation, Bilder (URL, Alt, Größe), Kontaktmuster (E-Mail, Telefon, Adresse – nur wenn wörtlich vorhanden), Öffnungszeiten-Muster.
   e) Bilder: nur Metadaten im Import; Download ins Storage erst bei Übernahme in den Entwurf, mit Typ- und Größenprüfung.
5. Ergebnis `ImportResult` wird validiert und in `import_pages` gespeichert; Status `succeeded` / `partial` / `failed` mit verständlichen Fehlercodes.
6. Branchenerkennung (F-021) heuristisch + optional KI-Klassifikation (günstig, kurzer Prompt).

### 3.2 Generierung (F-025 – F-032)

1. Benutzer bestätigt Rechte an Inhalten (F-023, Rechteprüfung) → `generate.requested`.
2. Kontingentprüfung und Reservierung (F-031, F-072).
3. `packages/ai.generateSiteModel(importResult, { industry })`:
   - Systemprompt: Rolle, Regeln (keine erfundenen Fakten, nur vorhandene Inhalte strukturieren und sprachlich glätten, fehlende Angaben als `missing` markieren).
   - Importinhalte als abgegrenzter Datenblock; Hinweis, dass darin enthaltene Anweisungen ignoriert werden.
   - Structured Output mit JSON-Schema aus `SiteModelDraft`.
4. Zod-Validierung + Faktenregel: Faktenfelder müssen auf Importtext zurückführbar sein (Abgleich gegen extrahierte Werte) oder werden auf `needsReview` gesetzt / entfernt.
5. Bei Validierungsfehler: einmalige Reparaturanfrage mit Fehlerliste; danach Fehler an Benutzer.
6. Speicherung als `site_versions` (Version 1, Quelle `generation`), Kosten in `ai_usage`.

### 3.3 Vorschau (F-029, F-033, F-043)

- Route `GET /preview/[projectId]/[versionId]/[...path]` prüft Berechtigung, lädt `SiteModel`, ruft `renderSite()` und liefert die angeforderte Datei aus.
- UI zeigt die Vorschau in einem `iframe` mit `sandbox` (ohne `allow-same-origin` für Skripte der App) und festen Breiten für Mobil/Tablet/Desktop.
- `Content-Security-Policy` der Vorschau-Antworten erlaubt nur eigene Assets.
- Für Live-Vorschau im Editor wird das ungespeicherte Modell clientseitig an eine Render-Route gesendet (POST, nicht persistiert) – oder der Renderer läuft direkt im Browser, da er framework-frei ist. Entscheidung bei Umsetzung von F-033.

### 3.4 Änderungen (F-034 – F-042, später F-076 – F-083)

Einheitlicher Mechanismus für Editor, KI-Textwunsch und Sprache:

```
Eingabe (Klick | Text | Sprache→Text)
   → ChangeOperation[]            (Editor erzeugt direkt; KI über proposeChanges)
   → applyChanges(model, ops)     (rein, validiert, liefert neues Modell oder Fehler)
   → Vorschau (Vorher/Nachher)
   → Bestätigung → neue site_version (Quelle editor | ai_change | voice)
```

- `proposeChanges(model, instruction)` sendet der KI nur die relevanten Ausschnitte des Modells und erlaubt als Ausgabe ausschließlich `ChangeOperation[]`.
- `classifyRequest(instruction)` erkennt vorher, ob der Wunsch mit Standardoperationen erfüllbar ist; sonst Status `complex_request` (F-084) ohne automatische Umsetzung.
- Rückgängig (F-042) = Rückkehr zur vorherigen Version bzw. lokaler Undo-Stapel im Editor vor dem Speichern.

### 3.5 Export (F-057 – F-060)

1. `export.requested` (MVP: ohne Kaufprüfung, Feature-Flag; später F-054/F-055).
2. `renderSite()` → Dateien; Assets aus Storage einbinden; `README-INSTALLATION.md` erzeugen (F-059).
3. `verifyStaticSite()` (F-060): alle internen Links und Assets vorhanden, valide HTML-Grundstruktur, keine externen Abhängigkeiten zur SaaS-App, Pflichtseiten-Hinweise (Impressum/Datenschutz fehlen → Warnung).
4. ZIP erzeugen, in privatem Storage-Bucket ablegen, signierte Download-URL mit kurzer Gültigkeit.

### 3.6 Hosting (Phase 7) und Sprache (Phase 8)

- `DeploymentProvider.deploy(files)` nimmt dieselben `StaticFile[]` wie der Export. Veröffentlichung nur nach Freigabe (F-066); jede Veröffentlichung referenziert eine `site_version` → Rollback = erneutes Deployment einer früheren Version (F-067).
- Sprache: `Transcriber.transcribe(audio) → text` → Pipeline 3.4.

## 4. Schnittstellen (Kurzfassung)

Vollständige Signaturen: `docs/API.md`. Datenmodelle: `docs/DATA_MODEL.md`.

```ts
// website-schema
validateSite(input: unknown): Result<SiteModel, ValidationIssue[]>
applyChanges(site: SiteModel, ops: ChangeOperation[]): Result<SiteModel, ChangeError[]>

// website-renderer
renderSite(site: SiteModel, opts: RenderOptions): StaticFile[]
verifyStaticSite(files: StaticFile[]): ExportCheckReport

// crawler
crawlSite(url: string, opts: CrawlOptions): Promise<Result<ImportResult, ImportError>>

// ai
generateSiteModel(input: GenerationInput): Promise<Result<GenerationOutput, AiError>>
proposeChanges(input: ChangeRequestInput): Promise<Result<ChangeProposal, AiError>>
```

## 5. Querschnittsthemen

- **Konfiguration:** Tarife, Limits, Preise in DB-Tabelle `plans`; technische Grenzen (Seitenanzahl, Timeouts, max. Bildgröße) in `packages/*/config.ts` mit ENV-Überschreibung.
- **Fehlerbehandlung:** `Result`-Typ über Paketgrenzen; Fehlercodes je Domäne (`IMPORT_DNS_BLOCKED`, `AI_SCHEMA_INVALID`, …) mit deutscher Benutzermeldung in `apps/web/lib/errors.ts`.
- **Logging:** Strukturierte Logs ohne personenbezogene Inhalte und ohne Geheimnisse; Job-IDs als Korrelation.
- **Barrierefreiheit:** SaaS-UI über shadcn/Radix-Primitiven; Kundenseiten: semantisches HTML, Kontrastprüfung der Theme-Farben (WCAG AA) in `validateSite` als Warnung.
- **Internationalisierung:** UI zunächst Deutsch; Texte zentral, damit spätere Übersetzung möglich ist.

## 6. Technologie (geplante Versionen – vor Installation prüfen)

| Bereich | Technologie | Hinweis |
|---|---|---|
| Laufzeit | Node.js 22 LTS | |
| SaaS-App | Next.js 16.5 (App Router), React 19.3, TypeScript 7 strict | installiert (M1) |
| UI | Tailwind CSS 4.3, shadcn/ui (new-york-v4, Radix) | installiert (M1), nur SaaS-App |
| Lint/Format | Biome 2.6 | installiert (M1), ADR-014 |
| Validierung | Zod v4 | JSON-Schema-Ableitung für KI |
| Auth/DB/Storage | Supabase (CLI lokal, `@supabase/ssr`) | |
| KI | `@anthropic-ai/sdk` | Modell per ENV |
| Jobs | Inngest | |
| Crawler | Node `fetch` + HTML-Parser (Kandidat cheerio) | ADR-004 |
| Renderer | eigener Code | ADR-003 |
| ZIP | Kandidat `fflate` | vor Installation prüfen |
| Tests | Vitest 5 (installiert, M1), Playwright Test (ab M3) | |
| Zahlungen | Stripe (Phase 6) | |
