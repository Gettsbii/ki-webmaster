# API.md – Interne und externe Schnittstellen

> Status: **Entwurf.** Noch nichts implementiert. Signaturen werden bei Umsetzung präzisiert; Abweichungen hier nachtragen.

## 1. Gemeinsame Typen

```ts
type Result<T, E> = { ok: true; value: T } | { ok: false; error: E };
interface AppError { code: string; message: string; details?: unknown }   // message: deutsch, benutzertauglich
```

## 2. Paket-Schnittstellen

### 2.1 `@kiw/website-schema`

```ts
export const SiteModelSchema: z.ZodType<SiteModel>;
export const ChangeOperationSchema: z.ZodType<ChangeOperation>;
export const CURRENT_SCHEMA_VERSION = 1;

validateSite(input: unknown): Result<SiteModel, ValidationIssue[]>
  // Zod + Faktenregel (keine 'ai_text'-Herkunft in Fact-Feldern) + Referenzen (pageId, assetId) + Kontrastwarnungen
applyChanges(site: SiteModel, ops: ChangeOperation[], ctx: { actor: 'user' | 'ai' }):
  Result<SiteModel, ChangeError[]>          // rein, atomar; actor 'ai' darf kein fact.set
migrateSite(input: unknown): Result<SiteModel, MigrationError>   // ältere schemaVersion -> aktuelle
siteModelJsonSchema(): JSONSchema           // für Structured Outputs der KI
sectionCatalog(): SectionDescriptor[]       // erlaubte Abschnittstypen + Varianten + Branchen-Empfehlungen
```

### 2.2 `@kiw/website-renderer`

```ts
interface StaticFile { path: string; contentType: string; body: string | Uint8Array }
interface RenderOptions {
  mode: 'preview' | 'production';     // preview: fehlende Fakten sichtbar markiert; production: ausgeblendet
  assetResolver: (assetId: string) => { path: string; body?: Uint8Array } ;
  baseUrl?: string;                    // für sitemap.xml/canonical, optional
}
renderSite(site: SiteModel, opts: RenderOptions): StaticFile[]
renderPage(site: SiteModel, pageId: string, opts: RenderOptions): StaticFile   // für Vorschau einzelner Seiten
verifyStaticSite(files: StaticFile[], opts?: { forbiddenHosts: string[] }): ExportCheckReport
interface ExportCheckReport { ok: boolean; errors: CheckIssue[]; warnings: CheckIssue[] }
```

### 2.3 `@kiw/crawler`

```ts
interface CrawlOptions { maxPages: number /* ≤5 */; pageTimeoutMs: number; totalTimeoutMs: number;
                         maxBytesPerPage: number; userAgent: string; respectRobotsTxt: true }
assertSafeUrl(url: string): Promise<Result<SafeTarget, ImportError>>    // inkl. DNS-Auflösung
safeFetch(target: SafeTarget, opts): Promise<Result<FetchedResource, ImportError>>
crawlSite(url: string, opts: CrawlOptions, onProgress?: (p: CrawlProgress) => void):
  Promise<Result<ImportResult, ImportError>>
extractPage(html: string, pageUrl: string): ExtractedPage
detectIndustry(pages: ExtractedPage[]): { value: Industry; confidence: number; signals: string[] }
```

Fehlercodes (Auszug): `IMPORT_INVALID_URL`, `IMPORT_BLOCKED_ADDRESS`, `IMPORT_DNS_FAILED`, `IMPORT_TIMEOUT`, `IMPORT_TOO_LARGE`, `IMPORT_NOT_HTML`, `IMPORT_HTTP_ERROR`, `IMPORT_ROBOTS_DISALLOWED`, `IMPORT_TOO_MANY_REDIRECTS`.

### 2.4 `@kiw/ai`

```ts
interface AiCallUsage { model: string; inputTokens: number; outputTokens: number; cacheReadTokens: number; costMicroUsd: number }
generateSiteModel(input: { importResult: ImportResult; industry: Industry; locale: 'de' }):
  Promise<Result<{ site: SiteModel; usage: AiCallUsage[]; repairs: number }, AiError>>
classifyRequest(input: { instruction: string; site: SiteModel }):
  Promise<Result<{ kind: 'standard' | 'complex' | 'unclear'; reason: string; usage: AiCallUsage }, AiError>>
proposeChanges(input: { instruction: string; site: SiteModel; scope?: { pageId?: string; sectionIds?: string[] } }):
  Promise<Result<{ operations: ChangeOperation[]; summary: string; usage: AiCallUsage[] }, AiError>>
interface Transcriber { transcribe(audio: Blob | Uint8Array, opts: { language: 'de' }): Promise<Result<string, AiError>> }  // Phase 8
```

Fehlercodes: `AI_NOT_CONFIGURED`, `AI_RATE_LIMITED`, `AI_SCHEMA_INVALID`, `AI_REFUSED`, `AI_TIMEOUT`, `AI_LIMIT_EXCEEDED`.

### 2.5 `@kiw/database`

```ts
createBrowserClient(), createServerClient(cookies), createServiceClient()   // Service-Client nur serverseitig
// Repository-Funktionen, z. B.:
projects.list(orgId), projects.create(orgId, input), siteVersions.create(...), jobs.update(...)
usage.reserve(orgId, kind) / usage.commit(...) / usage.release(...)          // F-072 atomar
```

### 2.6 `@kiw/deployment` (Phase 7)

```ts
interface DeploymentProvider {
  deploy(input: { projectId: string; files: StaticFile[] }): Promise<Result<{ deploymentId: string; url: string }, DeployError>>;
  status(deploymentId: string): Promise<Result<DeploymentStatus, DeployError>>;
  rollback(projectId: string, deploymentId: string): Promise<Result<void, DeployError>>;
  addDomain(projectId: string, hostname: string): Promise<Result<DnsInstructions, DeployError>>;
}
```

## 3. Web-App: Server Actions (UI-Mutationen)

Alle prüfen Sitzung, Organisationsrolle und Eingaben (Zod) serverseitig.

| Action | Eingabe | Wirkung | Funktion |
|---|---|---|---|
| `createProject` | name, sourceUrl? | Projekt anlegen | F-009 |
| `startImport` | projectId, url | Limitprüfung, Job + Event `import.requested` | F-016/F-017 |
| `confirmImportRights` | importId | Rechtebestätigung speichern | F-023 |
| `setIndustry` | importId, industry | Korrektur der Branche | F-021 |
| `startGeneration` | projectId | Limitprüfung, Event `generate.requested` | F-025 |
| `saveEditorChanges` | projectId, baseVersionId, ops[] | `applyChanges` (actor user) → neue Version | F-034–F-039 |
| `requestAiChange` | projectId, baseVersionId, instruction | Event `change.requested` | F-040 |
| `resolveChangeRequest` | changeRequestId, accept: boolean | bei accept neue Version | F-041 |
| `restoreVersion` | projectId, versionId | neue Version (restore) | F-015 |
| `startExport` | projectId, versionId | Event `export.requested` | F-058 |

Konflikte: Weicht `baseVersionId` von `current_version_id` ab, wird mit `VERSION_CONFLICT` abgelehnt.

## 4. Web-App: Route Handler

| Methode/Pfad | Zweck | Schutz |
|---|---|---|
| `GET /preview/[projectId]/[versionId]/[...path]` | gerenderte Vorschau-Datei | Sitzung + Mitgliedschaft, CSP, `noindex` |
| `POST /api/render-preview` | ungespeichertes Modell rendern (Live-Vorschau) | Sitzung, Größenlimit, Validierung |
| `GET /api/jobs/[jobId]` | Jobstatus (Polling) | Sitzung + Mitgliedschaft |
| `GET /api/exports/[exportId]/download` | Weiterleitung auf signierte Storage-URL | Sitzung + Mitgliedschaft (+ Kauf ab Phase 6) |
| `POST /api/inngest` | Inngest-Endpunkt | Inngest-Signaturprüfung |
| `POST /api/stripe/webhook` (Ph6) | Zahlungsereignisse | Stripe-Signatur, Idempotenz |
| `GET /auth/callback` | Supabase-Auth-Rückleitung | – |

## 5. Hintergrundjobs (Inngest-Events)

| Event | Daten | Schritte |
|---|---|---|
| `import.requested` | jobId, importId, url | prüfen → abrufen (je Seite ein Schritt) → extrahieren → speichern |
| `generate.requested` | jobId, projectId, importId | Limit reservieren → KI → validieren/reparieren → Version speichern → Nutzung buchen |
| `change.requested` | jobId, changeRequestId | klassifizieren → Operationen vorschlagen → `applyChanges` testen → Vorschlag speichern |
| `export.requested` | jobId, exportId | rendern → Assets laden → prüfen → ZIP → Storage |
| `deploy.requested` (Ph7) | jobId, deploymentId | rendern → Provider deploy → Status |

## 6. Externe Schnittstellen

| Dienst | Zweck | Zugriff |
|---|---|---|
| Anthropic Messages API | Generierung, Änderungen, Klassifikation | serverseitig, `ANTHROPIC_API_KEY` |
| Supabase (Auth, Postgres, Storage) | Daten | Anon-Key im Client (RLS), Service-Role nur Server |
| Inngest | Jobs | Signing-/Event-Key serverseitig |
| Fremde Webseiten | Import | nur über `crawler.safeFetch` |
| Stripe (Ph6) | Zahlungen | serverseitig + Webhook |
| Hosting-Anbieter (Ph7) | Veröffentlichung | über `DeploymentProvider` |
