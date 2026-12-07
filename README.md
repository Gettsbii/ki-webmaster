# KI-Webmaster

SaaS-Webanwendung (Arbeitstitel): bestehende Webseite per URL importieren, mit KI einen modernen, strukturierten Entwurf erzeugen, bearbeiten, als statische Webseite exportieren und später per Sprache pflegen.

> **Stand:** Planungs- und Dokumentationsphase. Noch kein lauffähiger Code. Siehe [`docs/PROJECT_STATUS.md`](docs/PROJECT_STATUS.md).

## Einstieg

- Arbeitsanweisung für Entwicklungssitzungen: [`CLAUDE.md`](CLAUDE.md)
- Produkt: [`docs/PRODUCT.md`](docs/PRODUCT.md)
- Architektur: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) · Entscheidungen: [`docs/DECISIONS.md`](docs/DECISIONS.md)
- Datenmodell: [`docs/DATA_MODEL.md`](docs/DATA_MODEL.md) · Schnittstellen: [`docs/API.md`](docs/API.md)
- Backlog: [`docs/FEATURES.md`](docs/FEATURES.md) · Roadmap: [`docs/ROADMAP.md`](docs/ROADMAP.md)
- Sicherheit: [`docs/SECURITY.md`](docs/SECURITY.md) · Tests: [`docs/TESTING.md`](docs/TESTING.md)

## Struktur

```
apps/web/                  Next.js-SaaS-App
packages/website-schema/   Webseitenmodell (Zod), Änderungsoperationen
packages/website-renderer/ Modell -> statische Webseite
packages/crawler/          sicherer Import
packages/ai/               Claude-Anbindung
packages/database/         Supabase-Zugriff
packages/deployment/       Hosting (Phase 7)
supabase/  tests/  scripts/  docs/
```

## Voraussetzungen (geplant)

Node.js 22 LTS, pnpm 10, Docker (für lokale Supabase ab Meilenstein M3).
