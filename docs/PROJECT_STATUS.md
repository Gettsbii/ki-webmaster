# PROJECT_STATUS.md – Aktueller Projektstand

**Stand:** 2026-12-07 · **Phase:** 1 (Projektfundament) · **Meilenstein:** M1 noch nicht begonnen

## Tatsächlicher Ausgangsstand

- Lokales Git-Repository `ki-webmaster` mit Projekt- und Dokumentationsstruktur angelegt.
- **Es existiert noch kein lauffähiger Code.** Keine Abhängigkeiten installiert, keine Tests, kein Build.
- Paketverzeichnisse enthalten nur eine README mit Zweck und Status.
- Alle 84 Funktionen (F-001–F-084) haben den Status `offen`.
- Architektur und MVP-Plan sind **Vorschläge** (ADR-001 bis ADR-013, Status „vorgeschlagen“) und warten auf Freigabe durch Jens.
- Noch kein Remote-Repository (GitHub). Die Arbeitskopie liegt in einer Cloud-Sitzung und wird zusätzlich in den Projektdateien gesichert.

## Zuletzt abgeschlossen

- Anforderungsanalyse und Stack-Prüfung (Ergebnis in `docs/DECISIONS.md`, Abschnitt „Stack-Prüfung“).
- Dokumentation: CLAUDE.md, README.md, PRODUCT, ARCHITECTURE, DATA_MODEL, FEATURES, ROADMAP, DECISIONS, API, SECURITY, TESTING, PROJECT_STATUS.
- Funktions-Backlog F-001–F-084 mit Priorität, Meilenstein, Abhängigkeiten, Akzeptanzkriterien.
- Entwurf der Kernmodelle (`SiteModel`, `ChangeOperation`, `ImportResult`) und Schnittstellen.

## Offene Entscheidungen (Jens)

1. **Freigabe der Architektur**, insbesondere der Abweichungen vom vorgeschlagenen Stack:
   - eigener TypeScript-Renderer statt Astro im MVP (ADR-003),
   - schlanker eigener Crawler statt Crawlee/Playwright im MVP (ADR-004),
   - kein `packages/ui` (ADR-005),
   - Minimal-Auth bereits im MVP (ADR-006),
   - Schema/Renderer vor KI-Generierung (ADR-007).
2. **GitHub-Repository:** wo es angelegt werden soll (Konto/Organisation, privat).
3. Später: Anthropic-API-Schlüssel (ab M4), Cloud-Konten Supabase/Vercel/Inngest, konkrete Tariflimits, Steuerbehandlung, Datenübermittlung an KI-Anbieter, Hosting-Anbieter, Sprach-zu-Text-Dienst.

## Bekannte Probleme / Risiken

- Arbeitskopie in der Cloud-Sitzung ist nicht dauerhaft; ohne GitHub-Repository droht Verlust nach spätestens 30 Tagen (Sicherung in Projektdateien vorhanden).
- Rechtliche Themen (Urheberrecht importierter Inhalte, Pflichtangaben) siehe `docs/SECURITY.md` §3.

## Nächste konkrete Schritte (nach Freigabe)

1. **Monorepo-Grundgerüst (M1):** pnpm-Workspaces, TypeScript strict, Vitest, Lint/Format, Next.js 16-App mit Tailwind und shadcn/ui-Grundlayout. Fertig, wenn `pnpm typecheck`, `pnpm test`, `pnpm build` grün sind.
2. **`website-schema` v1 (M2):** Zod-Schemas für `SiteModel` und `ChangeOperation`, `validateSite`, `applyChanges`, Faktenregel, drei fiktive Fixtures, vollständige Unit-Tests.
3. **`website-renderer` Grundversion (M2):** HTML-Builder mit Escaping, Theme-CSS, sechs Basisabschnitte (Hero, Text, Leistungen, Galerie, Öffnungszeiten, Kontakt), Skript `pnpm render:fixture`, Snapshot-Tests. Fertig, wenn eine Fixture-Seite lokal ohne App im Browser läuft.
