# Live-Umfragen für ChurchTools

Erste Version auf Grundlage von `extension-boilerplate` (45bed16). Die Extension verwendet Vue, TypeScript und die bestehende ChurchTools-API. TanStack Charts zeichnet Balken und Wörter. Die Platzierung der Begriffe und die Erzeugung des QR-Codes laufen im Browser. Die installierte Extension braucht keinen weiteren Server.

## Lokal ausprobieren

Mit Node.js 24 und npm im Projektordner starten.

```sh
npm ci
npm run dev
```

Ohne `VITE_BASE_URL` simuliert der Entwicklungsserver die ChurchTools-API mit drei Vorlagen im Arbeitsspeicher. Den Link aus dem Terminal mit dem Pfad `/ccm/menti/` öffnen. Die Kennzeichnung **Lokale Demo** ist nur in diesem Modus sichtbar. Nach einem Neustart des Servers sind die Änderungen weg. Die Demo hat keine echte Benutzer- oder Rechteverwaltung und sollte nur lokal laufen.

1. Bei **Unser Gemeindetag** auf **Starten** klicken. **Beamer öffnen** zeigt den QR-Warteraum.
2. **Teilnahme öffnen** verwenden oder den kopierten Link in zwei getrennten Browserprofilen öffnen. Ein QR-Code mit `localhost` ist auf einem anderen Gerät nicht erreichbar.
3. **Erste Frage öffnen**, abstimmen und das Ergebnis einblenden. Die Abstimmung schließen und die nächste Frage öffnen. Der Teilnahmelink bleibt gleich.
4. Bei der Wortwolke mehrere Begriffe nacheinander einzeln absenden. Sie erscheinen automatisch. Die Moderation kann einzelne Begriffe ausblenden. Wer jede Eingabe vor der Anzeige freigeben möchte, aktiviert im Editor **Begriffe vorab prüfen**. **Durchführung beenden** führt zu den Ergebnissen. Ein neuer Start erzeugt einen neuen Link und unabhängige Runden.

## Installation in einer Testinstanz

1. Der voreingestellte Extension-Key ist `menti`. Für einen anderen Key vor dem Build `.env-example` nach `.env.local` kopieren und `VITE_KEY` ändern. Der Key muss dem Kürzel in ChurchTools entsprechen. `VITE_BASE_URL` dient nur der Entwicklung gegen eine andere Instanz und setzt einen dort erlaubten Browserzugriff voraus.
2. Mit `npm run deploy` das ZIP unter `releases/` erstellen. Der Befehl erzeugt ausschließlich lokale Dateien. Die ZIP-Datei enthält das Verzeichnis `dist/`.
3. Das Paket in einer eigenen ChurchTools-Extension installieren. Mit einem Administratorkonto mit Sicht auf alle Kategorien und dem Recht `create custom category` öffnen und **Kategorien einrichten** wählen. Vorlagen, Durchführungen und Live werden angelegt. Vorhandene Kategorien mit denselben Kürzeln werden wiederverwendet.
4. Die Rechte für diese Extension vergeben. Moderation und Beamer laufen im angemeldeten Browser. Der QR-Code öffnet direkt die Gastansicht. Die Rechteprüfung beim Start ruft die öffentlichen Kategorien und Berechtigungen ohne Anmeldecookies ab. Sie ändert keine Berechtigungen.
5. Mit zwei ausgeloggten Handys die tatsächlich erreichbare HTTPS-Adresse testen. Dabei auf automatische Fragenwechsel, fehlende Leserechte für Stimmen und die getrennte Anzeige der Moderation achten.

| Recht | Öffentlicher Benutzer | Moderation |
|---|---|---|
| `view` | Ja | Ja |
| `view custom category` | nur Live | alle drei |
| `edit custom category` | keines | nur Live |
| `view custom data` | keines | alle drei |
| `create custom data` | nur Live | Vorlagen und Durchführungen, zur eigenen Teilnahme zusätzlich Live |
| `edit custom data` | keines | Vorlagen und Durchführungen |

Für öffentliche Nutzer alle weiteren Rechte deaktiviert lassen. Für Live die konkrete Kategorie wählen. Eine pauschale Freigabe für alle Kategorien blockiert den Start. Für ein separates Beamerkonto reichen Modulansicht, Sicht auf die drei Kategorien und Leserechte für die Daten in Live und Durchführungen. Der Beamerlink gehört nur an befugte Personen.

## Speicherung und Grenzen

- Eine aktive Durchführung pro Installation und eine steuernde Person. Jede Durchführung speichert eine Kopie der Vorlage. Der aktuelle Stand und die aktuelle Frage stehen öffentlich in den Metadaten von `live`. Der Teilnahmelink ist keine Zugriffskontrolle.
- Die Teilnahmeansicht sendet pro Abgabe eine zufällige Abgabe-ID, die Runden-ID und die Eingabe. Sie fragt keine Stimmen ab. Bei Auswahlfragen und Skalen merkt sich der Browser die Abgabe lokal. Bei der Wortwolke ist jede erfolgreiche Eingabe eine eigene Abgabe. Bis zum Schließen bleiben weitere Eingaben möglich. Wiederholte Übertragungen derselben ID zählen einmal. Andere Geräte, gelöschter Speicher oder direkte API-Aufrufe können Mehrfachabgaben ermöglichen. Nur für informelle Umfragen verwenden.
- Gäste laden den Status im Vordergrund etwa alle fünf Sekunden. Moderation und Beamer prüfen den Raum und offene Abstimmungen alle zwei Sekunden, das aktive Archiv alle drei Sekunden. Die API liefert jeweils alle Einträge der Kategorie. Last und Kapazität müssen vor einem größeren Einsatz gemessen werden.
- Die Moderation speichert beim Schließen den zuletzt abgerufenen Stand. Zeitgleich eintreffende Abgaben können fehlen. Die API selbst erzwingt keinen Annahmeschluss. Abgeschlossene Ergebnisse bleiben unverändert.
- `surveys` enthält die Vorlagen, `archive` die Durchführungen, Ergebnisstände und Freigabeentscheidungen. Die Wortwolke zeigt je nach Platz bis zu 40 häufige sichtbare Begriffe. Die interne Liste enthält auch zurückgehaltene Begriffe. Rohantworten in `live` werden derzeit nicht automatisch gelöscht. Vor dem Einsatz eine Aufbewahrungsfrist und die Bereinigung festlegen. Keine vertraulichen Angaben abfragen.
- Rückblicke auf dem Beamer und erneutes Öffnen derselben Frage innerhalb einer Durchführung sind noch offen.

## Prüfungen

```sh
npm test
npm run typecheck
npx playwright install chromium
npm run test:e2e
npm run build
```

Die Browsertests starten eine eigene Demo auf Port 5188. Sie testen den Ablauf in getrennten Browserkontexten, das Speichern von Vorlagen, die Wiederverwendung einer Vorlage und das Beamerlayout. Die tatsächliche ChurchTools-Rechtevergabe wird damit nicht getestet.

Weitere Details stehen in [Machbarkeit](docs/machbarkeit.md), [Fachkonzept](docs/fachkonzept.md) und [UI-Konzept](docs/ui-design.md).
