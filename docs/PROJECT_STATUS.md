# PROJECT_STATUS.md – Aktueller Projektstand

**Stand:** 2026-12-07 · **Phase:** 4 vorgezogen (Rendering-Grundlagen) · **Meilenstein:** M1 und M1b (App-Rahmen) abgeschlossen, M2 in Arbeit

## Tatsächlicher Stand

- Architektur und MVP-Plan von Jens am 2026-12-07 **freigegeben** (ADR-001 bis ADR-013 angenommen).
- GitHub-Repository `Gettsbii/ki-webmaster` (privat), Branch `main`, gepusht. CI-Workflow `.github/workflows/ci.yml` (lint, typecheck, test, build).
- Monorepo-Grundgerüst lauffähig:
  - pnpm-Workspaces, TypeScript 7 strict (`tsconfig.base.json`), Vitest 5, Biome 2 (Lint + Format).
  - `apps/web`: Next.js 16.5, React 19.3, Tailwind CSS 4.3, shadcn/ui (Button, Card, Badge, Alert). Seiten: Startseite, `/projekte` (sichtbar als „In Entwicklung“ gekennzeichnet, keine Attrappe), 404-Seite, Fehlerseite. Deutsch, Sprunglink „Zum Inhalt“.
  - `pnpm typecheck`, `pnpm lint`, `pnpm test` (57 Tests), `pnpm build` sind grün.
- `packages/website-schema` v1 implementiert: Zod-Schemas für `SiteModel` (10 Abschnittstypen, Fakten mit Herkunft, Theme mit kuratierten Schriften), `validateSite`, `applyChanges` (16 Operationen, atomar, Faktenregel für KI), `migrateSite`, `sectionCatalog`, Kontrastberechnung. 45 Unit-Tests.
- Drei fiktive Modell-Fixtures unter `packages/website-schema/fixtures/` (Verein, DJ, Handwerk), importierbar über `@kiw/website-schema/fixtures`.
- **App-Rahmen (ADR-016):** Landingpage mit geprüfter URL-Eingabe; Arbeitsbereich `/arbeitsbereich` mit Schritten Import → Entwurf → Bearbeiten → Export, Vorschau-Frame (Mobil/Tablet/Desktop, Seitennavigation). Import-Fortschritt und KI-Entwurf sind sichtbar als Demo gekennzeichnet; Bearbeiten (Farben, Schriften, Ecken, Texte, Rückgängig) läuft echt über `applyChanges`, ohne Speicherung. Vorschau ist eine Übergangs-Strukturvorschau bis zum Renderer. Screenshots: Projektdateien `vorschau/`.
- Übrige Pakete unter `packages/` enthalten weiterhin nur ihre README.
- Alle Funktionen F-001–F-084: Status `offen` (Schritt 1 ist Infrastruktur, keine Backlog-Funktion).

## Zuletzt abgeschlossen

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

1. **`website-renderer` Grundversion (M2), danach Strukturvorschau durch Renderer-iframe ersetzen:** HTML-Builder mit Escaping, Theme → CSS (lokale Schriften), Abschnitte Hero, Text, Leistungen, Galerie, Öffnungszeiten, Kontakt, CTA, Fußzeile mit Impressum-/Datenschutz-Verweis; Skript `pnpm render:fixture <name>`; Snapshot-Tests. Fertig, wenn eine Fixture-Seite lokal ohne App im Browser läuft.
2. **Branchenabschnitte im Renderer (M2):** Veranstaltungen (F-044), Team (F-046), Auftritte (F-047).
3. **Vorschau in der App (M2):** Vorschauseite mit Mobil/Tablet/Desktop auf Basis der Fixtures (F-029, F-043).

## Hinweise für die nächste Sitzung

- Fakten-Herkunft kennt bewusst keine „KI“-Quelle; beim Renderer im Produktionsmodus fehlende Fakten ausblenden, in der Vorschau sichtbar markieren.
- Schriften (`FONT_IDS`) müssen im Renderer lokal eingebettet werden (keine Font-CDNs); Lizenzdateien mitliefern.
