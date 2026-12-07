# DECISIONS.md – Architekturentscheidungen (ADR)

Format je Entscheidung: Status · Datum · Kontext · Entscheidung · Begründung · Verworfene Alternativen · Folgen.

**Freigabe:** Jens hat die Architektur am 2026-12-07 wie vorgeschlagen freigegeben; ADR-001 bis ADR-013 sind damit angenommen.

Status-Werte: **vorgeschlagen** (wartet auf Freigabe durch Jens), **angenommen**, **ersetzt**, **verworfen**.

---

## Stack-Prüfung (Ausgangsanalyse, 2026-12-07)

Der vorgeschlagene Stack wurde auf Widersprüche und unnötige Komplexität geprüft. Ergebnis:

| Punkt | Befund | Vorschlag | ADR |
|---|---|---|---|
| Astro **und** Next.js | Zwei Rendering-Welten: Vorschau in der Next.js-App bräuchte React-Komponenten, Export Astro-Komponenten. Gefahr doppelter Komponenten, die auseinanderlaufen. Ein Astro-Build je Export erfordert einen vollständigen Node-Build-Prozess pro Kundenseite (langsam, schwer in Serverless-Umgebungen). | Eigener Renderer in TypeScript für Vorschau **und** Export. Astro zurückstellen. | ADR-003 |
| Crawlee + Playwright auf Vercel | Headless-Browser sprengen typische Serverless-Grenzen (Paketgröße, Laufzeit). Für ≤ 5 Seiten bringt Crawlee (Queue, Autoscaling, Proxy-Rotation) kaum Nutzen. | MVP: eigener schlanker Crawler mit `fetch` + HTML-Parser. Playwright später als optionaler Fallback in separatem Worker für JavaScript-lastige Seiten. | ADR-004 |
| `packages/ui` + shadcn/ui | shadcn/ui kopiert Komponenten in die App; bei nur einer App bringt ein eigenes UI-Paket nur Overhead. Kundenseiten-Komponenten gehören in den Renderer, nicht in `ui`. | `packages/ui` entfällt, shadcn-Komponenten in `apps/web/components/ui`. | ADR-005 |
| Authentifizierung erst in Phase 6 | Mandantentrennung per RLS setzt angemeldete Benutzer voraus. Auth nachträglich einzubauen erzwingt Umbau von Datenmodell und Tests. | Minimale Auth (F-001–F-003, persönliche Organisation) bereits im MVP; Teams, Rollen, Zahlungen bleiben in Phase 6. | ADR-006 |
| Phasen 3 (KI) vor 4 (Rendering) | Die KI braucht ein Ziel-Schema und einen Renderer, um Ergebnisse prüfbar zu machen. Renderer lässt sich mit handgeschriebenen Fixtures ohne KI-Kosten testen. | Reihenfolge im MVP: Schema + Renderer vor KI-Generierung. | ADR-007 |
| Sprachsteuerung mit „Anthropic Claude API“ | Die Claude API transkribiert keine Sprache. Für F-077 wird ein zusätzlicher Sprach-zu-Text-Dienst oder die Browser-Spracherkennung benötigt (Kosten, Datenschutz). | Architektur sieht Schnittstelle `Transcriber` vor; Anbieterwahl in Phase 8 (Rückfrage). | ADR-010 |
| Inngest | Passt (lange Jobs: Import, Generierung, Export). Lokal ist der Inngest-Dev-Server nötig. | Beibehalten, hinter schmaler Job-Schnittstelle. | ADR-008 |
| Vercel-Hosting + Supabase | Kompatibel. Datenschutz: Region EU wählen (Supabase Frankfurt, Vercel-Funktionen `fra1`). | Beibehalten; Projektanlage ist kostenrelevant → Rückfrage. | ADR-009 |
| Kundenseiten-Hoster | Noch offen („ein unterstützter Anbieter“). Durch statischen Export ist die Wahl unkritisch. | Entscheidung in Phase 7; Schnittstelle `DeploymentProvider`. | ADR-011 |

---

## ADR-001 – Monorepo mit pnpm-Workspaces

- **Status:** angenommen · **Datum:** 2026-12-07
- **Kontext:** Vorgegebene Struktur mit `apps/` und `packages/`.
- **Entscheidung:** pnpm-Workspaces, TypeScript-Projektreferenzen. Kein Turborepo/Nx zu Beginn.
- **Begründung:** Wenige Pakete, ein App-Ziel; Build-Orchestrierung lohnt erst bei spürbaren Build-Zeiten.
- **Verworfen:** Turborepo (zusätzliche Konfiguration ohne aktuellen Nutzen), npm-Workspaces (schwächere Isolation von Abhängigkeiten).
- **Folgen:** Turborepo kann später ohne Strukturänderung ergänzt werden.

## ADR-002 – Website-Modell als einzige Quelle der Wahrheit (Zod)

- **Status:** angenommen · **Datum:** 2026-12-07
- **Kontext:** Zentrales Architekturprinzip: KI erzeugt ein validiertes Modell, Renderer erzeugt die Seite.
- **Entscheidung:** `SiteModel` und `ChangeOperation` werden in `packages/website-schema` mit Zod definiert. TypeScript-Typen und das JSON-Schema für die KI-Ausgabe (Structured Outputs der Claude API) werden daraus abgeleitet. Das Modell trägt eine `schemaVersion`; Migrationen sind Funktionen `vN → vN+1`.
- **Begründung:** Eine Definition für Laufzeitvalidierung, Typen und KI-Schema verhindert Abweichungen.
- **Verworfen:** Handgeschriebenes JSON-Schema + separate Typen (doppelte Pflege); freies HTML aus der KI (nicht validierbar, Sicherheits- und Wartungsrisiko).
- **Folgen:** Jede Modelländerung erfordert Migration und Test.

## ADR-003 – Eigener TypeScript-Renderer statt Astro im MVP

- **Status:** angenommen · **Datum:** 2026-12-07
- **Kontext:** Vorschlag war Astro + eigene Komponenten. Vorschau läuft in der Next.js-App, Export soll unabhängig laufen.
- **Entscheidung:** `packages/website-renderer` enthält reine Funktionen `renderSite(model, assets) → StaticFile[]`. Komponenten sind TypeScript-Funktionen, die mit einem kleinen, eigenen HTML-Builder escapetes HTML erzeugen. CSS wird aus Design-Tokens (CSS-Variablen) und einem festen Komponenten-Stylesheet erzeugt. Vorschau = dieselben Dateien in einem sandboxed `iframe`; Export = dieselben Dateien als ZIP.
- **Begründung:** Ein Renderer für Vorschau und Export, deterministisch, in Millisekunden ohne Build-Prozess, vollständig unit-testbar, keine zusätzliche Build-Toolchain pro Kundenseite, keine Abhängigkeit vom Framework der SaaS-App.
- **Verworfen:**
  - *Astro-Build je Export:* schwerer Build pro Seite, zwei Komponentenwelten, schwierig in Serverless-Umgebungen.
  - *React `renderToStaticMarkup`:* möglich, aber koppelt Kundenseiten an React-Versionen der App; kein echter Vorteil gegenüber einem kleinen, escapenden HTML-Builder.
- **Folgen:** Astro kann später als *zusätzliches* Exportformat „Entwicklerprojekt“ angeboten werden. Komponentenbibliothek wird selbst gepflegt; Barrierefreiheit muss im Renderer sichergestellt und getestet werden.

## ADR-004 – Schlanker eigener Crawler im MVP, Playwright als späterer Fallback

- **Status:** angenommen · **Datum:** 2026-12-07
- **Kontext:** Vorschlag Crawlee + Playwright. Ziel: ≤ 5 Unterseiten öffentlicher Webseiten, SSRF-sicher.
- **Entscheidung:** `packages/crawler` nutzt `fetch` (undici, in Node enthalten) mit eigener SSRF-Prüfung (DNS-Auflösung, Blockliste privater Adressbereiche, Prüfung jeder Weiterleitung, Größen- und Zeitlimits) sowie einen HTML-Parser (Kandidat: `cheerio`; Prüfung vor Installation). Abruf von `robots.txt` und Einhaltung wird geprüft. Für Seiten, die Inhalte nur per JavaScript rendern, wird dies erkannt und als Hinweis angezeigt (F-023/F-024).
- **Begründung:** Volle Kontrolle über den sicherheitskritischen Netzwerkpfad, wenige Abhängigkeiten, läuft in normalen Serverless-Funktionen.
- **Verworfen:** Crawlee im MVP (für 5 Seiten überdimensioniert, erschwert die SSRF-Kontrolle jedes Requests); Playwright im MVP (Betrieb eines Headless-Browsers erfordert eigenen Worker/Container → Kosten, Rückfrage nötig).
- **Folgen:** JavaScript-lastige Seiten (z. B. reine Baukasten-Apps) werden im MVP nur eingeschränkt importiert. Playwright-Fallback als eigene Funktion nach dem MVP planen, inkl. Hosting-Entscheidung.

## ADR-005 – Kein separates `packages/ui`

- **Status:** angenommen · **Datum:** 2026-12-07
- **Entscheidung:** shadcn/ui-Komponenten werden per CLI nach `apps/web/components/ui` kopiert. Tailwind CSS nur in der SaaS-App, nicht in Kundenseiten.
- **Begründung:** Nur eine App nutzt diese Komponenten. Kundenseiten-Komponenten liegen im Renderer.
- **Verworfen:** `packages/ui` (zusätzliche Build-/Export-Konfiguration ohne Nutzen).
- **Folgen:** Kommt eine zweite App hinzu (z. B. Admin), wird `packages/ui` dann eingeführt.

## ADR-006 – Minimale Authentifizierung bereits im MVP

- **Status:** angenommen · **Datum:** 2026-12-07
- **Kontext:** Phase 6 enthält Auth; MVP-DoD verlangt keine Zahlungen, aber Daten müssen mandantengetrennt sein.
- **Entscheidung:** Im MVP: Supabase Auth mit E-Mail/Passwort, E-Mail-Bestätigung, Login/Logout, Passwort-Reset, automatisch angelegte persönliche Organisation. RLS ab der ersten Migration.
- **Begründung:** Vermeidet späteren Umbau; RLS ist von Anfang an testbar; Kostenschutz (KI-Aufrufe nur für angemeldete Benutzer).
- **Verworfen:** Anonymer MVP ohne Login (Missbrauch der KI-Kosten, späterer Umbau).
- **Folgen:** Mehrere Benutzer pro Organisation und Rollen (F-007, F-008) folgen in Phase 6, das Datenmodell sieht sie bereits vor.

## ADR-007 – MVP-Reihenfolge: Schema und Renderer vor KI

- **Status:** angenommen · **Datum:** 2026-12-07
- **Entscheidung:** Reihenfolge Fundament → Schema/Renderer → Import → KI-Generierung → Editor/KI-Änderung → Export.
- **Begründung:** Schema und Renderer sind die stabilen Kernschnittstellen; sie lassen sich ohne externe Konten und ohne KI-Kosten bauen und testen. Die KI-Generierung hat danach ein klares, prüfbares Ziel.

## ADR-008 – Hintergrundjobs mit Inngest hinter eigener Schnittstelle

- **Status:** angenommen · **Datum:** 2026-12-07
- **Entscheidung:** Import, Generierung, Export als Inngest-Funktionen mit Schritten (`step.run`). Der Jobstatus wird zusätzlich in der eigenen Tabelle `jobs` gespeichert, damit die UI ihn ohne Inngest-API anzeigen kann. Fachlogik liegt in den Paketen, Inngest-Funktionen sind dünne Hüllen.
- **Begründung:** Wiederholbare Schritte, Zeitlimits pro Schritt, gute lokale Entwicklung mit Dev-Server.
- **Verworfen:** Eigene Queue mit Postgres (mehr Eigenbau); Ausführung direkt im Request (Zeitlimits, schlechte Fehlerbehandlung).
- **Folgen:** Inngest-Konto für Produktivbetrieb nötig (Kostenrückfrage vor Phase-7-Deployment; lokal kostenlos).

## ADR-009 – Supabase und Vercel in EU-Region

- **Status:** angenommen · **Datum:** 2026-12-07
- **Entscheidung:** Lokale Entwicklung mit Supabase CLI (Docker). Für Cloud-Umgebungen Supabase-Region Frankfurt und Vercel-Funktionsregion `fra1`.
- **Folgen:** Anlage der Cloud-Projekte erst nach Rückfrage (Kosten, Datenschutz, AV-Verträge).

## ADR-010 – Spracheingabe über austauschbare `Transcriber`-Schnittstelle

- **Status:** angenommen · **Datum:** 2026-12-07
- **Kontext:** Claude verarbeitet Text, keine Audioaufnahmen.
- **Entscheidung:** `packages/ai` definiert `Transcriber`. Umsetzung in Phase 8 (Browser-Spracherkennung oder externer Dienst, Entscheidung mit Jens). Sprachbefehle laufen nach der Transkription durch dieselbe Pipeline wie Texteingaben (F-040): Absicht → `ChangeOperation`s → Vorschau → Bestätigung.
- **Folgen:** Sprachsteuerung benötigt keinen eigenen Änderungsmechanismus.

## ADR-011 – Deployment-Anbieter für Kundenseiten offen

- **Status:** angenommen · **Datum:** 2026-12-07
- **Entscheidung:** Schnittstelle `DeploymentProvider` (deploy, status, rollback, domain). Anbieterwahl in Phase 7 (Kandidaten u. a. Cloudflare Pages, Netlify, Vercel) nach Kosten-, Datenschutz- und API-Prüfung.

## ADR-012 – Claude-Anbindung: Structured Outputs, Modell konfigurierbar

- **Status:** angenommen · **Datum:** 2026-12-07
- **Entscheidung:** Offizielles SDK `@anthropic-ai/sdk`. KI-Ausgaben über Structured Outputs (`output_config.format` mit aus Zod abgeleitetem JSON-Schema) und anschließende Zod-Validierung. Modell-ID über Umgebungsvariable (`ANTHROPIC_MODEL_GENERATION`, `ANTHROPIC_MODEL_EDIT`); Vorgabe `claude-opus-5-5`. Ob für einfache Änderungen ein günstigeres Modell genutzt wird, entscheidet Jens nach Kostenmessung. Importierte Inhalte werden als klar abgegrenzte Daten übergeben, nie als Anweisungen; die KI erhält bei Generierung keine Werkzeuge mit Außenwirkung.
- **Begründung:** Erzwingt schema-konforme Ausgaben, Kosten pro Auftrag aus `usage` exakt erfassbar.
- **Folgen:** Token-Nutzung und Kosten werden je Job in `ai_usage` protokolliert (F-030, F-073).

## ADR-013 – Testwerkzeuge Vitest und Playwright Test

- **Status:** angenommen · **Datum:** 2026-12-07
- **Entscheidung:** Vitest für Unit-/Integrationstests aller Pakete; Playwright Test für E2E der SaaS-App und zur Prüfung des exportierten ZIPs im Browser. Crawler-Tests gegen lokalen Testserver mit Fixture-Seiten, nie gegen echte fremde Webseiten.

## ADR-014 – TypeScript 7 und Biome

- **Status:** angenommen · **Datum:** 2026-12-07
- **Kontext:** Bei Einrichtung (M1) ist TypeScript 7.0 (nativer Compiler) die aktuelle stabile Version. Next.js 16.5 prüft Typen beim Build standardmäßig über das `tsc`-CLI und unterstützt damit TypeScript 7. Werkzeuge, die die TypeScript-JavaScript-API benötigen (u. a. typescript-eslint), funktionieren mit TypeScript 7 nicht.
- **Entscheidung:** TypeScript 7 (`strict`, zusätzlich `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`). Linting und Formatierung mit Biome 2 (Domänen `next` und `react` aktiviert) statt ESLint + Prettier.
- **Begründung:** Aktuelle, schnelle Typprüfung; ein Werkzeug statt zwei für Lint und Format; keine Abhängigkeit von der TypeScript-JS-API.
- **Verworfen:** TypeScript 6 + ESLint/`eslint-config-next` (mehr Abhängigkeiten, ältere Compiler-Linie).
- **Folgen:** Next.js-spezifische ESLint-Regeln entfallen; Biome deckt die wichtigsten React/Next-Regeln ab. Werkzeuge, die die TS-API brauchen, vor Einführung prüfen.

## ADR-015 – shadcn/ui-Komponenten aus dem offiziellen Repository übernommen

- **Status:** angenommen · **Datum:** 2026-12-07
- **Kontext:** Die shadcn-Registry (`ui.shadcn.com`) ist aus der Cloud-Entwicklungsumgebung gesperrt; `shadcn init/add` schlägt dort fehl.
- **Entscheidung:** Komponenten werden aus `github.com/shadcn-ui/ui` (Pfad `apps/v4/registry/new-york-v4/ui`) unverändert übernommen (nur Importpfad `@/lib/utils` angepasst). `components.json` ist vorhanden, damit `shadcn add` auf einem Rechner mit Registry-Zugang normal funktioniert.

## ADR-016 – App-Rahmen vor Renderer, Strukturvorschau als Übergang

- **Status:** angenommen · **Datum:** 2026-12-07
- **Kontext:** Jens möchte zuerst den hochwertigen App-Rahmen (Einstieg, URL-Eingabe, Arbeitsbereich mit Vorschau-Frame) sehen und dann die Funktionen von innen einbauen (Entscheidung im Projekt-Thread, 2026-12-07). Damit ändert sich die Reihenfolge in M2 gegenüber ADR-007.
- **Entscheidung:** Der App-Rahmen wird vor dem Renderer gebaut. Bis der Renderer existiert, zeigt die React-Komponente `StructurePreview` (`apps/web/components/preview/`) das echte `SiteModel` mit Theme-Farben und -Schriften als Strukturvorschau. Sie ist im Code als Übergangslösung markiert und in der UI als „Strukturvorschau“ beschriftet. Import-Fortschritt und KI-Entwurf laufen als sichtbar gekennzeichnete Demo mit den fiktiven Beispielmodellen; Bearbeitungen (Farben, Schriften, Ecken, Texte, Rückgängig) laufen bereits echt über `applyChanges`, aber ohne Speicherung.
- **Folgen:** Sobald `website-renderer` existiert, ersetzt ein sandboxed `iframe` mit dem Renderer-HTML die Strukturvorschau (ADR-003 bleibt gültig: ein Renderer für Vorschau und Export). Die Beispielmodelle liegen jetzt in `packages/website-schema/fixtures/` und sind über `@kiw/website-schema/fixtures` importierbar.

## ADR-017 – Klickbare Vorschau als Claude-Artefakt, Push erst nach Freigabe

- **Status:** angenommen · **Datum:** 2026-12-07
- **Kontext:** Jens möchte jeden Zwischenstand selbst durchklicken statt Screenshots anzusehen, und erst einen gemeinsam abgenommenen Stand nach GitHub übertragen. Die App läuft nur in der Cloud-Entwicklungsumgebung; Claude-Artefakte laufen ohne Server in einem abgeschotteten Rahmen, in dem nur der #-Teil der Adresse nutzbar ist.
- **Entscheidung:** `pnpm --filter @kiw/web build:preview` baut mit Vite (`apps/web/preview/`) aus denselben Seiten und Komponenten eine einzelne statische Seite nach `apps/web/preview-dist/` (nicht versioniert). `next/link` und `next/navigation` werden dort durch einen kleinen Hash-Router ersetzt (`#/projekte`, `#/arbeitsbereich?url=…`). Diese Seite wird nach jedem Schritt als privates Artefakt „KI-Webmaster – Vorschau“ neu veröffentlicht. Commits bleiben lokal; gepusht wird erst, wenn Jens einen Stand freigibt.
- **Folgen:** Neue Entwicklungsabhängigkeit `vite` in `apps/web` (war bereits über Vitest vorhanden). Die Arbeitsbereich-Logik liegt in `WorkspaceEntry`, damit Next-Seite und Vorschau sie teilen. Serverfunktionen (ab M3) erscheinen in der Vorschau nur als Demo.

## ADR-018 – Renderer als HTML-Builder, Vorschau im iframe, keine Fremd-Schriften

- **Status:** angenommen · **Datum:** 2026-12-07
- **Entscheidung:** `website-renderer` erzeugt HTML über escapende String-Builder (keine Template-Engine, keine Abhängigkeiten). Ein Stylesheet wird aus dem Theme erzeugt; die Layoutvarianten classic/modern/bold steuern Typografie, Abstände, Karten und Schatten. Die App zeigt die Ausgabe von `renderPreviewDocument` in einem iframe mit `sandbox="allow-same-origin"` ohne Skripte; Klicks auf interne Links wechseln die Vorschauseite. Die bisherige React-Strukturvorschau (ADR-016) ist entfernt. Es werden keine Schriften oder Ressourcen von Fremdservern geladen (Datenschutz); bis selbst gehostete Webfonts mit dem Export kommen, greifen passende System-Schriftstapel. Fehlende Bilder erscheinen als gestaltete Farbflächen mit Bildbeschreibung.
- **Folgen:** Vorschau und Export nutzen dieselbe Funktion (ADR-003). Fehlende Fakten sind nur im Vorschaumodus markiert, im Produktionsmodus ausgeblendet.

## ADR-019 – KI-Entwurf aus eingefügtem Text, Claude über die Artefakt-Laufzeit, Faktenabgleich

- **Status:** angenommen · **Datum:** 2026-12-07
- **Kontext:** Jens möchte die Generierung sofort echt ausprobieren (Entscheidung „Erst im Artefakt echt machen“, 2026-12-07). Die Vorschau läuft als Claude-Artefakt ohne Server: fremde Webseiten kann sie nicht abrufen, Claude aber über die Fähigkeit `sample` nutzen (ohne API-Schlüssel, ohne Zusatzkosten).
- **Entscheidung:** `@kiw/ai` ist transportunabhängig: `generateSiteModel(input, complete)` erhält eine `CompleteFn`. In der Vorschau ist das `window.claude.use("sample")` (`apps/web/lib/claude-sample.ts`), später serverseitig das Anthropic-SDK (ADR-012). Die KI füllt ein vereinfachtes `Draft`-Format (Zod, als JSON-Schema im Prompt), höchstens eine Korrekturrunde. `draftToSiteModel` setzt IDs, Herkunft `imported` und übernimmt Faktenangaben nur, wenn sie im eingefügten Text belegt sind (`SourceText`: Text, E-Mail, Telefon inkl. +49, deutsche Datums-/Uhrzeitformate, Links); sonst `missing` und Meldung im Entwurf. Termine, Uhrzeiten und Öffnungszeiten werden zusätzlich zur Prüfung markiert. Der Import erfolgt vorerst durch Einfügen des Seitentexts; der automatische Abruf per Adresse (crawler, F-016 ff.) folgt mit einem Server.
- **Folgen:** Der KI-Entwurf ist im Artefakt echt; in der eigenständigen Next-App meldet die Oberfläche, dass Claude dort noch nicht angebunden ist. Der eingefügte Text wird an Claude gesendet und nicht gespeichert.

## ADR-020 – Baukasten-Oberfläche: Startfeld mit Wünschen, Assistent neben großer Vorschau

- **Datum:** 2026-12-07 · **Status:** angenommen (Wunsch von Jens: „Toolbox wie moderne KI-Baukästen“, App hochwertig und modern)
- **Entscheidung:** Eigene Gestaltung, seit Jens' Rückmeldung („sehr hochwertig, 3D, Verläufe, Beispiele dezent“) im dunklen Premium-Schema: fast schwarzer Grund, Violett/Indigo/Cyan-Verläufe, Aurora-Hintergrund, Glasflächen, 3D-geneigte Produktansicht mit echter Renderer-Ausgabe, Beispiele nur als kleine Links. Inter + Space Grotesk lokal eingebunden. Bewegung entfällt bei „Bewegung reduzieren“. Startseite mit großem Eingabefeld für Adresse **und** optionale Wünsche (Parameter `wunsch`). Arbeitsbereich als Vollbild-Werkzeug: Kopfleiste mit Schritten, Gerätewahl und Export; links Assistent (Schritt-Inhalte, darunter Chat für Änderungswünsche), rechts große Live-Vorschau auf Arbeitsfläche. Keine Übernahme fremder Marken oder Gestaltung.
- **Wünsche:** gehen als gekennzeichnete Daten („WÜNSCHE DES KUNDEN“) in `createPlan` und `generatePage`; sie heben die Faktenregeln nicht auf.
- **Änderungswünsche (F-040):** `proposeChanges` in `@kiw/ai` lässt Claude typisierte `ChangeOperation`s vorschlagen, die mit Akteur `ai` über `applyChanges` angewendet werden (Faktenfelder gesperrt, eine Korrekturrunde). Die Änderung wird sofort angewendet und ist mit „Rückgängig“ zurücknehmbar; eine Vorab-Prüfung mit Vorher/Nachher (F-041) folgt.

## ADR-021 – Lokaler Betrieb mit Server-Endpunkten für Abruf und Claude

- **Datum:** 2026-12-07 · **Status:** angenommen (Jens: „Auf meinem Computer“, Push freigegeben)
- **Kontext:** Das Claude-Artefakt darf keine fremden Seiten laden (CSP). Für den Abruf per Adresse braucht es einen eigenen Server.
- **Entscheidung:** Die Next.js-App läuft bei Jens lokal (`pnpm dev`). Route Handler `POST /api/import` (Crawler, SSRF-Schutz, robots.txt, ≤ 5 Seiten) und `POST /api/ai` (feste Aufgaben `plan | business | page | changes`, Prompts nur serverseitig, Eingaben per Zod geprüft). Claude über `@anthropic-ai/sdk` (Streaming, `finalMessage`), Zugang über `ANTHROPIC_API_KEY` in `apps/web/.env.local` oder `ant auth login`. Standardmodell `claude-sonnet-5-5` wegen der Kosten pro Entwurf, per `KIW_CLAUDE_MODEL` änderbar.
- **Schutz:** Ohne `KIW_ACCESS_CODE` nur im Entwicklungsmodus auf localhost; mit Code (für einen späteren Online-Betrieb) Header `x-kiw-access`, Vergleich in konstanter Zeit. Größenlimits, grobe Drosselung je Absender. Keine API-Fehlerdetails an den Browser.
- **Oberfläche:** `lib/ai-engine.ts` wählt automatisch: im Artefakt `window.claude` (Text einfügen), sonst Server (Adresse einlesen, Text einfügen als Ausweg).
- **Folgen:** Online-Betrieb (z. B. Vercel) später mit Zugangscode möglich; echte Anmeldung (M3) ersetzt den Code.
