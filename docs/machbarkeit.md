# Live-Umfragen in ChurchTools

## Entscheidung für den Prototyp

Eine offene Publikumsumfrage ist mit der vorhandenen ChurchTools-API und ohne zusätzlichen Server machbar. Die Gäste brauchen kein Konto. Für den ersten Prototyp reicht ein einziger gleichzeitig aktiver Raum pro Installation. Dieselbe Freigabe lässt sich für aufeinanderfolgende Veranstaltungen wiederverwenden.

## Was geprüft wurde

- Die lokale Instanz meldete ohne Cookies die Gast-ID `-1`. Für die bestehende Erweiterung Survey waren beim Abruf keine Kategorien für Gäste sichtbar. Ihre Rechte blieben unverändert.
- Ein temporärer PHP-Integrationstest im ChurchTools-Checkout `60044a4f1e` legte in der separaten Integrationsdatenbank ein Modul und zwei Kategorien an. Der Test lief mit 14 erfolgreichen Assertions. Die Testdaten wurden wieder entfernt.
- Der Gast konnte das Modul und die öffentliche Frage abrufen und eine Stimme speichern (HTTP 201). Die private Kategorie war im Katalog unsichtbar. Lesen der Stimmen, Ändern und Löschen der abgegebenen Stimme, Ändern der Frage und Schreiben in die private Kategorie scheiterten jeweils mit HTTP 403. Nach dem Wechsel zum berechtigten Benutzer war die Stimme abrufbar.
- Der Test prüfte API-Routen, Rechte und Speicherung. Der komplette Weg vom QR-Scan bis zur Abgabe im ausgeloggten Handy-Browser und die Last mit vielen Geräten sind noch offen.

## Aufbau und Rechte

| Bereich | Öffentlicher Benutzer | Moderation |
|---|---|---|
| Erweiterung | `view` | `view` |
| Kategorie „Live“ | `view custom category` nur für diese Kategorie | Frage und Status aktualisieren |
| Einträge in „Live“ | `create custom data` nur für diese Kategorie | Antworten lesen und nach der Archivierung aufräumen |
| Vorlagen, weitere Fragen, Archiv | Keine Freigabe | Verwalten |

Die drei Gastrechte müssen bei der Einrichtung explizit gesetzt werden. Keine pauschale Freigabe für alle Kategorien. In die Metadaten von „Live“ gehören nur veröffentlichte Inhalte. Die API liefert alle für den Benutzer sichtbaren Kategorien zusammen. Für das Feld `data` gilt ein Limit von 2.000 Zeichen. Für längere Fragen wäre ein separater öffentlich lesbarer Status-Eintrag sinnvoll.

1. Die Moderation veröffentlicht die aktuelle Frage mit Durchführungs-ID, Runden-ID, Status und Optionen. Der QR-Code verweist auf die Teilnahmeansicht derselben ChurchTools-Instanz. Beim Fragenwechsel bleibt der Link gültig.
2. Das Handy liest den Status. Pro Abgabe erzeugt es mit einem POST einen eigenen Eintrag mit Runden-ID, Abgabe-ID und Antwort. Es fragt keine fremden Antworten ab. Namen und Personen-IDs sind für diese Funktion entbehrlich.
3. Die angemeldete Präsentation lädt die Einträge, prüft Format, Runde und gültige Optionen, entfernt doppelt übertragene Abgabe-IDs und berechnet die Ergebnisse lokal. Bei Wortwolken können Begriffe vor der Anzeige freigegeben werden.
4. Beim Schließen speichert die Moderation den ausgewerteten Stand privat. Spätere Einträge ändern dieses Ergebnis nicht. Die API selbst kennt den Abstimmungsstatus nicht und akzeptiert bei bestehendem Schreibrecht weiterhin Einträge.

Survey (`6bc33b3`) ist eine gute Referenz für den API-Client und die QR-Teilnahme. In `src/form/SurveyForm.vue` und `src/composables/useSurvey.ts` werden vor dem Speichern Einträge gelesen. Die neue Teilnahmeansicht braucht einen eigenen Schreibweg, damit das Leserecht für Stimmen entfallen kann. Der Entwicklungslogin des Boilerplates sollte für den Gasttest deaktiviert bleiben.

## Diagramme

Ein temporärer Test in Chromium mit Vue 3.5 und [TanStack Charts](https://github.com/TanStack/charts) 1.5.1 verwendete nur eine direkt eingebundene Diagrammbibliothek. [Balken](https://tanstack.com/charts/latest/docs/reference/marks/bar-and-rect) zeigen die Anzahl je Option. Für die Wortwolke misst der Browser die Textbreiten. Eine eigene Funktion ordnet die Wörter von groß nach klein um die Mitte an und vermeidet Überschneidungen. TanStack zeichnet die [Textmarkierungen](https://tanstack.com/charts/latest/docs/concepts/marks-and-layering). TanStack bringt intern D3-Module mit. Der Test importierte weder D3 noch d3-cloud direkt.

Beim Wechsel von 29 auf 30 Beispielwörter und einer geänderten Balkenlänge blieben in beiden Zuständen alle Wörter sichtbar und überlappten sich nicht. Für die Beameransicht sind noch sehr lange Wörter, Platzmangel und möglichst stabile Wortpositionen bei häufigen Updates zu prüfen.

![Browser-Test mit Beispieldaten](tanstack-test.png)

## Grenzen und nächster Praxistest

- Der QR-Link erleichtert den Einstieg. Jeder mit öffentlichen Rechten kann die veröffentlichte Frage abrufen. Eine verlässliche Beschränkung auf eine Stimme je Person oder Schutz vor automatisierten Eingaben lässt sich allein mit diesem Modell nicht erzwingen. Es eignet sich für Stimmungsbilder, nicht für verbindliche Wahlen.
- Die Werte-API liefert alle Einträge einer Kategorie. Deshalb nur die Präsentation regelmäßig abrufen lassen und abgeschlossene Runden nach gesicherter Archivierung aus dem aktiven Bestand entfernen. Auf den Handys nur den Status abrufen, zeitlich versetzt und bei inaktiven Tabs pausiert.
- Bei fünf Sekunden Intervall ergeben 100 Handys im Mittel 20 Statusabrufe pro Sekunde, 500 Handys bereits 100. Dazu kommen Stimmabgaben und Ergebnisabrufe. Das ist eine Rechnung, keine gemessene Kapazität.
- Zuerst eine Einfachauswahl mit zwei ausgeloggten Browsern und einer angemeldeten Präsentation durchspielen. Danach auf einer isolierten Testinstanz gleichzeitiges Absenden, Anzahl gespeicherter Antworten, Fehlerquote und Verzögerung bis zur Anzeige messen. Den automatischen Fragenwechsel bei hoher Last mit einem manuellen Abruf der nächsten Frage vergleichen.
