# TESTING.md – Teststrategie

> Status: Vitest eingerichtet (M1, `vitest.config.ts` im Wurzelverzeichnis). `website-schema`: 45 Unit-Tests; `apps/web`: 12 Unit-Tests (URL-Prüfung, Hilfsfunktionen) (Validierung, Faktenregel, `applyChanges`, Atomarität, Kontrast, Katalog). RLS-, E2E- und Exporttests folgen mit M3/M6.

## 1. Grundsätze

- Jede abgeschlossene Funktion hat automatisierte Tests; eine Funktion ist erst `erledigt`, wenn diese grün sind.
- Tests sind deterministisch: keine Abhängigkeit von fremden Webseiten oder Live-KI in der Standard-Testsuite.
- Tests werden nie übersprungen oder deaktiviert, um grün zu werden.

## 2. Testebenen

| Ebene | Werkzeug | Ort | Beispiele |
|---|---|---|---|
| Unit | Vitest | `packages/*/src/**/*.test.ts` | Schema-Validierung, `applyChanges`, IP-Blocklisten, Extraktion, HTML-Escaping |
| Snapshot | Vitest | `packages/website-renderer` | gerendertes HTML je Komponente/Variante |
| Integration | Vitest | `tests/integration` | Crawler gegen lokalen Testserver; Jobs mit lokaler Supabase |
| RLS | Vitest + lokale Supabase | `tests/rls` | Benutzer A/B in zwei Organisationen, Kreuzzugriff scheitert für jede Tabelle |
| E2E | Playwright Test | `tests/e2e` | Registrierung → Import → Generierung → Bearbeitung → Export |
| Export | Playwright Test | `tests/e2e/export` | ZIP entpacken, statisch ausliefern, Navigation/Assets prüfen, ohne App |
| Barrierefreiheit | axe-core (in Playwright) | `tests/e2e/a11y` | Kundenseiten-Fixtures und SaaS-Kernseiten |
| Live-KI (optional) | Vitest, manuell | `tests/live` | nur mit `RUN_LIVE_AI=1`, kostet Geld, nicht in CI |

## 3. Testdaten

- `tests/fixtures/sites/` – fiktive Beispielwebseiten (Verein, Musiker, DJ, Handwerk, Kleinunternehmen) als statische HTML-Dateien, eindeutig als fiktiv gekennzeichnet (z. B. Domain `example.test`, Telefonnummern aus reservierten Bereichen).
- `tests/fixtures/models/` – handgeschriebene, fiktive `SiteModel`-Dateien (`verein`, `dj`, `handwerk`) – vorhanden.
- `tests/fixtures/ai/` – aufgezeichnete, geprüfte KI-Antworten (auch absichtlich ungültige) für den KI-Test-Double.
- Keine echten Personen- oder Unternehmensdaten.

## 4. Kritische Testfälle (Pflicht)

**SSRF (F-017):** jede gesperrte Adressklasse; Hostname, der auf private IP auflöst; Weiterleitung von öffentlich auf privat; IPv6/IPv4-mapped; dezimale/oktale IP-Schreibweisen; zu große Antwort; falscher Content-Type; Zeitüberschreitung.

**Schema/Faktenregel (F-032):** Faktenfeld mit KI-Herkunft wird abgelehnt; unbekannter Abschnittstyp abgelehnt; kaputte Referenz (pageId) abgelehnt; `applyChanges` mit actor `ai` und `fact.set` abgelehnt; atomare Rücknahme bei Teilfehler.

**Renderer:** Escaping (`<script>` in Text erscheint als Text); `javascript:`-URL wird verworfen; fehlende Fakten im Produktionsmodus nicht sichtbar; responsive Breiten.

**Limits (F-072):** parallele Anfragen überschreiten Limit nicht.

**Export (F-060):** fehlendes Asset → Fehler; Verweis auf SaaS-Domain → Fehler; fehlendes Impressum → Warnung.

## 5. Ausführung

Verfügbar: `pnpm test` (Unit-Tests aller Pakete). Die übrigen Befehle sind geplant:

```
pnpm test              # Unit + Snapshot + Integration ohne externe Dienste
pnpm test:rls          # benötigt laufende lokale Supabase (supabase start)
pnpm test:e2e          # Playwright, startet App und lokalen Testserver
RUN_LIVE_AI=1 pnpm test:live   # optional, kostenpflichtig
```

CI (GitHub Actions, sobald Repository existiert): typecheck, lint, test bei jedem Push; RLS- und E2E-Tests mit Supabase CLI im Workflow.
