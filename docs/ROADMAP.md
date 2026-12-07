# ROADMAP.md – Phasen, Meilensteine, Reihenfolge

> Status: **Freigegeben am 2026-12-07.** Abweichungen von der ursprünglichen Phasenliste sind in ADR-006 und ADR-007 begründet.

## 1. Gesamtphasen (Auftrag) und Zuordnung

| Phase | Inhalt | Umsetzung |
|---|---|---|
| 1 | Projektfundament | MVP M1 |
| 2 | Webseitenimport | MVP M3 |
| 3 | KI-Generierung | MVP M4 |
| 4 | Rendering und Vorschau | MVP M2 (vorgezogen) |
| 5 | Editor und ZIP-Export | MVP M5 + M6 |
| 6 | SaaS-Geschäftsfunktionen | nach MVP; Minimal-Auth bereits in M3 |
| 7 | Hosting und Veröffentlichung | nach MVP |
| 8 | Sprachgesteuerter KI-Webmaster | nach MVP; Architektur bereits vorbereitet |

## 2. MVP-Entwicklungsplan (priorisiert)

Jeder Meilenstein endet mit grünen Tests, aktualisierter Dokumentation und Commit. Die Schritte innerhalb eines Meilensteins sind etwa sitzungsgroß.

### M1 – Fundament (keine externen Konten nötig)
1. ✅ pnpm-Monorepo, TypeScript strict, gemeinsame `tsconfig`, Vitest, Lint/Format, Skripte `typecheck/test/build`.
2. ✅ Next.js-App in `apps/web` mit Tailwind und shadcn/ui-Grundlayout (Kopfzeile, leere Projektseite, Fehlerseite), deutsche Texte.
3. ✅ CI-Workflow (GitHub Actions).

**Ergebnis:** `pnpm install && pnpm typecheck && pnpm test && pnpm build` grün.

### M1b – Hochwertiger App-Rahmen (eingeschoben auf Wunsch von Jens, ADR-016)
1. ✅ Landingpage mit URL-Eingabe (Prüfung der Adresse), Abschnitte Ablauf, Zielgruppen, Grundsätze.
2. ✅ Arbeitsbereich `/arbeitsbereich` mit Schritten Import → Entwurf → Bearbeiten → Export, Vorschau-Frame mit Mobil/Tablet/Desktop.
3. ✅ Bearbeiten von Farben, Schriften, Ecken und Texten live über `applyChanges` mit Rückgängig (ohne Speicherung).
4. Import und KI-Entwurf als gekennzeichnete Demo; Export als „Geplant“.

### M2 – Website-Schema und Renderer

Vorgezogen (2026-12-07, ADR-019): KI-Entwurf aus eingefügtem Text in der Vorschau (`@kiw/ai`, `generateSiteModel`).
 (keine externen Konten, keine KI-Kosten)
1. ✅ `website-schema`: `SiteModel` v1, `ChangeOperation`, `validateSite`, `applyChanges`, Faktenregel, Fixtures (Verein, Musiker/DJ, Handwerk).
2. ✅ (2026-12-07) `website-renderer`: HTML-Builder mit Escaping, Theme → CSS, Abschnitte Hero, Text, Leistungen (F-050), Galerie (F-049), Öffnungszeiten (F-051), Kontakt (F-053), CTA, Fußzeile mit Impressum-/Datenschutz-Verweis.
3. ✅ (2026-12-07, Grundumfang) Branchenabschnitte Veranstaltungen (F-044), Team (F-046), Auftritte (F-047).
4. Skript `pnpm render:fixture <name>` → Ordner, im Browser lokal öffnbar. Vorschau-Seite in der App mit Mobil/Tablet/Desktop (F-029, F-043) auf Basis der Fixtures.

**Ergebnis:** Aus handgeschriebenen Modellen entstehen responsive Webseiten, die ohne App laufen.

### M3 – Supabase, Minimal-Auth, Projekte, Import
1. Supabase lokal (CLI/Docker), erste Migration: Organisationen, Mitglieder, Projekte, Jobs, Imports, Assets, `plans` (nur `free`), RLS + RLS-Tests.
2. Auth: F-001–F-004, F-006 (persönliche Organisation).
3. Projekte: F-009–F-011.
4. Inngest lokal, Job-Tabelle, Statusanzeige.
5. Crawler: F-017 SSRF-Schutz (zuerst, mit umfangreichen Tests), F-018–F-020, Extraktion.
6. F-021–F-024: Branche, Strukturierung, Markierungen, Rechtebestätigung, Status/Fehler-UI. Rate-Limiting F-074.

**Ergebnis:** Angemeldeter Benutzer importiert eine öffentliche Seite (≤ 5 Unterseiten) und sieht ein strukturiertes Importergebnis mit Warnungen.

### M4 – KI-Generierung
1. `packages/ai`: Client, Konfiguration, Kostenberechnung, `ai_usage` (F-030, F-073).
2. Limits F-072 (atomare Prüfung/Reservierung).
3. `generateSiteModel` mit Structured Output, Validierung und Reparaturversuch (F-025, F-032), Branchenvorlagen (F-026), Designvorschlag mit Kontrastkorrektur (F-027), Komponentenabbildung (F-028).
4. Optional F-031 (Wiederholen).

**Ergebnis:** Import → valides `SiteModel` → Vorschau.

### M5 – Editor, KI-Änderung, Versionen
1. Versionen F-014, Wiederherstellen F-015.
2. Editor: Live-Vorschau F-033, Farben F-034, Schriften F-035 (kuratierte lokale Schriften), Texte F-037, Varianten F-036, Abschnitte F-039, Rückgängig F-042.
3. KI-Änderung per Text F-040 inkl. Grunderkennung komplexer Wünsche, Prüfung vor Übernahme F-041.

**Ergebnis:** Benutzer ändert Farben, Schriften, Texte und mindestens eine KI-Änderung mit Vorschau und Bestätigung.

### M6 – Export und MVP-Abschluss
1. Produktions-Build F-057, Prüfung F-060, ZIP F-058, Anleitung F-059.
2. E2E-Test des Kernprozesses (Import gegen lokalen Testserver → Generierung mit aufgezeichneter KI-Antwort → Bearbeitung → Export → ZIP lokal öffnen).
3. Fehlermeldungen durchgehen, Barrierefreiheitsprüfung, Dokumentation vollständig.

## 3. Definition of Done – MVP

Der MVP ist fertig, wenn:

- [ ] eine öffentlich zugängliche Webseite über ihre URL importiert werden kann,
- [ ] bis zu fünf Unterseiten sicher analysiert werden,
- [ ] ein valides strukturiertes Webseitenmodell erzeugt wird,
- [ ] eine moderne, responsive Vorschau entsteht,
- [ ] der Nutzer Farben, Schriftarten und Texte ändern kann,
- [ ] mindestens eine begrenzte KI-Änderung funktioniert,
- [ ] ein vollständiger statischer ZIP-Export erzeugt wird,
- [ ] die exportierte Webseite unabhängig von der SaaS-Anwendung lokal getestet werden kann,
- [ ] Fehler verständlich angezeigt werden,
- [ ] der Kernprozess durch automatisierte Tests abgesichert ist,
- [ ] die Projektdokumentation vollständig und aktuell ist.

Zahlungen, produktives Hosting und Sprachsteuerung dürfen fehlen.

## 4. Nach dem MVP

- **Phase 6:** Teams/Rollen (F-007, F-008), Profil, Projektverwaltung (F-012, F-013), Bild-Upload (F-038), Stripe Kauf/Abo/Credits (F-054–F-056, F-069–F-071, F-075), weitere Komponenten (F-045, F-052). Vorher Entscheidungen: Steuern, konkrete Limits, AGB/Datenschutz.
- **Phase 7:** Anbieterwahl (ADR-011), F-061–F-068, Booking-Formular (F-048). Vorher: Kosten- und Datenschutzprüfung.
- **Phase 8:** Sprach-zu-Text-Anbieter (ADR-010), F-076–F-084.
- **Optional:** Playwright-Fallback-Crawler für JavaScript-Seiten (ADR-004), Astro-Entwicklerexport (ADR-003).

## 5. Externe Voraussetzungen und Zeitpunkt

| Voraussetzung | Benötigt ab | Kosten | Entscheidung |
|---|---|---|---|
| GitHub-Repository | sofort (Sicherung, CI) | i. d. R. kostenlos | Jens |
| Docker lokal (für Supabase CLI) | M3 | – | – |
| Anthropic-API-Schlüssel | M4 | nutzungsabhängig | Jens |
| Supabase-Cloud-Projekt (EU) | erstes Online-Deployment | Free/Pro | Jens |
| Vercel-Projekt | erstes Online-Deployment | Hobby/Pro (kommerziell: Pro) | Jens |
| Inngest Cloud | erstes Online-Deployment | Free/Paid | Jens |
| Stripe-Konto | Phase 6 | Gebühren je Zahlung | Jens |
| Hosting-Anbieter Kundenseiten | Phase 7 | variabel | Jens |
| Sprach-zu-Text-Dienst | Phase 8 | nutzungsabhängig | Jens |
