# FEATURES.md – Funktions-Backlog F-001 bis F-084

## Legende

- **Priorität:** P0 = MVP-Pflicht · P1 = direkt nach MVP (Geschäft, Hosting) · P2 = später · P3 = Ausbaustufe Sprachsteuerung (in Architektur berücksichtigt)
- **Meilenstein:** M1–M6 = MVP-Meilensteine (siehe `ROADMAP.md`); Ph6–Ph8 = spätere Phasen
- **Status:** `offen` · `in Arbeit` · `Mock` (sichtbar gekennzeichnete Attrappe) · `erledigt` (alle Akzeptanzkriterien erfüllt, Tests grün)
- Abhängigkeiten nennen Funktions-IDs oder Basisbausteine: **[Schema]** = `website-schema` v1 (✅ fertig seit 2026-12-07), **[Renderer]** = `website-renderer` Grundgerüst, **[DB]** = Supabase-Grundschema mit RLS, **[Jobs]** = Inngest-Anbindung + `jobs`-Tabelle, **[AI]** = Claude-Anbindung in `packages/ai`.

## Übersicht

**Stand App-Rahmen (2026-12-07):** Der Arbeitsbereich `/arbeitsbereich` zeigt den Gesamtablauf. „in Arbeit“ = Oberfläche vorhanden und funktionsfähig, aber ohne Speicherung. Seit 2026-12-07 zeigt die Vorschau die echte Renderer-Ausgabe; Renderer-Abschnitte sind „in Arbeit“, bis echte Bilder und selbst gehostete Schriften angebunden sind. „Mock“ = sichtbar als Demo gekennzeichnete Simulation (Import-Fortschritt, Beispielseite statt KI-Entwurf).


| ID | Funktion | Prio | MS | Abhängig von | Status |
|---|---|---|---|---|---|
| F-001 | Registrierung per E-Mail | P0 | M3 | [DB] | offen |
| F-002 | E-Mail-Verifizierung | P0 | M3 | F-001 | offen |
| F-003 | Login und Logout | P0 | M3 | F-001 | offen |
| F-004 | Passwort zurücksetzen | P0 | M3 | F-003 | offen |
| F-005 | Benutzerprofil | P2 | Ph6 | F-003 | offen |
| F-006 | Organisation/Verein anlegen | P0 | M3 | F-001, [DB] | offen |
| F-007 | Mehrere Benutzer pro Organisation | P1 | Ph6 | F-006, F-008 | offen |
| F-008 | Rollen und Berechtigungen | P1 | Ph6 | F-006 | offen |
| F-009 | Neues Webseitenprojekt erstellen | P0 | M3 | F-006 | offen |
| F-010 | Projektübersicht | P0 | M3 | F-009 | offen |
| F-011 | Projektstatus anzeigen | P0 | M3 | F-009, [Jobs] | offen |
| F-012 | Projekt umbenennen | P2 | Ph6 | F-009 | offen |
| F-013 | Projekt löschen | P1 | Ph6 | F-009 | offen |
| F-014 | Versionshistorie | P0 | M5 | F-025 | offen |
| F-015 | Frühere Version wiederherstellen | P1 | M5 | F-014 | offen |
| F-016 | Webseiten-URL eingeben | P0 | M3 | F-009 | in Arbeit |
| F-017 | URL validieren und sicher abrufen | P0 | M3 | F-016 | in Arbeit |
| F-018 | Bis zu fünf Unterseiten analysieren | P0 | M3 | F-017 | in Arbeit |
| F-019 | Texte und Navigation extrahieren | P0 | M3 | F-018 | in Arbeit |
| F-020 | Bilder und Metadaten erfassen | P0 | M3 | F-018 | in Arbeit |
| F-021 | Branche erkennen | P0 | M3 | F-019 | in Arbeit |
| F-022 | Inhalte strukturieren | P0 | M3 | F-019, F-020 | offen |
| F-023 | Fehlende/unsichere Angaben markieren | P0 | M3 | F-022 | offen |
| F-024 | Importstatus und Fehler anzeigen | P0 | M3 | F-017, [Jobs] | in Arbeit |
| F-025 | Strukturiertes Webseitenmodell erzeugen | P0 | M4 | [Schema], [AI], F-022 | in Arbeit |
| F-026 | Branchenspezifische Seitenstruktur | P0 | M4 | F-021, F-025 | in Arbeit |
| F-027 | Automatischer Designvorschlag | P0 | M4 | F-025 | in Arbeit |
| F-028 | Inhalte in Komponenten überführen | P0 | M4 | F-025, [Renderer] | in Arbeit |
| F-029 | Responsive Vorschau erzeugen | P0 | M2 | [Renderer] | in Arbeit |
| F-030 | Generierungskosten erfassen | P0 | M4 | [AI] | offen |
| F-031 | Generierung wiederholen (Kontingent) | P1 | M4 | F-025, F-072 | offen |
| F-032 | KI-Ausgaben per Schema validieren | P0 | M4 | [Schema], [AI] | offen |
| F-033 | Live-Vorschau | P0 | M5 | F-029 | in Arbeit |
| F-034 | Farben ändern | P0 | M5 | F-033 | in Arbeit |
| F-035 | Schriftarten ändern | P0 | M5 | F-033 | in Arbeit |
| F-036 | Layoutvarianten wechseln | P1 | M5 | F-033 | offen |
| F-037 | Texte direkt bearbeiten | P0 | M5 | F-033 | in Arbeit |
| F-038 | Bilder austauschen | P1 | Ph6 | F-033, sichere Uploads | offen |
| F-039 | Abschnitte hinzufügen/entfernen | P1 | M5 | F-033 | offen |
| F-040 | Änderungswünsche per Texteingabe | P0 | M5 | [AI], F-033 | in Arbeit |
| F-041 | KI-Änderung vor Übernahme prüfen | P0 | M5 | F-040 | offen |
| F-042 | Änderungen rückgängig machen | P0 | M5 | F-014 | in Arbeit |
| F-043 | Mobil-/Tablet-/Desktop-Vorschau | P0 | M2 | F-029 | in Arbeit |
| F-044 | Vereinsveranstaltungen | P1 | M2/M4 | [Renderer] | in Arbeit |
| F-045 | Sponsoren | P2 | Ph6 | [Renderer] | offen |
| F-046 | Mitglieder-/Teamdarstellung | P1 | M2/M4 | [Renderer] | in Arbeit |
| F-047 | Musiker-/DJ-Auftritte | P1 | M2/M4 | [Renderer] | in Arbeit |
| F-048 | Booking-Anfrage | P2 | Ph7 | [Renderer], Formularversand | offen |
| F-049 | Bildergalerie | P0 | M2 | [Renderer] | in Arbeit |
| F-050 | Leistungen und Produkte | P0 | M2 | [Renderer] | in Arbeit |
| F-051 | Öffnungszeiten | P0 | M2 | [Renderer] | in Arbeit |
| F-052 | Referenzprojekte | P2 | Ph6 | [Renderer] | offen |
| F-053 | Kontaktinformationen | P0 | M2 | [Renderer] | offen |
| F-054 | Kostenlos/gekauft unterscheiden | P1 | Ph6 | F-009 | offen |
| F-055 | Einmaligen Webseitenkauf | P1 | Ph6 | F-054, F-056 | offen |
| F-056 | Stripe-Zahlung integrieren | P1 | Ph6 | [DB] | offen |
| F-057 | Statischen Produktions-Build erzeugen | P0 | M6 | [Renderer] | offen |
| F-058 | Vollständiger ZIP-Export | P0 | M6 | F-057 | offen |
| F-059 | Installationsanleitung generieren | P0 | M6 | F-058 | offen |
| F-060 | Export auf Vollständigkeit prüfen | P0 | M6 | F-057 | offen |
| F-061 | Temporäre Vorschau-Adresse | P1 | Ph7 | F-029 | offen |
| F-062 | Veröffentlichen auf Hoster | P1 | Ph7 | F-057, ADR-011 | offen |
| F-063 | Eigene Domain verbinden | P1 | Ph7 | F-062 | offen |
| F-064 | DNS-Anleitung | P1 | Ph7 | F-063 | offen |
| F-065 | Deploymentstatus anzeigen | P1 | Ph7 | F-062 | offen |
| F-066 | Veröffentlichung nur nach Freigabe | P1 | Ph7 | F-062 | offen |
| F-067 | Rollback auf vorherige Version | P1 | Ph7 | F-062, F-014 | offen |
| F-068 | Hostingstatus überwachen | P2 | Ph7 | F-062 | offen |
| F-069 | Abonnement auswählen | P1 | Ph6 | F-056 | offen |
| F-070 | Stripe-Abonnement verwalten | P1 | Ph6 | F-069 | offen |
| F-071 | KI-Credit-System | P1 | Ph6 | F-073 | offen |
| F-072 | Nutzungsgrenzen durchsetzen | P0 | M4 | [DB] | offen |
| F-073 | Kosten je KI-Auftrag protokollieren | P0 | M4 | F-030 | offen |
| F-074 | Rate-Limiting und Missbrauchsschutz | P0 | M3 | [DB] | offen |
| F-075 | Tarifwechsel und Kündigung | P1 | Ph6 | F-070 | offen |
| F-076 | Spracheingabe aufnehmen | P3 | Ph8 | F-040 | offen |
| F-077 | Sprache transkribieren | P3 | Ph8 | F-076, ADR-010 | offen |
| F-078 | Änderungsabsicht erkennen | P3 | Ph8 | F-077, F-040 | offen |
| F-079 | Module per Sprache bearbeiten | P3 | Ph8 | F-078 | offen |
| F-080 | Standardmodule per Sprache hinzufügen | P3 | Ph8 | F-078, F-039 | offen |
| F-081 | Vorschau der Änderung | P3 | Ph8 | F-041 | offen |
| F-082 | Änderung bestätigen/verwerfen | P3 | Ph8 | F-081 | offen |
| F-083 | Bestätigte Änderung veröffentlichen | P3 | Ph8 | F-082, F-062 | offen |
| F-084 | Komplexe Wünsche gesondert behandeln | P3 (Grundlage P0 in F-040) | Ph8 | F-078 | offen |

**Anmerkungen zur Priorisierung**
- F-001–F-004, F-006 sind gegenüber der Phasenliste (Phase 6) vorgezogen, siehe ADR-006.
- F-072/F-073/F-074 sind P0, weil KI-Aufrufe ohne Grenzen ein direktes Kostenrisiko sind. Im MVP genügen einfache feste Limits aus `plans.free`.
- Bei den Branchenkomponenten sind im MVP die allgemeinen Abschnitte P0 (F-049–F-051, F-053); die branchenspezifischen (F-044, F-046, F-047) folgen in M2/M4, sobald der Grundaufbau steht.
- F-084: Die Grunderkennung „mit Standardoperationen nicht erfüllbar“ ist bereits Teil von F-040 (MVP), damit die KI nie versucht, Code zu erfinden.

---

## Modul A – Benutzerverwaltung

### F-001 Registrierung per E-Mail
P0 · M3 · abhängig: [DB] · Status: offen
- Benutzer kann sich mit E-Mail und Passwort registrieren (Supabase Auth).
- Passwortregeln: Mindestlänge 10; Fehlermeldungen verständlich auf Deutsch.
- Bei Registrierung werden `profiles` und eine persönliche Organisation angelegt (siehe F-006).
- Doppelte E-Mail führt nicht zur Offenlegung, ob ein Konto existiert.
- Tests: Integrationstest Registrierung; E2E Registrierung bis Bestätigungshinweis.

### F-002 E-Mail-Verifizierung
P0 · M3 · abhängig: F-001 · Status: offen
- Konto ist erst nach Klick auf Bestätigungslink nutzbar.
- Lokal über Supabase-Mail-Testpostfach (Inbucket/Mailpit) testbar.
- Abgelaufener Link zeigt verständliche Meldung und Möglichkeit, neu anzufordern.

### F-003 Login und Logout
P0 · M3 · abhängig: F-001 · Status: offen
- Login mit E-Mail/Passwort, Sitzung per HTTP-only-Cookies (`@supabase/ssr`).
- Geschützte Routen leiten nicht angemeldete Benutzer zum Login um.
- Logout beendet die Sitzung serverseitig.
- Tests: E2E Login/Logout, Zugriffsschutz einer geschützten Route.

### F-004 Passwort zurücksetzen
P0 · M3 · abhängig: F-003 · Status: offen
- „Passwort vergessen“ sendet Link; neue Passwortvergabe über Link möglich.
- Antwort verrät nicht, ob die E-Mail registriert ist.

### F-005 Benutzerprofil
P2 · Ph6 · abhängig: F-003 · Status: offen
- Anzeigename und Sprache bearbeitbar; E-Mail-Änderung mit erneuter Bestätigung.
- Konto löschen mit Bestätigung (Datenlöschung gemäß `DATA_MODEL.md` §5).

### F-006 Organisation bzw. Verein anlegen
P0 · M3 · abhängig: F-001, [DB] · Status: offen
- Bei Registrierung automatisch persönliche Organisation (Rolle `owner`).
- Name und Art (Verein, Musiker, DJ, Handwerk, Kleinunternehmen, Sonstiges) bearbeitbar.
- Alle Projekte gehören genau einer Organisation.
- Test: RLS – Benutzer A sieht keine Organisation von Benutzer B.

### F-007 Mehrere Benutzer pro Organisation
P1 · Ph6 · abhängig: F-006, F-008 · Status: offen
- Owner/Admin lädt per E-Mail ein; Einladung mit ablaufendem, gehashtem Token.
- Eingeladene Person tritt nach Login/Registrierung bei; Mitglied entfernen möglich.
- Letzter Owner kann nicht entfernt werden.

### F-008 Rollen und Berechtigungen
P1 · Ph6 · abhängig: F-006 · Status: offen
- Rollen owner/admin/editor/viewer gemäß `DATA_MODEL.md` §2.
- Durchsetzung über RLS **und** serverseitige Prüfung in Server Actions.
- Tests: Rechtematrix je Rolle und Aktion.

## Modul B – Projektverwaltung

### F-009 Neues Webseitenprojekt erstellen
P0 · M3 · abhängig: F-006 · Status: offen
- Projekt mit Namen (Pflicht) und optionaler Quell-URL anlegen.
- Anzahl Projekte je Organisation durch Tariflimit begrenzt (F-072).

### F-010 Projektübersicht
P0 · M3 · abhängig: F-009 · Status: offen
- Liste aller Projekte der Organisation mit Name, Status, letzter Änderung, Vorschaubild optional.
- Leerer Zustand mit Hinweis „Erstes Projekt anlegen“.

### F-011 Projektstatus anzeigen
P0 · M3 · abhängig: F-009, [Jobs] · Status: offen
- Status (Entwurf, Import läuft, Import fehlgeschlagen, Generierung läuft, Bereit, Archiviert) sichtbar in Übersicht und Detail.
- Laufende Jobs zeigen Fortschritt; Aktualisierung ohne manuelles Neuladen (Polling oder Realtime).

### F-012 Projekt umbenennen
P2 · Ph6 · abhängig: F-009 · Status: offen
- Name änderbar ab Rolle editor; Validierung (1–100 Zeichen).

### F-013 Projekt löschen
P1 · Ph6 · abhängig: F-009 · Status: offen
- Löschen mit Bestätigungsdialog (Projektname eintippen).
- Soft-Delete, endgültige Löschung inkl. Storage-Dateien per Job nach Frist.
- Veröffentlichte Seiten werden vorher offline genommen (nach Phase 7).

### F-014 Versionshistorie
P0 · M5 · abhängig: F-025 · Status: offen
- Jede übernommene Änderung erzeugt eine unveränderliche `site_version` mit Quelle, Zeit, Autor, Kurzbeschreibung.
- Liste der Versionen im Projekt einsehbar.

### F-015 Frühere Version wiederherstellen
P1 · M5 · abhängig: F-014 · Status: offen
- Wiederherstellung erzeugt eine **neue** Version (Quelle `restore`), alte Versionen bleiben erhalten.
- Vorschau der alten Version vor Wiederherstellung.

## Modul C – Webseitenimport

### F-016 Bestehende Webseiten-URL eingeben
P0 · M3 · abhängig: F-009 · Status: offen
- Eingabefeld akzeptiert Domain oder URL; ergänzt `https://`, wenn kein Schema angegeben.
- Clientseitige und serverseitige Validierung; verständliche Fehlermeldung.

### F-017 URL validieren und sicher abrufen
P0 · M3 · abhängig: F-016 · Status: offen
- Nur `http`/`https`, Standardports 80/443; keine Zugangsdaten in der URL.
- DNS-Auflösung vor jedem Abruf; Blockierung privater, Loopback-, Link-Local-, Multicast-, reservierter und Metadaten-Adressen (IPv4 und IPv6, inkl. IPv4-mapped).
- Jede Weiterleitung (max. 5) wird erneut geprüft; Verbindung zur geprüften IP (kein DNS-Rebinding).
- Limits: Zeit pro Seite (z. B. 10 s), Größe pro Antwort (z. B. 3 MB), nur `text/html` für Seiten.
- Eigener User-Agent mit Produktname; `robots.txt` wird beachtet.
- Tests: Unit-Tests für alle blockierten Bereiche; Integrationstest mit lokalem Testserver inkl. Weiterleitung auf private IP.

### F-018 Bis zu fünf Unterseiten analysieren
P0 · M3 · abhängig: F-017 · Status: offen
- Startseite + max. 4 weitere Seiten derselben Origin, Navigationslinks priorisiert.
- Keine Duplikate (URL-Normalisierung), keine Dateien (PDF, Bilder) als Seiten.
- Gesamtlimit Zeit pro Import (z. B. 60 s); Teilergebnis bei Zeitüberschreitung mit Status `partial`.

### F-019 Texte und Navigation extrahieren
P0 · M3 · abhängig: F-018 · Status: offen
- Titel, Überschriftenhierarchie, Absätze, Listen, Navigation werden je Seite extrahiert.
- Boilerplate (Cookie-Banner, Footer-Wiederholungen) wird reduziert.
- Skripte, Styles und HTML werden nie als Text übernommen.
- Tests: Fixture-Seiten (Verein, Musiker, Handwerk) mit erwarteten Extraktionsergebnissen.

### F-020 Bilder und Metadaten erfassen
P0 · M3 · abhängig: F-018 · Status: offen
- Bild-URLs (absolut), Alt-Texte, Größenangaben; Meta-Description, Sprache, Open-Graph-Bild, Favicon/Logo-Kandidat.
- Bilder werden erst bei Übernahme heruntergeladen (sicherer Abruf wie F-017, MIME-Prüfung per Inhalt, max. Größe).

### F-021 Branche erkennen
P0 · M3 · abhängig: F-019 · Status: offen
- Ergebnis: Branche + Konfidenz + Signale (Begründung).
- Benutzer kann die erkannte Branche korrigieren.
- Tests: Fixtures je Zielgruppe werden korrekt erkannt.

### F-022 Inhalte strukturieren
P0 · M3 · abhängig: F-019, F-020 · Status: offen
- `ImportResult` ist nach Schema validiert und gespeichert.
- Kontaktangaben, Öffnungszeiten, Termine werden als Rohfunde mit Quellseite geführt.

### F-023 Fehlende oder unsichere Angaben markieren
P0 · M3 · abhängig: F-022 · Status: offen
- Fehlende Pflichtangaben (z. B. Impressum, Datenschutz, Kontakt) und unsichere Funde (mehrdeutige Telefonnummer, alte Termine) werden markiert.
- Benutzer bestätigt vor Generierung, dass er die Rechte an Texten/Bildern hat oder sie nutzen darf (Zeitpunkt und Person gespeichert).

### F-024 Importstatus und Fehler anzeigen
P0 · M3 · abhängig: F-017, [Jobs] · Status: offen
- Fortschritt (Seiten x von y), Fehler mit verständlicher Meldung und Handlungsempfehlung (z. B. „Seite nicht erreichbar“, „Seite blockiert automatischen Abruf“, „Inhalte werden per JavaScript geladen“).
- Erneuter Versuch möglich (zählt gegen Importlimit nur bei Erfolg – mit Jens zu bestätigen).

## Modul D – KI-Webseitengenerierung

### F-025 Strukturiertes Webseitenmodell erzeugen
P0 · M4 · abhängig: [Schema], [AI], F-022 · Status: offen
- Aus `ImportResult` entsteht ein `SiteModel` v1, das `validateSite` besteht.
- Keine Faktenfelder mit KI-Herkunft; fehlende Fakten haben `provenance: missing`.
- Läuft als Job mit Status; Fehler werden verständlich angezeigt.
- Tests: KI-Client per Test-Double mit aufgezeichneten Antworten; ein optionaler, manuell gestarteter Live-Test.

### F-026 Branchenspezifische Seitenstruktur wählen
P0 · M4 · abhängig: F-021, F-025 · Status: offen
- Je Branche Vorlage mit empfohlenen Seiten/Abschnitten (z. B. Verein: Start, Termine, Team, Kontakt).
- Vorlagen sind Daten (Konfiguration), nicht Code.

### F-027 Automatischen Designvorschlag erstellen
P0 · M4 · abhängig: F-025 · Status: offen
- Theme (Farben, Schriften, Variante) wird vorgeschlagen, möglichst aus vorhandenen Markenfarben/Logo abgeleitet.
- Textkontrast erfüllt WCAG AA; sonst automatische Korrektur.

### F-028 Inhalte in Komponenten überführen
P0 · M4 · abhängig: F-025, [Renderer] · Status: offen
- Jeder Abschnitt verwendet einen im Renderer existierenden Komponententyp und eine gültige Variante.
- Unbekannte Typen werden von der Validierung abgelehnt.

### F-029 Responsive Vorschau erzeugen
P0 · M2 · abhängig: [Renderer] · Status: offen
- `renderSite` erzeugt mobil-first, responsive HTML/CSS ohne externe CDNs.
- Vorschau-Route liefert gerenderte Seiten nur an berechtigte Benutzer.
- Tests: Snapshot-Tests je Komponente; Playwright-Screenshot bei 375/768/1280 px.

### F-030 Generierungskosten erfassen
P0 · M4 · abhängig: [AI] · Status: offen
- Tokens (Eingabe, Ausgabe, Cache) und berechnete Kosten werden je Aufruf in `ai_usage` gespeichert.
- Preise je Modell sind konfigurierbar.

### F-031 Generierung wiederholen, sofern Kontingent vorhanden
P1 · M4 · abhängig: F-025, F-072 · Status: offen
- Erneute Generierung nur mit freiem Kontingent; vorherige Version bleibt erhalten.

### F-032 KI-Ausgaben anhand eines Schemas validieren
P0 · M4 · abhängig: [Schema], [AI] · Status: offen
- Structured Output + Zod-Validierung; bei Fehler eine Reparaturanfrage, danach Abbruch mit Fehlermeldung.
- Ungültige Ausgaben werden nie gespeichert oder gerendert.
- Tests: ungültige Testantworten (falscher Typ, KI-Faktenfeld, unbekannter Abschnitt) werden abgelehnt.

## Modul E – Website-Editor

### F-033 Live-Vorschau
P0 · M5 · abhängig: F-029 · Status: offen
- Änderungen im Editor erscheinen in der Vorschau ohne Speichern (< 1 s).

### F-034 Farben ändern
P0 · M5 · abhängig: F-033 · Status: offen
- Primär-, Sekundär-, Akzentfarbe usw. per Farbwähler; Kontrastwarnung.
- Erzeugt `theme.setColors`.

### F-035 Schriftarten ändern
P0 · M5 · abhängig: F-033 · Status: offen
- Auswahl aus kuratierter Liste lokal einbettbarer Schriften (Lizenz geprüft, keine externen Font-CDNs).

### F-036 Layoutvarianten wechseln
P1 · M5 · abhängig: F-033 · Status: offen
- Gesamtvariante und Variante je Abschnitt wählbar.

### F-037 Texte direkt bearbeiten
P0 · M5 · abhängig: F-033 · Status: offen
- Textfelder im Editor bearbeitbar; Faktenfelder erhalten dabei Herkunft `user`.
- Eingaben werden escaped gerendert (kein HTML).

### F-038 Bilder austauschen
P1 · Ph6 · abhängig: F-033 · Status: offen
- Upload JPG/PNG/WebP (Größenlimit), Inhaltsprüfung, Neuencodierung, Metadaten (EXIF) entfernen, Alt-Text Pflicht.

### F-039 Seitenabschnitte hinzufügen oder entfernen
P1 · M5 · abhängig: F-033 · Status: offen
- Abschnittskatalog; neue Abschnitte mit leeren, als fehlend markierten Fakten statt Beispieldaten.

### F-040 Änderungswünsche per Texteingabe
P0 · M5 · abhängig: [AI], F-033 · Status: offen
- Freitext → `ChangeOperation[]`; nur Textoperationen und Design-Operationen erlaubt, keine Faktenänderungen durch KI.
- Wünsche außerhalb der Standardoperationen werden als „nicht automatisch umsetzbar“ erkannt und erklärt.
- Zählt gegen das KI-Änderungslimit.

### F-041 KI-Änderung vor Übernahme prüfen
P0 · M5 · abhängig: F-040 · Status: offen
- Vorher/Nachher-Vorschau und Liste der Änderungen; Übernehmen oder Verwerfen.

### F-042 Änderungen rückgängig machen
P0 · M5 · abhängig: F-014 · Status: offen
- Mehrstufiges Rückgängig im Editor; nach Speichern Rückkehr zur Vorversion.

### F-043 Mobil-, Tablet- und Desktop-Vorschau
P0 · M2 · abhängig: F-029 · Status: offen
- Umschalter mit festen Breiten; Vorschau funktioniert per Tastatur bedienbar.

## Modul F – Branchenkomponenten

Gemeinsame Kriterien für alle Komponenten: semantisches HTML, responsive, mind. 2 Varianten (außer wo angegeben), Faktenfelder mit Herkunft, leere Fakten werden in der Vorschau als „Angabe fehlt“ markiert und **im Export ausgeblendet**, Snapshot- und Barrierefreiheitstest (axe).

### F-044 Vereinsveranstaltungen
P1 · M2/M4 · Status: offen — Liste mit Datum, Titel, Ort, Beschreibung; vergangene Termine automatisch als vergangen markiert; keine erfundenen Termine.

### F-045 Sponsoren
P2 · Ph6 · Status: offen — Logos/Namen mit optionalem Link (`rel="sponsored noopener"`).

### F-046 Mitglieder- und Teamdarstellung
P1 · M2/M4 · Status: offen — Name, Funktion, optional Foto; Fotos nur mit bestätigten Rechten.

### F-047 Musiker- und DJ-Auftritte
P1 · M2/M4 · Status: offen — Gigs mit Datum, Ort, Ticketlink; vergangene ausblendbar.

### F-048 Booking-Anfrage
P2 · Ph7 · abhängig: Formularversand · Status: offen — Statische Seiten können keine Formulare selbst versenden; Lösung (z. B. `mailto`, Formularendpunkt der Plattform) ist eine Architekturentscheidung mit Datenschutzbezug → Rückfrage. Bis dahin nur Kontakt-Hinweis.

### F-049 Bildergalerie
P0 · M2 · Status: offen — Raster, Lazy Loading, Alt-Texte Pflicht, ohne externe Skripte.

### F-050 Leistungen und Produkte
P0 · M2 · Status: offen — Karten/Liste mit Titel, Beschreibung, optional Preis (Fakt).

### F-051 Öffnungszeiten
P0 · M2 · Status: offen — strukturierte Wochentage + Sonderzeiten, maschinenlesbar (schema.org `OpeningHoursSpecification`).

### F-052 Referenzprojekte
P2 · Ph6 · Status: offen — Projekt mit Bildern, Kurzbeschreibung, Ort optional.

### F-053 Kontaktinformationen
P0 · M2 · Status: offen — Adresse, Telefon (`tel:`), E-Mail (`mailto:`), optional Karte nur als Link (keine eingebetteten Drittanbieter-Karten ohne Einwilligung).

## Modul G – Kauf und Export

### F-054 Kostenlosen und gekauften Projektstatus unterscheiden
P1 · Ph6 · Status: offen — `projects.purchase_status`; Export-Schaltfläche abhängig vom Status; Status nur serverseitig durch Zahlungsereignis änderbar.

### F-055 Einmaligen Webseitenkauf ermöglichen
P1 · Ph6 · Status: offen — Kauf je Projekt zum konfigurierten Preis (vorläufig 99 € netto).

### F-056 Stripe-Zahlung integrieren
P1 · Ph6 · Status: offen — Stripe Checkout; Webhook mit Signaturprüfung und Idempotenz (`stripe_events`); Testmodus in Entwicklung; Steuerbehandlung nach Rückfrage.

### F-057 Statischen Produktions-Build erzeugen
P0 · M6 · Status: offen — `renderSite` im Produktionsmodus: alle Seiten, Assets, minifiziertes CSS, `sitemap.xml`, `robots.txt`, 404-Seite, relative Pfade.

### F-058 Vollständigen ZIP-Export bereitstellen
P0 · M6 · Status: offen — ZIP mit allen Dateien, Download über signierte URL mit kurzer Gültigkeit; im MVP ohne Kaufprüfung (Feature-Flag `EXPORT_REQUIRES_PURCHASE=false`, sichtbar gekennzeichnet).

### F-059 Installationsanleitung generieren
P0 · M6 · Status: offen — `README-INSTALLATION.md` (Deutsch) im ZIP: lokal öffnen, auf Webspace hochladen, Hinweis auf fehlende Pflichtangaben.

### F-060 Export auf technische Vollständigkeit prüfen
P0 · M6 · Status: offen — `verifyStaticSite`: interne Links/Assets vorhanden, keine Verweise auf SaaS-Domain, valides Grundgerüst, Pflichtseiten-Warnungen; Bericht wird gespeichert und angezeigt. E2E: ZIP entpacken, mit lokalem statischen Server öffnen, Playwright prüft Navigation.

## Modul H – Hosting und Deployment (Phase 7)

### F-061 Temporäre Vorschau-Adresse — P1 · teilbarer, zeitlich begrenzter, nicht erratbarer Link; `noindex`.
### F-062 Kundenseite veröffentlichen — P1 · über `DeploymentProvider`; nur aktive Abos mit Hosting.
### F-063 Eigene Domain verbinden — P1 · Domain hinzufügen, Verifizierung, TLS durch Anbieter.
### F-064 DNS-Anleitung — P1 · anbieterspezifische Schritt-für-Schritt-Anleitung mit konkreten Einträgen.
### F-065 Deploymentstatus anzeigen — P1 · Status (wartend, läuft, live, fehlgeschlagen) inkl. Fehlermeldung.
### F-066 Veröffentlichung nur nach Freigabe — P1 · ausdrückliche Bestätigung je Veröffentlichung durch Rolle ≥ admin, protokolliert.
### F-067 Rollback — P1 · frühere veröffentlichte Version erneut ausrollen, protokolliert.
### F-068 Hostingstatus überwachen — P2 · periodische Erreichbarkeitsprüfung, Benachrichtigung bei Ausfall.

Akzeptanzkriterien werden zu Beginn von Phase 7 nach Wahl des Anbieters (ADR-011) verfeinert.

## Modul I – Abonnements und Credits

### F-069 Abonnement auswählen — P1 · Ph6 · Tarifseite aus `plans`, Checkout im Abo-Modus.
### F-070 Stripe-Abonnement verwalten — P1 · Ph6 · Stripe Customer Portal; Status per Webhook synchronisiert.
### F-071 KI-Credit-System — P1 · Ph6 · `credit_ledger` mit monatlicher Gutschrift je Tarif; Abbuchung je KI-Auftrag; Saldo sichtbar.
### F-072 Nutzungsgrenzen durchsetzen — P0 · M4
- Limits (Projekte, Importe, Generierungen, KI-Änderungen) aus `plans` werden serverseitig vor jedem Job geprüft, atomar (keine Überschreitung durch parallele Anfragen).
- Verständliche Meldung bei erreichtem Limit.
### F-073 Kosten je KI-Auftrag protokollieren — P0 · M4 · jede KI-Anfrage erzeugt `ai_usage`-Eintrag mit Job-Bezug; Summen je Organisation abfragbar.
### F-074 Rate-Limiting und Missbrauchsschutz — P0 · M3
- Begrenzung je Benutzer und IP für Login, Import, KI-Aufrufe (Postgres-basiert im MVP).
- Importe werden je Zieldomain gedrosselt, um fremde Server nicht zu belasten.
### F-075 Tarifwechsel und Kündigung — P1 · Ph6 · Up-/Downgrade, Kündigung zum Periodenende; Verhalten bei Hosting nach Kündigung festlegen (Rückfrage).

## Modul J – Sprachgesteuerter KI-Webmaster (Ausbaustufe, Phase 8)

Architekturvorgaben bereits jetzt: Sprache wird zu Text und läuft dann durch dieselbe Änderungspipeline wie F-040 (`classifyRequest` → `proposeChanges` → `ChangeOperation[]` → Vorschau → Bestätigung). `change_requests.input_kind = 'voice'`.

### F-076 Spracheingabe aufnehmen — P3 · Aufnahme im Browser mit Einwilligung, sichtbarer Aufnahmestatus, max. Dauer.
### F-077 Sprache transkribieren — P3 · über `Transcriber` (Anbieterwahl ADR-010); Transkript vor Verarbeitung anzeigen und korrigierbar.
### F-078 Änderungsabsicht erkennen — P3 · Absicht + betroffene Abschnitte; bei Unklarheit Rückfrage statt Raten.
### F-079 Bestehende Module per Sprache bearbeiten — P3 · Text-/Designoperationen auf bestehende Abschnitte.
### F-080 Neue Standardmodule per Sprache hinzufügen — P3 · `section.add` aus Katalog; Fakten bleiben leer/fehlend bis Benutzer sie nennt.
### F-081 Vorschau der Änderung erstellen — P3 · wie F-041.
### F-082 Änderung bestätigen oder verwerfen — P3 · per Klick oder Sprachbefehl.
### F-083 Bestätigte Änderung veröffentlichen — P3 · nur mit Hosting-Abo, Freigabe wie F-066.
### F-084 Komplexe Entwicklungswünsche erkennen und gesondert behandeln — P3 · Wünsche ohne Standardoperation (Shop, Login-Bereich, Fremdintegration) werden als `complex_request` gespeichert, dem Benutzer erklärt und nicht automatisch umgesetzt.
