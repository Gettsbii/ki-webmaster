# PRODUCT.md – Produktvision, Zielgruppen, Geschäftsmodell

Arbeitstitel: **KI-Webmaster** (vorläufig)

## 1. Vision

„Alte Webseite eingeben, modernen Entwurf erhalten und die neue Webseite später einfach per Sprache weiterentwickeln.“

Viele kleine Organisationen haben eine veraltete Webseite, aber weder Budget für eine Agentur noch Zeit, sich in Baukastensysteme einzuarbeiten. KI-Webmaster übernimmt die vorhandenen Inhalte, baut daraus einen modernen, responsiven Entwurf und macht die Pflege so einfach wie das Formulieren eines Wunsches.

## 2. Zielgruppen

| Zielgruppe | Typische Inhalte | Besondere Bedürfnisse |
|---|---|---|
| Vereine | Veranstaltungen, Vorstand/Team, Sponsoren, Mitgliedschaft, Kontakt | Mehrere Bearbeiter, ehrenamtlich, wenig Technikwissen |
| Musiker | Auftritte, Hörproben/Videos, Bio, Galerie, Booking | Aktuelle Termine, Pressetexte |
| DJs | Gigs, Mixe, Booking-Anfrage, Galerie | Booking-Fokus, Optik wichtig |
| Handwerksbetriebe | Leistungen, Referenzprojekte, Öffnungszeiten, Kontakt, Einzugsgebiet | Vertrauen, Erreichbarkeit, Impressumspflicht |
| Kleinstunternehmen | Leistungen/Produkte, Öffnungszeiten, Kontakt | Schnell, günstig, rechtssicher |

Persona-Beispiel (fiktiv, nur zur Illustration): Kassenwart eines Sportvereins, pflegt die Webseite nebenbei, möchte Termine ändern, ohne HTML anzufassen.

## 3. Kernnutzen

1. **Import statt Neuanfang:** Bestehende Inhalte werden übernommen, nicht neu geschrieben.
2. **Moderner Entwurf in Minuten:** Branchenspezifische Struktur und Design.
3. **Einfaches Bearbeiten:** Farben, Schriften, Texte, Bilder, Abschnitte – mit Vorschau für Mobil, Tablet, Desktop.
4. **Eigentum:** Statischer ZIP-Export, der überall läuft – kein Lock-in.
5. **Pflege per Sprache (Ausbaustufe):** Änderungswunsch sprechen, Vorschau prüfen, freigeben.

## 4. Was das Produkt bewusst nicht tut

- Es erfindet keine Unternehmensdaten, Termine, Kontaktdaten oder rechtlichen Pflichtangaben (Impressum, Datenschutzerklärung). Fehlen sie, werden sie als fehlend markiert und vom Benutzer ergänzt.
- Es erzeugt keinen frei programmierten Anwendungscode für jede Änderung; komplexe Entwicklungswünsche (z. B. Onlineshop, Mitgliederbereich) werden erkannt und gesondert behandelt (F-084).
- Es ist kein allgemeiner Website-Baukasten mit freiem Pixel-Layout.

## 5. Benutzerabläufe

### 5.1 Hauptablauf MVP (Import → Entwurf → Bearbeiten → Export)

1. Benutzer registriert sich bzw. meldet sich an.
2. Neues Projekt anlegen, URL der bestehenden Webseite eingeben.
3. System prüft die URL, lädt bis zu fünf Unterseiten sicher, extrahiert Texte, Navigation, Bilder, Metadaten. Fortschritt und Fehler sind sichtbar.
4. Importergebnis wird angezeigt: erkannte Branche, Inhalte, **markierte unsichere oder fehlende Angaben**. Benutzer bestätigt die Rechte an den importierten Inhalten.
5. KI erzeugt ein strukturiertes Webseitenmodell inkl. Designvorschlag. Ergebnis wird validiert.
6. Vorschau (Mobil/Tablet/Desktop) erscheint.
7. Benutzer ändert Farben, Schriften, Texte oder formuliert einen Änderungswunsch („Mach den Einleitungstext kürzer“). KI-Änderungen werden als Vorschlag mit Vorher/Nachher angezeigt und erst nach Bestätigung übernommen.
8. Jede übernommene Änderung erzeugt eine neue Version; Rückgängig und Wiederherstellen sind möglich.
9. Benutzer erzeugt einen ZIP-Export (im MVP ohne Bezahlung), inkl. Installationsanleitung. Export wird vor Auslieferung technisch geprüft.

### 5.2 Kaufablauf (nach MVP)

Kostenloses Projekt → „Webseite kaufen“ → Stripe Checkout → Projekt gilt als gekauft → ZIP-Export freigeschaltet.

### 5.3 Abonnement und Hosting (nach MVP)

Tarif wählen → Stripe-Abo → Veröffentlichung auf unterstütztem Hoster nach ausdrücklicher Freigabe → eigene Domain verbinden (DNS-Anleitung) → Rollback auf frühere Version möglich.

### 5.4 Sprachgesteuerte Pflege (Ausbaustufe)

Sprachaufnahme → Transkription → Änderungsabsicht erkennen → `ChangeOperation`s vorschlagen → Vorschau → Bestätigen/Verwerfen → bei Abo mit Hosting: Veröffentlichung nach Freigabe. Komplexe Wünsche werden nicht automatisch umgesetzt, sondern als Anfrage erfasst.

## 6. Geschäftsmodell

Alle Preise, Limits und Leistungsumfänge sind **konfigurierbar** (Tabelle `plans`, siehe `docs/DATA_MODEL.md`) und nicht im Code fest verdrahtet. Die folgenden Werte sind vorläufige Testwerte des Auftraggebers.

| Stufe | Preis (vorläufig) | Enthalten (vorläufig, zu konkretisieren) |
|---|---|---|
| Kostenlos | 0 € | Registrierung, begrenzter Import, ein Erstentwurf, wenige KI-Änderungen, Vorschau |
| Einmalkauf | 99 € netto | Vollständiger statischer ZIP-Export eines Projekts |
| Abo S | 9,90 €/Monat | Hosting + Pflege, begrenzte KI-Funktionen |
| Abo M | 19,90 €/Monat | wie S, höhere Kontingente |
| Abo L | 39,90 €/Monat | wie M, höhere Kontingente, ggf. Sprachfunktion |

**Offene Punkte (Entscheidung Jens):** konkrete Kontingente je Stufe (Importe, Generierungen, KI-Änderungen, Credits), Umsatzsteuerbehandlung (z. B. Stripe Tax), ob der Einmalkauf Hosting ausschließt, Abgrenzung der Abo-Stufen.

## 7. Erfolgskriterien MVP

Siehe Definition of Done in `docs/ROADMAP.md`, Abschnitt „MVP“.
