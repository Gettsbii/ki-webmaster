# CLAUDE.md – Arbeitsanweisung für Claude-Code-Sitzungen

Dieses Dokument ist die dauerhafte Arbeitsanweisung für alle Entwicklungssitzungen am Projekt **KI-Webmaster**. Es hat Vorrang vor allgemeinen Gewohnheiten. Bei Widerspruch zu einer ausdrücklichen Anweisung des Auftraggebers (Jens) gilt dessen Anweisung; der Widerspruch wird anschließend hier korrigiert.

## 1. Projektziel in einem Satz

SaaS-Webanwendung, mit der Vereine, Musiker, DJs, Handwerksbetriebe und Kleinstunternehmen ihre bestehende Webseite per URL importieren, daraus mit KI einen modernen Entwurf erhalten, ihn bearbeiten, als statische Webseite exportieren und später per Sprache weiterpflegen.

Produktversprechen: „Alte Webseite eingeben, modernen Entwurf erhalten und die neue Webseite später einfach per Sprache weiterentwickeln.“

Details: `docs/PRODUCT.md`.

## 2. Pflichtablauf zu Beginn jeder Sitzung

1. Diese Datei lesen.
2. `docs/PROJECT_STATUS.md` lesen (aktueller Stand, nächste Schritte, bekannte Probleme).
3. Relevante Abschnitte in `docs/FEATURES.md` und `docs/ROADMAP.md` prüfen.
4. Vorhandenen Code untersuchen, **bevor** etwas geändert wird.
5. Den nächsten sinnvollen Arbeitsschritt vorschlagen und Umfang vereinbaren.
6. Nur den vereinbarten Umfang umsetzen.
7. Passende Tests ausführen.
8. Betroffene Dokumentation aktualisieren (siehe Abschnitt 7).
9. `docs/PROJECT_STATUS.md` aktualisieren.
10. Abgeschlossene und offene Arbeiten zusammenfassen.

## 3. Architekturprinzipien (verbindlich)

1. **Modell statt Code.** Die KI erzeugt ausschließlich ein strukturiertes, versioniertes Webseitenmodell (`SiteModel`, Paket `website-schema`). Eine eigene, deterministische Rendering-Engine (`website-renderer`) erzeugt daraus HTML/CSS. Die KI erzeugt **keinen** Anwendungs- oder Seitencode.
2. **Änderungen sind Operationen.** Jede Änderung am Modell – Editor, KI-Textwunsch, später Sprache – wird als Liste typisierter `ChangeOperation`s ausgedrückt und über `applyChanges()` angewendet. Keine Vollgenerierung für gewöhnliche Inhaltsänderungen.
3. **Alles wird validiert.** KI-Ausgaben, Importdaten und Benutzereingaben werden mit Zod-Schemas validiert, bevor sie gespeichert oder gerendert werden.
4. **Keine erfundenen Fakten.** Kontaktdaten, Termine, Preise, Personen, Impressum/Datenschutz dürfen nur aus dem Import oder vom Benutzer stammen. Jedes Faktenfeld trägt eine Herkunft (`provenance`); KI-Herkunft ist für Faktenfelder unzulässig und wird von der Validierung abgelehnt.
5. **Ein Renderer für Vorschau und Export.** Vorschau und ZIP-Export nutzen dieselbe Rendering-Funktion. Die exportierte Seite ist reines HTML/CSS (+ minimales optionales JS) und läuft ohne die SaaS-App.
6. **Mandantentrennung in der Datenbank.** Jede fachliche Tabelle hat eine `organization_id`; Zugriff wird über Supabase Row-Level Security erzwungen, nicht nur im Anwendungscode.
7. **Geheimnisse nur serverseitig.** API-Schlüssel (Anthropic, Supabase Service Role, Stripe) niemals im Client-Bundle, niemals in Logs.
8. **Lange Arbeiten laufen als Jobs.** Import, Generierung, Export laufen als Hintergrundjobs mit persistiertem Status.
9. **Pakete sind framework-arm.** `website-schema`, `website-renderer`, `crawler`, `ai` hängen nicht von Next.js ab und sind isoliert testbar.

Details und Begründungen: `docs/ARCHITECTURE.md`, `docs/DECISIONS.md`.

## 4. Repository-Aufbau

```
apps/web/                 Next.js-SaaS-App (UI, Route Handler, Server Actions, Job-Endpunkt)
packages/website-schema/  Zod-Schemas für SiteModel, ChangeOperation, Validierung, applyChanges, Migrationen
packages/website-renderer/ SiteModel -> statische Dateien (HTML/CSS/Assets), Exportprüfung
packages/crawler/         Sicherer Abruf (SSRF-Schutz), Extraktion, ImportResult
packages/ai/              Claude-Anbindung, Prompts, Generierung, Änderungsvorschläge, Kostenerfassung
packages/database/        Supabase-Clients, generierte Typen, Repository-Funktionen
packages/deployment/      (Phase 7) Abstraktion für Hosting-Anbieter
supabase/                 Migrationen, RLS-Policies, Seed-Daten (nur Testdaten)
tests/                    Paketübergreifende Integrations- und E2E-Tests, Fixtures
scripts/                  Entwickler-Skripte
docs/                     Projektdokumentation
```

Hinweis: Ein separates `packages/ui` wurde bewusst nicht angelegt (siehe ADR-005 in `docs/DECISIONS.md`).

## 5. Wichtige Befehle

Verfügbar:

```
pnpm install            Abhängigkeiten installieren
pnpm dev                SaaS-App lokal starten (apps/web, http://localhost:3000)
pnpm typecheck          TypeScript-Prüfung aller Pakete (TypeScript 7, tsc)
pnpm lint               Linting + Formatprüfung (Biome)
pnpm format             Formatierung anwenden (Biome)
pnpm test               Unit-Tests (Vitest)
pnpm build              Produktions-Build
pnpm dev mit apps/web/.env.local       Abruf per Adresse und Claude lokal (ADR-021, docs/LOKAL_STARTEN.md)
pnpm --filter @kiw/web build:preview   Statische Vorschau (apps/web/preview-dist) für das Claude-Artefakt, siehe ADR-017
```

Geplant (noch nicht eingerichtet):

```
pnpm test:e2e           End-to-End-Tests (Playwright) – ab M3
supabase start          Lokale Supabase-Instanz (Docker) – ab M3
supabase db reset       Lokale DB neu aufsetzen inkl. Migrationen und Seed – ab M3
```

Hinweise: shadcn/ui-Komponenten liegen in `apps/web/components/ui` und werden nicht von Biome formatiert (Originalstand). Die shadcn-Registry ist aus der Cloud-Entwicklungsumgebung nicht erreichbar; Komponenten wurden aus dem offiziellen Repository `shadcn-ui/ui` (Stil new-york-v4) übernommen.

## 6. Konventionen

- **Sprache:** Dokumentation, UI-Texte und Commit-Nachrichten auf Deutsch. Code-Bezeichner (Variablen, Funktionen, Typen, Tabellen) auf Englisch.
- **TypeScript:** `strict: true`, kein `any` ohne begründeten Kommentar, keine stillen `as`-Casts auf externe Daten – stattdessen Zod-Parsing.
- **Lint/Format:** Biome (ersetzt ESLint + Prettier, siehe ADR-014).
- **Paketmanager:** pnpm-Workspaces. Neue Abhängigkeiten nur mit Begründung; vor der Installation aktuelle Dokumentation und Kompatibilität prüfen und in `docs/DECISIONS.md` vermerken, wenn sie architekturrelevant sind.
- **Fehler:** Fachliche Fehler als typisierte Ergebnisse (`{ ok: false, error: { code, message } }`), nicht als ungefangene Exceptions über Paketgrenzen. Benutzermeldungen verständlich und auf Deutsch.
- **Mocks:** Jede Mock- oder Platzhalterfunktion wird im Code mit `// MOCK:` kommentiert, in der UI sichtbar gekennzeichnet (z. B. Badge „Demo“) und in `docs/FEATURES.md` mit Status `Mock` geführt. Keine Platzhalter, die wie fertige Funktionen wirken.
- **Tests:** Jede abgeschlossene Funktion hat Tests. Kein Test wird übersprungen oder deaktiviert, um grün zu werden.
- **Commits:** Ein Commit je abgeschlossenem, nachvollziehbarem Arbeitsschritt. Format: `<bereich>: <was> (F-xxx)`, z. B. `crawler: SSRF-Schutz für URL-Abruf (F-017)`.
- **Keine Änderungen außerhalb des Projektverzeichnisses.**
- **Vorschau und Push (ADR-017):** Nach jedem Schritt die Vorschau neu bauen und das Artefakt „KI-Webmaster – Vorschau“ aktualisieren. Commits lokal halten; nach GitHub pushen erst, wenn Jens den Stand freigibt.

## 7. Dokumentationspflicht

| Wenn sich ändert …                         | dann aktualisieren                     |
|-------------------------------------------|----------------------------------------|
| Status einer Funktion                     | `docs/FEATURES.md`                     |
| Architektur, Datenfluss, Paketgrenzen     | `docs/ARCHITECTURE.md`                 |
| Tabellen, RLS, Rollen                     | `docs/DATA_MODEL.md` + Migration       |
| Route Handler, Server Actions, Paket-APIs | `docs/API.md`                          |
| Technische Grundsatzentscheidung          | `docs/DECISIONS.md` (neue ADR)         |
| Sicherheitsrelevantes                     | `docs/SECURITY.md`                     |
| Teststrategie, neue Testarten             | `docs/TESTING.md`                      |
| Reihenfolge, Meilensteine                 | `docs/ROADMAP.md`                      |
| Jede Sitzung                              | `docs/PROJECT_STATUS.md`               |

**Eine Funktion gilt erst als `erledigt`, wenn alle Akzeptanzkriterien erfüllt und die zugehörigen Tests grün sind.** Die Dokumentation beschreibt den tatsächlichen Stand, nicht den geplanten.

## 8. Rückfragepflicht

Vor folgenden Schritten immer Jens fragen:

- Sicherheitsrelevante Entscheidungen (Auth-Konfiguration, RLS-Lockerungen, Umgang mit Fremdinhalten, Datenweitergabe an Dritte).
- Kostenpflichtige Dienste oder Tarife (Supabase-Projekt, Vercel-Plan, Anthropic-Kontingente, Stripe, Hosting-Anbieter, Sprach-zu-Text-Dienst).
- Schwer umkehrbare Schritte (Remote-Repository anlegen, Push, Produktivdeployment, Datenlöschung, Domain-Änderungen).
- Abweichungen von der freigegebenen Architektur oder vom vereinbarten Umfang.

## 9. Aktueller Stand

Siehe `docs/PROJECT_STATUS.md`. Kurz: Schema, Renderer, KI-Erstellung, Crawler und Premium-Oberfläche stehen; Abruf per Adresse läuft lokal bei Jens (ADR-021).
