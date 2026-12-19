# UI- und Designkonzept für Live-Umfragen

Arbeitsentwurf für die ChurchTools-Erweiterung. „Live-Umfragen“ ist der Arbeitstitel. Das [Fachkonzept](fachkonzept.md) beschreibt den Ablauf und die [Machbarkeitsprüfung](machbarkeit.md) die technischen Grenzen.

## Ein Gemeindetag aus Sicht der Moderation

Am Freitag bereitet Eva drei Fragen vor. Sie prüft auf der Handyvorschau, ob man die Antwortmöglichkeiten gut auseinanderhalten kann. Am Sonntag öffnet sie die Durchführung am Beamer und wechselt für die Moderation auf ihr Handy. Nach der ersten Abstimmung bespricht sie die Ergebnisse, bevor sie die Wortwolke öffnet. Dort prüft sie neu eingehende Begriffe. Nach dem Gottesdienst ruft sie die Ergebnisse über die Vorlage wieder auf.

Aus diesem Ablauf ergeben sich drei gestalterische Prioritäten.

1. **Wieder einsteigen.** Die laufende Veranstaltung ist auf der Übersicht sofort erreichbar. Ein erneuter Aufruf startet keine zweite Runde.
2. **Änderungen einschätzen.** Die Vorschau im Editor verwendet Beispiele. „Jetzt im Saal“ gibt in der Moderation den zuletzt bestätigten öffentlichen Stand wieder.
3. **Bewusst weiterschalten.** Eine private Auswahl ist jederzeit möglich. Eine beschriftete Aktion veröffentlicht die Frage. Das Schließen einer Abstimmung und das Zeigen des Ergebnisses sind unabhängig.

## Navigation

Die Erweiterung läuft innerhalb von ChurchTools. Eine schmale Kopfzeile verbindet die drei Ansichten. **Übersicht** ist der Einstieg. **Editor** führt zur zuletzt geöffneten Vorlage, beim ersten Besuch zur Erstellung einer Umfrage. **Moderation** erscheint bei einer laufenden Durchführung mit einem zusätzlichen Statuspunkt. Die Auswahl wird auch in der URL abgebildet. Ein Neuladen oder Zurückgehen beendet keine Veranstaltung.

Die öffentliche Teilnahme hat eine eigene reduzierte Ansicht. Gäste sehen im QR-Link keine Verwaltungsnavigation. Die Präsentation öffnet die Moderation über **Beamer öffnen** in einem separaten, angemeldeten Fenster. Sie kann dort ins Vollbild wechseln. Ein zweites Gerät kann über **Moderation fortsetzen** übernehmen. Für die erste Version ist eine steuernde Person vorgesehen.

## 1. Dashboard

**Meine Umfragen** steht links, **Neue Umfrage** rechts. Die wichtigste Unterscheidung ist die zwischen der aktuellen Veranstaltung und künftig verwendbaren Vorlagen.

- **Wenn etwas läuft**, steht direkt darunter ein dunkelgrüner Bereich mit dem Titel der Durchführung, Frage, Typ, Abgaben und dem auffälligen Button **Moderation fortsetzen**. Die kleine Vorschau zeigt nur bereits veröffentlichte Inhalte. Bei verdeckten Ergebnissen ist der Fragetext zu sehen. Weitere Starts entfallen, bis die aktuelle Veranstaltung beendet ist.
- **Ohne laufende Veranstaltung** beginnt direkt die Vorlagenliste. **Starten** öffnet nach einer Prüfung den Warteraum. Die erste Frage bleibt geschlossen, bis die Moderation sie freigibt.
- **Vorlagen** erscheinen als kompakte Zeilen. Der Titel und die Anzahl der Fragen sind wichtiger als Datum und Typ. Direkt erreichbar sind **Bearbeiten**, **Ergebnisse** bei vorhandenen Durchführungen und **Starten** bei freiem Raum. Seltene Aktionen wie Duplizieren und Archivieren gehören in ein Menü. Ein Typ-Symbol steht bei gemischten Vorlagen für die Einstiegsfrage.
- **Ergebnisse** zeigt die bisherigen Durchführungen nach Datum mit der jüngsten zuerst. Die Auswahl führt zu den gespeicherten Fragerunden. Bei erneutem Start bleiben ältere Stände verfügbar.
- **Erster Besuch** zeigt eine kurze Einladung zur ersten Umfrage. Falls Gastrechte fehlen, führt ein gesonderter Hinweis zur Einrichtung. Vorlagen lassen sich bereits bearbeiten.

Bei wenigen Vorlagen genügen die Zeilen. Suche und Filter kommen erst hinzu, wenn die Liste unübersichtlich wird.

## 2. Umfrage-Editor

Die Kopfzeile enthält Zurück, den direkt bearbeitbaren Titel, den Speicherstatus und **Durchführen**. Bei einer laufenden Veranstaltung führt **Zur Moderation** zur aktiven Durchführung. Bearbeitet die Person deren Vorlage, steht oberhalb des Editors „Änderungen gelten ab der nächsten Durchführung“.

| Bereich am Desktop | Inhalt | Verhalten |
|---|---|---|
| Links, etwa 23 % | Nummerierte Fragen mit Typ und Text | Auswählen, hinzufügen, umsortieren. Die Auswahl erhält einen Rahmen und eine getönte Fläche. |
| Mitte, etwa 47 % | Vorschau für Beamer oder Handy | Aktualisiert sich beim Tippen. Beispielwerte sind gekennzeichnet. Die Handyansicht prüft den Platzbedarf. |
| Rechts, etwa 30 % | Fragetext und Einstellungen | Zeigt die zum Fragetyp passenden Felder. Verschieben, Duplizieren und Löschen stehen unterhalb der Eingaben. |

**Neue Frage.** Die Typauswahl zeigt Wortwolke, Einfachauswahl, Mehrfachauswahl und Skala mit je einem kurzen Beispiel. Nach der Auswahl erhält der Fragetext den Fokus. Die erste Frage einer neuen Vorlage benötigt keinen zusätzlichen Klick auf „Hinzufügen“.

| Typ | Felder | Voreinstellung |
|---|---|---|
| Einfachauswahl | Mindestens zwei unterschiedliche Optionen, Reihenfolge | Ergebnis verdeckt |
| Mehrfachauswahl | Optionen und maximale Zahl gewählter Antworten | Ergebnis verdeckt |
| Wortwolke | Ein Eingabefeld für beliebig viele aufeinanderfolgende Abgaben, optionale Prüfung vor Veröffentlichung | Keine Freigabe notwendig, Ergebnis sichtbar |
| Skala | Beschriftung der beiden Pole und Wertebereich | 1 bis 5, Ergebnis verdeckt |

**Speichern.** Entwürfe dürfen unvollständig sein. Nach einer kurzen Schreibpause wechselt der Status von „Speichert …“ zu „Gespeichert“, sobald ChurchTools bestätigt hat. Bei einem Fehler bleiben Eingaben erhalten. „Speichern fehlgeschlagen“ bietet **Erneut versuchen** an. Beim Verlassen mit ungesicherten Änderungen erscheint eine Rückfrage.

**Prüfen.** Vor dem Start werden fehlende Angaben, doppelte Optionen und ein zu großer öffentlicher Frageninhalt an der jeweiligen Frage markiert. Der erste Fehler ist direkt erreichbar. Beispiel für einen verständlichen Hinweis ist „Frage 2 braucht noch eine zweite Antwortoption“. Der Wechsel in die Moderation erfordert einen erfolgreich gespeicherten Stand.

## 3. Moderation

Die Moderation zeigt oben Titel und Zeitpunkt der Durchführung. **Beamer öffnen** ist von **Durchführung beenden** räumlich getrennt. Das Beenden verlangt eine Bestätigung mit dem Namen der Veranstaltung und dem Hinweis, dass die Teilnahme für alle endet.

**Links** liegt die öffentliche Ansicht „Jetzt im Saal“. Sie zeigt ausschließlich die freigegebene Projektion. Bei verdeckter Verteilung erscheint darunter zusätzlich **Ergebnis · Nur für dich**. Diese private Auswertung und die Liste der wartenden Begriffe bleiben außerhalb der Projektion. Bei Verbindungsproblemen wird die Vorschau als „Letzter bestätigter Stand“ mit Uhrzeit markiert.

**Rechts** stehen Status, Abgaben, aktueller Fragetext und die primäre Aktion. Darunter folgen die Schalter für Ergebnis und QR-Code sowie die Vorschau der nächsten Frage. Mit **Frage vormerken** lässt sich die Reihenfolge ändern, ohne im Saal etwas umzuschalten.

| Situation | Hauptaktion | Was anschließend geschieht |
|---|---|---|
| Warteraum | Erste Frage öffnen | Die Handys zeigen das Eingabeformular. |
| Frage offen | Abstimmung schließen | Abgaben werden abgeschlossen. Der Sichtbarkeitszustand des Ergebnisses bleibt bestehen. |
| Stand wird gesichert | Wird gespeichert … | Weitere Wechsel sind gesperrt. Bei einem Fehler bleibt die aktuelle Runde erhalten. |
| Frage geschlossen | Nächste Frage öffnen | Die vorgemerkte Frage startet mit ihren eigenen Anzeigeeinstellungen. |
| Letzte Frage geschlossen | Durchführung beenden | Ein Bestätigungsdialog schützt vor einem versehentlichen Abschluss. |

Die sekundären Aktionen heißen jeweils **Ergebnis zeigen** oder **Ergebnis ausblenden**, **QR-Code zeigen** oder **QR-Code ausblenden**. Die Statuszeile nennt den aktuellen Zustand, die Schaltfläche die Wirkung des nächsten Klicks. Die Moderation kann nach dem Schließen ein Wartebild zeigen. Über die Fragenliste bleiben Rückblick und Wiederholung erreichbar. Eine Wiederholung beginnt nach Bestätigung eine eigene Runde.

**Wortwolke.** Standardmäßig erscheint jeder neue Begriff direkt auf dem Beamer. Einzelne Begriffe lassen sich nachträglich ausblenden. Bei aktivierter Vorabprüfung erscheint jeder neue Begriff zuerst in der Moderation mit Häufigkeit und den Aktionen **Freigeben** und **Ausblenden**. Die Liste behält ihre Reihenfolge, wenn neue Nennungen eintreffen. Der nächste Eintrag darf beim Antippen nicht unter den Finger springen. Entscheidungen können zurückgenommen werden. Ein verborgener Begriff bleibt bei erneuter Nennung verborgen. Der Abschluss veröffentlicht keine wartenden Begriffe.

## Gestaltung

Der aktuelle Entwurf behält die Farben von „Konfetti“ bei und reduziert die Dekoration. Die Projektion setzt auf große Schrift, klare Flächen und farbige Akzente. Blüten, Sterne und Wellen entfallen. Im Dashboard kennzeichnet ein schmaler Farbstreifen die Vorlage. Symbole bleiben für die Bedienung und zur Unterscheidung der Fragetypen erhalten.

| Einsatz | Helle Darstellung | Verwendung |
|---|---|---|
| Arbeitsfläche | `#F5F5FC` | Heller Hintergrund unter weißen Inhaltsflächen |
| Hauptaktion | `#4938EF` | Gefüllte Schaltfläche mit weißer Schrift |
| Projektion | `#3826D0` | Indigo mit weißem Fragetext |
| Akzente | `#FFE764`, `#64EFD7`, `#FFA2D1` | Titel, Status, Antwortoptionen und Wortwolke |
| Auswahl | `#EDEBFF` mit `#4432D5` | Markierte Frage und aktiver Zustand |
| Warnung | `#FFF0DB` mit `#924D14` | Offene Prüfungen und Hinweise |

- Seitenüberschriften 24 bis 30 px, Abschnittstitel 18 px, Eingaben mobil mindestens 16 px. Die Projektion wird auf das Beamerformat skaliert.
- Abstände in Schritten von 4 bis 8 px, 16 bis 24 px Innenabstand für Arbeitsbereiche. Abgerundete Ecken und feine Trennlinien grenzen zusammengehörige Bereiche ab.
- Symbole ergänzen Text. Alleinstehende Symbole erhalten einen zugänglichen Namen und eine Erklärung bei Fokus. Status und Fehler sind auch ohne Farbe eindeutig.
- Alle Aktionen funktionieren per Tastatur. Sichtbarer Fokus und Verschiebepfeile ergänzen das Ziehen von Fragen. Statusmeldungen stören die Texteingabe nicht. Größenänderungen der Wortwolke respektieren reduzierte Bewegung.
- In der Extension zeichnet TanStack Charts die Ergebnisse. Die Vorschau und die tatsächliche Präsentation sollen dieselben Komponenten verwenden. Für die Wortwolke ist die eigene Textplatzierung aus der Machbarkeitsprüfung vorgesehen.

### Warteraum vor der ersten Frage

Die Präsentation öffnet automatisch mit einer 16∶9-Startansicht. Sie gehört zur Durchführung und braucht keinen eigenen Eintrag im Editor. Links stehen „Gleich geht’s los“, der Veranstaltungstitel und die Einladung „QR-Code scannen & mitmachen“. Darunter steht „Einmal für alle Fragen. Ohne Anmeldung.“ Beide Hinweise stehen in dunkler Schrift auf einer weißen Fläche. Rechts erhält der QR-Code einschließlich weißem Rand etwa 37 % der Bildbreite. Die erste Frage bleibt bis zur Freigabe privat.

Mit **Erste Frage öffnen** wechselt der Beamer zur Frage. Derselbe QR-Code bleibt mit etwa 12 % der Bildbreite unten rechts sichtbar. **QR-Code vergrößern** zeigt vorübergehend wieder die große Einladung. Die aktuelle Runde läuft auf den Handys weiter. **Zur Frage** stellt das vorige Bild wieder her. Alle Steuerungselemente liegen außerhalb der Projektion.

Für den Praxistest die tatsächliche Teilnahme-URL mit unterschiedlichen Handys vom hinteren Sitzbereich aus scannen. Der Demo-Code enthält nur Beispieltext. Die endgültige Größe hängt auch von Projektor, Licht und Länge der Teilnahme-URL ab.

## Kleine Bildschirme

Die verfügbare Breite innerhalb von ChurchTools entscheidet über das Layout.

- **Über 850 px** stehen die drei Editorbereiche nebeneinander. Die Moderation nutzt etwa 60 % für die Projektion und 40 % für Steuerung und nächste Frage.
- **656 bis 850 px** wandert die Fragenliste über Vorschau und Einstellungen. Die Moderation bleibt zweispaltig, solange die Schaltflächen vollständig lesbar sind.
- **Bis 655 px** bekommen Eingaben im Editor Vorrang vor der Vorschau. Lange Fragenlisten sollen sich einklappen lassen. Die Moderation beginnt oben mit Status und Hauptaktion. Bei einer Wortwolke soll die Freigabe mit einem Tipp erreichbar sein. Touch-Ziele sind mindestens 44 px hoch.

## Was im nächsten Praxistest zählt

1. Findet die Moderation nach einem Gerätewechsel die laufende Durchführung ohne versehentlichen Neustart?
2. Erkennt sie beim Ändern der aktiven Vorlage, ab wann die Änderungen gelten?
3. Kann sie ein verdecktes Ergebnis ablesen und schließen, ohne es auf dem Beamer zu veröffentlichen?
4. Kann eine einzelne Person auf dem Handy Begriffe prüfen und gleichzeitig durch den Gottesdienst führen?
5. Bleibt die auf dem Beamer angezeigte Frage beim privaten Vormerken unverändert?

Der interaktive Entwurf verwendet lokale Beispiele. Er simuliert Bearbeitung, Moderation und Fragenwechsel. Produktiver Speicherstatus, echtes Zweitfenster, QR-Teilnahme, Synchronisation, vollständige Auswertungen und Fehlerbehandlung bleiben Aufgaben der Implementierung.
