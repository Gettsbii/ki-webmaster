# PROJECT_STATUS.md – Aktueller Projektstand

**Stand:** 2026-12-07 · **Phase:** 1 (Projektfundament) · **Meilenstein:** M1 abgeschlossen bis auf CI

## Tatsächlicher Stand

- Architektur und MVP-Plan von Jens am 2026-12-07 **freigegeben** (ADR-001 bis ADR-013 angenommen).
- GitHub-Repository `Gettsbii/ki-webmaster` (privat) angelegt. **Push steht noch aus:** Die Claude GitHub App ist für das Repository noch nicht freigegeben; bis dahin liegt der Stand lokal in der Cloud-Sitzung und als Sicherung in den Projektdateien.
- Monorepo-Grundgerüst lauffähig:
  - pnpm-Workspaces, TypeScript 7 strict (`tsconfig.base.json`), Vitest 5, Biome 2 (Lint + Format).
  - `apps/web`: Next.js 16.5, React 19.3, Tailwind CSS 4.3, shadcn/ui (Button, Card, Badge, Alert). Seiten: Startseite, `/projekte` (sichtbar als „In Entwicklung“ gekennzeichnet, keine Attrappe), 404-Seite, Fehlerseite. Deutsch, Sprunglink „Zum Inhalt“.
  - `pnpm typecheck`, `pnpm lint`, `pnpm test` (2 Tests), `pnpm build` sind grün.
- Pakete unter `packages/` enthalten weiterhin nur ihre README (noch kein Code).
- Alle Funktionen F-001–F-084: Status `offen` (Schritt 1 ist Infrastruktur, keine Backlog-Funktion).

## Zuletzt abgeschlossen

- Entwicklungsschritt 1: Monorepo- und Next.js-Grundgerüst (ROADMAP M1, Punkte 1 und 2).
- Neue Entscheidungen: ADR-014 (TypeScript 7 + Biome), ADR-015 (shadcn-Komponenten aus offiziellem Repository).

## Offene Entscheidungen / Aufgaben für Jens

1. Claude GitHub App für `ki-webmaster` freigeben, damit gepusht werden kann.
2. Später: Anthropic-API-Schlüssel (ab M4), Cloud-Konten Supabase/Vercel/Inngest, konkrete Tariflimits, Steuerbehandlung, Datenübermittlung an KI-Anbieter, Hosting-Anbieter, Sprach-zu-Text-Dienst.

## Bekannte Probleme / Hinweise

- shadcn-Registry ist aus der Cloud-Umgebung nicht erreichbar (ADR-015); neue Komponenten werden aus dem shadcn-Repository übernommen.
- CI-Workflow (ROADMAP M1, Punkt 3) folgt nach dem ersten Push.
- Rechtliche Themen (Urheberrecht importierter Inhalte, Pflichtangaben) siehe `docs/SECURITY.md` §3.

## Nächste konkrete Schritte

1. **Push + CI:** nach Freigabe der GitHub App pushen und GitHub-Actions-Workflow (typecheck, lint, test, build) anlegen.
2. **`website-schema` v1 (M2):** Zod-Schemas für `SiteModel` und `ChangeOperation`, `validateSite`, `applyChanges`, Faktenregel, drei fiktive Fixtures, vollständige Unit-Tests.
3. **`website-renderer` Grundversion (M2):** HTML-Builder mit Escaping, Theme-CSS, sechs Basisabschnitte, Skript `pnpm render:fixture`, Snapshot-Tests.
