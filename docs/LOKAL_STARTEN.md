# KI-Webmaster auf dem eigenen Computer starten

Mit dieser Anleitung läuft die App bei dir unter http://localhost:3000. Dort kann sie eine Webseite direkt über die Adresse einlesen (bis zu fünf Unterseiten) und mit Claude einen Plan und die neue Seite erstellen. Nur du siehst die App; nichts ist öffentlich.

## Einmalig einrichten (ca. 15 Minuten)

1. **Node.js installieren:** https://nodejs.org → Version „LTS“ (mindestens 22) herunterladen und installieren.
2. **Code holen:** Am einfachsten mit **GitHub Desktop** (https://desktop.github.com): mit deinem GitHub-Konto anmelden → „Clone a repository“ → `Gettsbii/ki-webmaster` → Ordner wählen.
3. **Terminal im Projektordner öffnen:**
   - Windows: In GitHub Desktop „Repository → Open in Command Prompt“ (oder im Ordner Rechtsklick → „Im Terminal öffnen“).
   - Mac: In GitHub Desktop „Repository → Open in Terminal“.
4. **Werkzeuge installieren** (im Terminal, Zeile für Zeile):
   ```
   npm install -g pnpm
   pnpm install
   ```
   Auf dem Mac bei einer Fehlermeldung zu Rechten: `sudo npm install -g pnpm` (fragt nach deinem Mac-Passwort).
5. **Claude-Zugang einrichten** (kostenpflichtig nach Verbrauch, siehe unten). Zwei Wege:
   - Mit dem Programm `ant` (falls installiert): `ant auth login` ausführen und im Browser bestätigen. Fertig, kein Schlüssel nötig.
   - Oder mit Schlüssel: Auf https://platform.claude.com anmelden, unter „Billing“ Guthaben aufladen, unter „API Keys“ einen Schlüssel erstellen. Dann im Ordner `apps/web` die Datei `.env.example` kopieren, die Kopie `.env.local` nennen und den Schlüssel hinter `ANTHROPIC_API_KEY=` einfügen. Diese Datei bleibt nur auf deinem Computer und wird nicht hochgeladen. Den Schlüssel bitte nirgends sonst einfügen, auch nicht im Chat.

## Starten

```
pnpm dev
```

Dann im Browser http://localhost:3000 öffnen. Beenden mit `Strg + C` im Terminal.

## Neuen Stand holen

In GitHub Desktop auf „Fetch origin“ und dann „Pull origin“ klicken, danach im Terminal `pnpm install` und `pnpm dev`.

## Kosten

Die App nutzt standardmäßig Claude Sonnet 5.5 ($2 je Million Eingabe-Token, $10 je Million Ausgabe-Token). Ein kompletter Entwurf (Plan, Kontaktdaten, bis zu fünf Seiten) liegt nach Schätzung bei etwa 20 bis 50 Cent, ein Änderungswunsch im Chat bei wenigen Cent. Der genaue Verbrauch steht im Anthropic-Konto unter „Usage“.

## Wenn etwas nicht klappt

- „Der Server ist nicht erreichbar“: Läuft im Terminal noch `pnpm dev`?
- „kein Claude-Zugang eingerichtet“: Schritt 5 prüfen; nach dem Ändern von `.env.local` die App neu starten.
- „Guthaben … aufgebraucht“: Im Anthropic-Konto unter „Billing“ aufladen.
- Eine Seite lässt sich nicht einlesen (z. B. wegen robots.txt oder Zeitüberschreitung): Im Arbeitsbereich „Stattdessen Text selbst einfügen“ nutzen.
