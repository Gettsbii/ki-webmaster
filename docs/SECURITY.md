# SECURITY.md – Sicherheitskonzept und bekannte Risiken

> Status: **Konzept.** Noch keine Maßnahme implementiert. Jede Maßnahme bekommt bei Umsetzung einen Testverweis.

## 1. Schutzziele

Mandantentrennung · Schutz von Zugangsdaten und Schlüsseln · Schutz fremder Infrastruktur und eigener Netze beim Crawling · Kostenkontrolle der KI · Integrität der Webseitenmodelle · Datenschutz (DSGVO) · Keine erfundenen oder rechtlich riskanten Inhalte.

## 2. Maßnahmen

### 2.1 Authentifizierung und Mandantentrennung
- Supabase Auth, Sitzungs-Cookies HTTP-only, `Secure`, `SameSite=Lax`.
- Serverseitig immer `getUser()` (vom Auth-Server bestätigt), nicht nur Sitzungsdaten aus dem Cookie vertrauen.
- RLS auf allen Tabellen; `organization_id` überall; Rollenprüfung via `is_org_member` (security definer, fester `search_path`).
- Service-Role-Client nur in Server-Code/Jobs, nie im Client-Bundle; Lint-Regel/Import-Grenze verhindert Import in Client-Komponenten.
- RLS-Tests mit zwei Organisationen (siehe TESTING.md).

### 2.2 SSRF-Schutz beim Crawling (F-017)
- Nur `http`/`https`, Ports 80/443, keine Userinfo.
- DNS-Auflösung aller A/AAAA-Einträge; Ablehnung, wenn **eine** Adresse in gesperrten Bereichen liegt: `0.0.0.0/8`, `10/8`, `100.64/10`, `127/8`, `169.254/16` (inkl. Cloud-Metadaten), `172.16/12`, `192.0.0/24`, `192.168/16`, `198.18/15`, `224/4`, `240/4`, `::1`, `fc00::/7`, `fe80::/10`, `::ffff:0:0/96` (gemappte IPv4 erneut prüfen), weitere reservierte Bereiche.
- Verbindung zur geprüften IP (Schutz vor DNS-Rebinding), SNI/Host-Header mit Originalnamen.
- Weiterleitungen manuell, jede neu prüfen, max. 5.
- Limits für Zeit, Größe, Content-Type; Dekompressionsgrenze.
- Drosselung je Zieldomain; `robots.txt` beachten; eindeutiger User-Agent.

**Umsetzung (2026-12-07, `@kiw/crawler`):** `assertSafeUrl` (Schema, Port, Zugangsdaten, IP-Literale, lokale Namen, alle A/AAAA geprüft inkl. IPv4-gemappt, NAT64, 6to4), `nodeTransport` verbindet über festgelegtes `lookup` zur geprüften IP mit SNI/Host des Originalnamens, Weiterleitungen manuell (max. 5, jede neu geprüft), Größenlimit nach Dekompression, Zeitlimit, nur HTML, `robots.txt`, eigener User-Agent, max. 5 Seiten derselben Domain. Offen: Drosselung je Zieldomain (braucht Server/Jobs). Es gibt bewusst noch keinen öffentlichen Import-Endpunkt; der kommt mit Anmeldung und Ratenbegrenzung (Rückfrage bei Jens).

### 2.3 Prompt Injection
- Importierte Inhalte sind **Daten**: im Prompt klar abgegrenzt, mit Hinweis, darin enthaltene Anweisungen zu ignorieren.
- Die KI hat bei Generierung und Änderung **keine Werkzeuge mit Außenwirkung** (kein Web, keine Datenbank, kein Versand).
- Ausgaben sind ausschließlich strukturierte Daten (Structured Outputs) und werden validiert; kein HTML/JS aus der KI.
- Faktenregel verhindert, dass injizierte oder halluzinierte Kontaktdaten/Termine als Fakten übernommen werden.
- Änderungen werden vor Übernahme vom Benutzer bestätigt (F-041).
- Verbleibendes Risiko: manipulierte, aber plausible Texte aus der Quellseite → Benutzerprüfung im Editor.

### 2.4 Ausgabe-Sicherheit der Kundenseiten
- Renderer escaped alle Texte; Attribute (URLs) werden geprüft (`https:`, `http:`, `mailto:`, `tel:`, relative Pfade; kein `javascript:`).
- Vorschau im sandboxed `iframe`, strikte CSP, eigene Pfade; perspektivisch eigene Vorschau-Domain.
- Keine externen Skripte/Fonts/CDNs in Kundenseiten (Datenschutz und Integrität).

### 2.5 Schlüssel und Konfiguration
- Alle Geheimnisse nur in Server-Umgebungsvariablen; `.env*` in `.gitignore`; `.env.example` ohne Werte.
- Keine Geheimnisse und keine personenbezogenen Inhalte in Logs.

### 2.6 Kosten- und Nutzungslimits
- Limits aus `plans` atomar vor jedem KI-Job prüfen und reservieren (F-072).
- `max_tokens`, Zeitlimits und Wiederholungsgrenzen je KI-Aufruf; maximale Eingabegröße (gekürzter Import mit Hinweis, nicht stilles Abschneiden).
- Globale Notbremse: ENV `AI_GLOBAL_DAILY_BUDGET_USD` stoppt KI-Jobs bei Überschreitung.
- Rate-Limits je Benutzer/IP (F-074).

### 2.7 Hochgeladene und importierte Dateien
- Erlaubte Typen per Inhaltsanalyse (Magic Bytes), nicht per Endung; Größenlimit; Neuencodierung von Bildern, EXIF entfernen; SVG im MVP nicht erlaubt (Skriptrisiko).
- Private Buckets, Pfad je Organisation, signierte URLs mit kurzer Gültigkeit.

### 2.8 Rechte an importierten Inhalten
- Ausdrückliche Bestätigung vor Generierung (wer, wann) – F-023.
- Bilder aus Import standardmäßig `rights_status = unconfirmed`; Hinweis im Editor.
- Keine Übernahme fremder Webseiten ohne Bestätigung, dass der Benutzer berechtigt ist.

### 2.9 Datenschutz und Datenlöschung
- Datenhaltung EU (Supabase Frankfurt, Vercel `fra1`). Anthropic API verarbeitet Daten ggf. außerhalb der EU → Auftragsverarbeitung/Datenschutzhinweis klären (**offene Entscheidung**).
- Löschkonzept: Soft-Delete + endgültige Löschung per Job (Fristen festlegen); Kontolöschung.
- Exportierte Kundenseiten ohne Tracking, ohne externe Ressourcen.

### 2.10 Zahlungen (Phase 6)
- Stripe Checkout (keine Kartendaten auf eigenen Servern), Webhook-Signatur, Idempotenz, Kaufstatus nur per Webhook.

## 3. Bekannte Risiken und offene Punkte

| Risiko | Bewertung | Umgang |
|---|---|---|
| Urheberrecht an importierten Inhalten | hoch | Rechtebestätigung, Hinweise, ggf. AGB – juristische Prüfung empfohlen |
| Rechtliche Pflichtangaben (Impressum, Datenschutz) fehlen in Kundenseiten | hoch | Nie generieren; Warnung in Vorschau und Exportbericht |
| JavaScript-lastige Seiten werden schlecht importiert | mittel | Erkennen und erklären; Playwright-Fallback später |
| KI-Kosten durch Missbrauch | mittel | Login-Pflicht, Limits, Rate-Limits, globales Budget |
| Prompt Injection über Quellseite | mittel | siehe 2.3 |
| Datenübermittlung an KI-Anbieter | mittel | Entscheidung/Vertrag mit Jens klären |
| Formulare in statischen Seiten (Booking) | mittel | Phase 7, eigene Entscheidung |

## Server-Endpunkte für Abruf und Claude (ADR-021)

- Nur feste Aufgaben, keine frei formulierten Prompts vom Browser; alle Eingaben per Zod geprüft, Größenlimits.
- Ohne `KIW_ACCESS_CODE` nur Entwicklungsmodus auf localhost; öffentlicher Betrieb nur mit Zugangscode (später Anmeldung).
- Anthropic-Zugang nur serverseitig (`.env.local` ist per `.gitignore` ausgeschlossen); Fehlerdetails der API werden nicht an den Browser weitergegeben.
- Abruf fremder Seiten weiterhin über `safeFetch` (blockierte Adressbereiche, fest gepinnte IP, Weiterleitungen geprüft, Größen- und Zeitlimits, robots.txt).
