# PROJECT_STATUS.md – Aktueller Projektstand

**Stand:** 2026-12-07 · **Phase:** 4 vorgezogen (Rendering-Grundlagen) · **Meilenstein:** M1 und M1b (App-Rahmen) abgeschlossen, M2 in Arbeit

## Tatsächlicher Stand

- Architektur und MVP-Plan von Jens am 2026-12-07 **freigegeben** (ADR-001 bis ADR-013 angenommen).
- GitHub-Repository `Gettsbii/ki-webmaster` (privat), Branch `main`, gepusht. CI-Workflow `.github/workflows/ci.yml` (lint, typecheck, test, build).
- Monorepo-Grundgerüst lauffähig:
  - pnpm-Workspaces, TypeScript 7 strict (`tsconfig.base.json`), Vitest 5, Biome 2 (Lint + Format).
  - `apps/web`: Next.js 16.5, React 19.3, Tailwind CSS 4.3, shadcn/ui (Button, Card, Badge, Alert). Seiten: Startseite, `/projekte` (sichtbar als „In Entwicklung“ gekennzeichnet, keine Attrappe), 404-Seite, Fehlerseite. Deutsch, Sprunglink „Zum Inhalt“.
  - `pnpm typecheck`, `pnpm lint`, `pnpm test` (128 Tests), `pnpm build` sind grün.
- `packages/website-schema` v1 implementiert: Zod-Schemas für `SiteModel` (10 Abschnittstypen, Fakten mit Herkunft, Theme mit kuratierten Schriften), `validateSite`, `applyChanges` (16 Operationen, atomar, Faktenregel für KI), `migrateSite`, `sectionCatalog`, Kontrastberechnung. 45 Unit-Tests.
- Drei fiktive Modell-Fixtures unter `packages/website-schema/fixtures/` (Verein, DJ, Handwerk), importierbar über `@kiw/website-schema/fixtures`.
- **App-Rahmen (ADR-016):** Landingpage mit geprüfter URL-Eingabe; Arbeitsbereich `/arbeitsbereich` mit Schritten Import → Entwurf → Bearbeiten → Export, Vorschau-Frame (Mobil/Tablet/Desktop, Seitennavigation). Import-Fortschritt und KI-Entwurf sind sichtbar als Demo gekennzeichnet; Bearbeiten (Farben, Schriften, Ecken, Texte, Rückgängig) läuft echt über `applyChanges`, ohne Speicherung. Vorschau zeigt seit 2026-12-07 die echte Renderer-Ausgabe. Screenshots: Projektdateien `vorschau/`.
- Übrige Pakete unter `packages/` enthalten weiterhin nur ihre README.
- Alle Funktionen F-001–F-084: Status `offen` (Schritt 1 ist Infrastruktur, keine Backlog-Funktion).

## Zuletzt abgeschlossen

- Abruf per Adresse (ADR-021, Wunsch von Jens, lokal auf seinem Computer): `POST /api/import` (Crawler) und `POST /api/ai` (Plan, Kontaktdaten, Seiten, Änderungswünsche über die Anthropic-API). Arbeitsbereich: „Webseite einlesen und Plan erstellen“, gelesene Seiten im Plan sichtbar, Text einfügen bleibt als Ausweg. Anleitung: `docs/LOKAL_STARTEN.md`. Echter Abruf fremder Seiten und echte Claude-Aufrufe sind aus der Cloud-Umgebung nicht testbar (kein DNS, kein Schlüssel); geprüft mit Unit-Tests und simulierten Antworten.
- Neues Design (ADR-020, Wunsch von Jens), danach dunkles Premium-Design: Aurora-Verläufe, leuchtendes Eingabefeld für Adresse und Wünsche, 3D-Produktansicht, Bento-Raster, Beispiele nur als kleine Links. Arbeitsbereich als Baukasten: Assistent links, große Live-Vorschau rechts, Chat für Änderungswünsche (`proposeChanges`, F-040 in Arbeit), Wünsche fließen in Plan und Seiten ein. Noch offen: Vorab-Prüfung von KI-Änderungen (F-041), automatischer Abruf per URL (Server).
- `@kiw/crawler` (40 Tests): SSRF-sicherer Abruf, Extraktion, robots.txt, bis 5 Seiten mit Priorität Kontakt/Impressum/Leistungen. Noch nicht in der App verdrahtet: braucht einen Server (Jens: später). Dann liefert `crawlSite(...).combinedText` den Text, den heute der Benutzer einfügt.
- Sichtbare mehrstufige KI-Erstellung (Wunsch von Jens, 2026-12-07): Claude erstellt zuerst einen Plan (Zusammenfassung, Gefundenes, Fehlendes, Gestaltung, Seiten zum An-/Abwählen); nach Freigabe arbeitet eine Aufgabenliste Kontaktdaten, jede Seite, Faktenabgleich und Gestaltung ab, die Vorschau wächst live mit. `@kiw/ai`: `createPlan`, `extractBusiness`, `generatePage`, `assembleDraft`. Automatischer Abruf per URL: Jens hat entschieden, den Server später einzurichten.
- Echte KI-Generierung in der Vorschau (ADR-019): Text der alten Seite einfügen → Claude erstellt Entwurf → Faktenabgleich gegen den Text → Renderer. Paket `@kiw/ai` mit 10 Tests. Artefakt deklariert die Fähigkeit `sample`.
- Startseite: Bereich „Beispiele ansehen“ (auch im Kopfmenü) öffnet die drei fiktiven Beispielseiten direkt im Arbeitsbereich (`/arbeitsbereich?beispiel=verein|dj|handwerk`).
- `website-renderer` (ADR-018): alle 10 Abschnittstypen mit Varianten, Theme → CSS, Rechtstexte als eigene Seiten, Exportprüfung; 10 Tests. Arbeitsbereich und Startseite zeigen die echte Renderer-Ausgabe im iframe. Startseite optisch überarbeitet.
- Klickbare Vorschau als privates Claude-Artefakt „KI-Webmaster – Vorschau“ (ADR-017): `pnpm --filter @kiw/web build:preview`, danach neu veröffentlichen. Commits bleiben lokal, bis Jens einen Stand freigibt.
- App-Rahmen (ROADMAP M1b).
- Entwicklungsschritt 2: `website-schema` v1 (ROADMAP M2, Punkt 1).
- Entwicklungsschritt 1: Monorepo- und Next.js-Grundgerüst, CI (ROADMAP M1).
- Neue Entscheidungen: ADR-014 (TypeScript 7 + Biome), ADR-015 (shadcn-Komponenten aus offiziellem Repository).

## Offene Entscheidungen / Aufgaben für Jens

1. Später: Anthropic-API-Schlüssel (ab M4), Cloud-Konten Supabase/Vercel/Inngest, konkrete Tariflimits, Steuerbehandlung, Datenübermittlung an KI-Anbieter, Hosting-Anbieter, Sprach-zu-Text-Dienst.

## Bekannte Probleme / Hinweise

- shadcn-Registry ist aus der Cloud-Umgebung nicht erreichbar (ADR-015); neue Komponenten werden aus dem shadcn-Repository übernommen.
- Rechtliche Themen (Urheberrecht importierter Inhalte, Pflichtangaben) siehe `docs/SECURITY.md` §3.

## Nächste konkrete Schritte

1. Rückmeldung von Jens zur KI-Generierung mit einer echten alten Webseite einarbeiten (Qualität der Texte und Gestaltung).
2. Bearbeiten erweitern (Abschnitte hinzufügen/verschieben, Texte aller Abschnitte), Layoutvariante wählbar.
3. ZIP-Export mit `renderSite` + `verifyStaticSite` (im Artefakt über die `downloads`-Fähigkeit möglich).

## Hinweise für die nächste Sitzung

- Fakten-Herkunft kennt bewusst keine „KI“-Quelle; beim Renderer im Produktionsmodus fehlende Fakten ausblenden, in der Vorschau sichtbar markieren.
- Schriften (`FONT_IDS`) müssen im Renderer lokal eingebettet werden (keine Font-CDNs); Lizenzdateien mitliefern.
