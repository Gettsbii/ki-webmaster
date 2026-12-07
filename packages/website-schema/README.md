# @kiw/website-schema

Webseitenmodell `SiteModel` (Schema v1) und Änderungsoperationen `ChangeOperation` als Zod-Schemas – die einzige Quelle der Wahrheit für KI-Ausgaben, Editor und Renderer.

**Status:** v1 implementiert und getestet (M2). Beschreibung: `docs/DATA_MODEL.md` §6–7, Schnittstellen: `docs/API.md` §2.1.

- `validateSite(input)` – Schema, Faktenregel, Kennungen, Verweise; Warnungen für Kontrast und fehlende Rechtstexte
- `applyChanges(site, ops, { actor })` – reine, atomare Anwendung von Änderungen; `actor: "ai"` darf keine Fakten setzen
- `migrateSite(input)` – Versionsprüfung (derzeit nur v1)
- `sectionCatalog()` – Abschnittstypen mit Varianten und Branchenempfehlungen

Tests: `pnpm test` im Wurzelverzeichnis; fiktive Beispielmodelle unter `fixtures/` (Export `@kiw/website-schema/fixtures`).
