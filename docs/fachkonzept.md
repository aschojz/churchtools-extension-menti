# Live-Umfragen im Gottesdienst

Arbeitsentwurf für die erste Version. Eine Person führt durch die Veranstaltung. Die Gemeinde scannt einmal den QR-Code und bleibt bis zum Ende auf derselben Seite. Die Moderation bestimmt das Tempo, auch wenn zwischen zwei Fragen eine halbe Stunde liegt.

Die erste Version enthält im Editor ausschließlich Fragen. Eigene Inhaltsfolien für Texte, Bilder oder Bibelverse sind vorerst ausgeschlossen. Warteraum, Pause und Abschluss sind feste Ansichten der Präsentation.

## Was bleibt und was beginnt neu?

| Begriff | Beispiel | Was dazugehört |
|---|---|---|
| Umfrage | „Unser Gemeindetag“ | Wiederverwendbare Folge von Fragen, Optionen und Einstellungen für die Ergebnisanzeige |
| Durchführung | „Sonntag, 10 Uhr“ | Kopie der Umfrage zum Startzeitpunkt, eigener Teilnahmelink, aktueller Stand und Ergebnisse |
| Fragerunde | „Schwerpunkt, erster Durchgang“ | Eine konkrete Öffnung der Frage mit den zugehörigen Antworten, Freigaben und dem gespeicherten Ergebnis |

Die Umfrage kann auch nur eine Frage enthalten. Beim nächsten Gottesdienst erzeugt **Erneut durchführen** eine neue Durchführung mit leerem Antwortbestand und eigenem QR-Code. Ein alter Link zeigt weiterhin „Diese Umfrage ist beendet“. Änderungen an der Vorlage gelten erst für künftige Durchführungen. Der Stand einer laufenden oder abgeschlossenen Veranstaltung bleibt nachvollziehbar.

Ein Klick auf eine Frage in der Moderation öffnet zunächst nur die private Vorschau. Erst **Frage öffnen** ändert das Bild im Saal und gibt die Eingabe auf den Handys frei. So kann die Moderation die nächste Frage vorbereiten, während das Publikum noch das vorige Ergebnis diskutiert.

## Drei Oberflächen

Das [UI- und Designkonzept](ui-design.md) beschreibt Dashboard, Umfrage-Editor und Moderation sowie die Bedienung auf kleinen Bildschirmen.

### 1. Verwaltung und Moderation in ChurchTools

**Vorher.** „Meine Umfragen“ zeigt zuerst eine laufende Durchführung mit **Fortsetzen**. Darunter stehen die Vorlagen mit **Bearbeiten**, **Durchführen** und **Bisherige Ergebnisse**. Der Editor hat links die sortierbare Fragenliste und rechts die ausgewählte Frage. Eine Vorschau wechselt zwischen Beamer und Handy und speichert keine Antworten. Beim Start prüft die Erweiterung Vollständigkeit, öffentliche Rechte und die Größe der veröffentlichten Frage. Eine laufende Veranstaltung kann niemand versehentlich überschreiben.

**Währenddessen.** Nach dem Start ersetzt eine kompakte Steuerung den Editor. Sie zeigt dauerhaft „Jetzt im Saal“, den Annahmestatus, die Zahl der Abgaben und die Einstellung für das Ergebnis. Die wichtigste Aktion ist groß und wechselt mit dem Ablauf. Daneben stehen **Ergebnis zeigen / ausblenden** und **QR-Code zeigen / ausblenden**. Die Moderation sieht auch verdeckte Ergebnisse. Eine Vorschau nennt die nächste Frage im Wortlaut. Auf dem Smartphone stehen die Hauptaktionen oben, die Fragenliste lässt sich ausklappen.

**Nachher.** **Durchführung beenden** verlangt eine Bestätigung. Anschließend zeigt die Auswertung je Frage alle Runden, die Zahl der gültigen Abgaben, das Ergebnis und ggf. offene Moderationsentscheidungen. Eine übersprungene Frage erscheint als „Nicht gestellt“. Eine geöffnete Frage ohne Stimmen erscheint als „0 Antworten“. Aus anonymen Antworten ergibt sich keine verlässliche Gesamtzahl unterschiedlicher Personen.

### 2. Beamer

Die Moderation öffnet die Präsentation in einem eigenen, angemeldeten Browserfenster. Es zeigt ausschließlich die freigegebenen Inhalte. In der Lobby stehen Titel und großer QR-Code im Mittelpunkt. Während der Abstimmung stehen die Frage und die Optionen im Vordergrund. Der QR-Code bleibt klein am Rand und kann für Nachzügler vergrößert werden. Beim Einblenden der Ergebnisse bleibt der Wortlaut der Frage sichtbar.

Im Saal sind weder kommende Fragen noch Bedienelemente, unbearbeitete Begriffe oder interne Fehlermeldungen zu sehen. Bei verdecktem Ergebnis zeigt der Beamer höchstens die Zahl der Abgaben. Beim Schließen bleibt das Bild stehen, bis die Moderation bewusst weiterschaltet. Nach dem Ende erscheint ein Dankesbild ohne Teilnahmelink.

### 3. Teilnahme auf dem Handy

Der QR-Code führt direkt in die laufende Durchführung. Ohne Anmeldung, Namensfeld oder App. Gäste, die später einsteigen, landen bei der aktuellen Frage. Während einer Pause sehen sie „Es geht gleich weiter“. Zurückliegende Fragen lassen sich nicht nachholen.

Die Frage steht vollständig auf dem Handy. Bei Auswahlfragen gibt es große Antwortflächen und einen eigenen Button **Absenden**. Bis dahin lässt sich die Auswahl korrigieren. Nach erfolgreicher Übermittlung erscheint „Antwort gesendet“. Bei der nächsten Runde wird die Eingabe automatisch wieder frei. Für Wortwolken gibt es ein einzelnes Feld. Nach jeder erfolgreichen Abgabe wird es geleert und erneut fokussiert. Eine Bestätigung zeigt den zuletzt gesendeten Begriff. Bis zum Schließen sind beliebig viele weitere Abgaben möglich. Die Ergebnisse bespricht die Gemeinde am Beamer. Das Handy benötigt dafür keinen Zugriff auf die Antworten anderer.

## Beispiel einer Durchführung

| Aktion der Moderation | Beamer | Handy |
|---|---|---|
| **Durchführung starten** | „Unser Gemeindetag“ mit großem QR-Code | „Du bist dabei“ |
| **Frage 1 öffnen** | „Was soll im Mittelpunkt stehen?“ mit drei Optionen | Eine Option wählen und absenden |
| **Abstimmung schließen** | Frage und Anzahl bleiben sichtbar, Verteilung bleibt verdeckt | „Abstimmung beendet“, Eingabe gesperrt |
| **Ergebnis zeigen** | Balken mit Anzahl und Anteil je Option | Wartet auf die nächste Frage |
| Zweite Frage privat ansehen | Das Balkendiagramm bleibt stehen | Bleibt im Wartezustand |
| **Nächste Frage öffnen** | „Was macht unseren Gemeindetag besonders?“ | Einen Begriff eingeben und absenden |
| Bei Bedarf einzelne Begriffe ausblenden | Neue Begriffe erscheinen automatisch in der Wortwolke | Bestätigung und leeres Feld für den nächsten Begriff |
| **Abstimmung schließen** | Wortwolke bleibt stehen | „Abstimmung beendet“ |
| **Durchführung beenden** | Dankesbild | Abschlussmeldung, keine weiteren Abfragen |

## Die Regeln für den Fragenwechsel

**Antwortannahme und Ergebnisanzeige sind unabhängig.** Pro Frage wird ein Startwert festgelegt. Auswahl und Skala beginnen verdeckt, die Wortwolke beginnt sichtbar und zeigt neue Begriffe automatisch an. Mit **Begriffe vorab prüfen** lässt sich die manuelle Freigabe pro Frage einschalten. Die Moderation kann die Sichtbarkeit jederzeit ändern. Ein Klick auf **Schließen** veröffentlicht nichts automatisch. Ein Klick auf **Ergebnis zeigen** beendet keine Abstimmung.

| | Ergebnis verdeckt | Ergebnis sichtbar |
|---|---|---|
| **Offen** | Unbeeinflusst abstimmen | Laufende Auswertung, etwa eine wachsende Wortwolke |
| **Geschlossen** | Zeit für die Auflösung oder Verzicht auf Veröffentlichung | Ergebnis in Ruhe besprechen |

- **Weitergehen.** Es gibt höchstens eine offene Runde. Solange sie läuft, ist der Wechsel gesperrt. Nach dem Schließen öffnet ein Klick auf **Nächste Frage öffnen** die nächste Runde mit deren eigenen Einstellungen. Das gilt auch, wenn das vorige Ergebnis nie gezeigt wurde.
- **Überspringen.** Solange keine Runde offen ist, kann die Moderation eine andere noch nicht gestellte Frage wählen und öffnen. Die Nummerierung im Editor bleibt stabil. Das Handy zeigt keine Liste zukünftiger Fragen.
- **Zurückblicken.** **Ergebnis erneut zeigen** ruft einen alten Stand auf dem Beamer auf. Alle Handys bleiben im Wartezustand. Die nächste geplante Frage bleibt ausgewählt.
- **Wiederholen.** **Neue Runde zur selben Frage** startet nach Bestätigung mit null Stimmen. Alle dürfen erneut teilnehmen. Der erste Stand bleibt separat erhalten. Beispiel sind zwei Stimmungsbilder vor und nach einer Diskussion. Ein nachträgliches Zusammenführen oder Entsperren einer geschlossenen Runde ist im ersten Entwurf nicht vorgesehen.
- **Pause.** Nach dem Schließen kann die Moderation das Ergebnis stehen lassen oder **Wartebild zeigen** wählen. Der QR-Code gilt weiter. Niemand muss neu beitreten.

## Was zählt als Antwort?

| Typ | Eingabe pro Abgabe | Auswertung |
|---|---|---|
| Einfachauswahl | Genau eine Option | Anzahl und Anteil an gültigen Abgaben |
| Mehrfachauswahl | Eine bis zur eingestellten Höchstzahl verschiedener Optionen | Anteil der Abgaben, die eine Option enthalten. Die Summe kann über 100 % liegen. |
| Skala | Ein Wert zwischen zwei beschrifteten Polen | Verteilung, Mittelwert und Zahl der Abgaben |
| Wortwolke | Ein Begriff pro Abgabe, beliebig viele Abgaben bis zum Schließen | Häufigkeit pro sichtbarem Begriff |

Bei der Wortwolke werden Leerzeichen bereinigt und Groß- und Kleinschreibung für die Zählung vereinheitlicht. Aus „Freude“, „freude“ und „ Freude “ wird ein Begriff. Bei aktivierter Vorabprüfung entscheidet die Moderation einmal pro unterschiedlichem Begriff. Weitere Nennungen eines freigegebenen Begriffs erhöhen direkt sein Gewicht. Ausgeblendete Begriffe bleiben auch bei erneuter Nennung verborgen. **Ausblenden** entfernt einen Begriff wieder vom Beamer. Offene Begriffe werden beim Schließen nie automatisch veröffentlicht. Die Auswertung unterscheidet Abgaben und veröffentlichte Nennungen.

## Was passiert bei Störungen?

- **Neuladen und Gerätewechsel.** Die Moderation kann die laufende Durchführung fortsetzen. Die Präsentation liest den aktuellen Stand. Bei Skala und Auswahlfragen merkt sich der Browser die Abgabe je Runde. Bei Wortwolken bleibt das Eingabefeld nach dem Neuladen einer offenen Runde verfügbar. Ein Gerätewechsel kann erneutes Abstimmen ermöglichen.
- **Langsame Verbindung.** Das Handy behält einen ungesendeten Entwurf nur für die aktuelle Runde. Beim Wiederverbinden prüft es zuerst den aktuellen Stand. Ein Übertragungsfehler bietet **Erneut senden** mit derselben Abgabe-ID an. Eine alte Antwort darf nie der neuen Frage zugeordnet werden.
- **Gleichzeitiges Schließen und Absenden.** Die Moderation sperrt die Eingabe in der Oberfläche und speichert den letzten erfolgreich abgerufenen Stand. Spätere Einträge ändern das Ergebnis nicht. „Gesendet“ bestätigt die Übertragung. Die vorhandene API kann die Berücksichtigung im letzten Moment nicht garantieren. Bei einem Speicherfehler bleibt der Wechsel gesperrt und die Moderation kann den Abschluss wiederholen.
- **Unterbrochene Präsentation.** Das letzte bestätigte Bild bleibt mit einem dezenten Verbindungshinweis stehen. Nach Wiederverbindung wird nur der neueste Zustand gezeigt. Auf veralteten Handys bietet **Aktualisieren** einen manuellen Abruf an.

## Umfang für den ersten Praxistest

Ein Raum je ChurchTools-Instanz, eine steuernde Person, ein angemeldetes Präsentationsfenster und zwei ausgeloggte Handys. Die erste Umfrage kombiniert eine verdeckte Einfachauswahl mit einer moderierten Live-Wortwolke. Beide Handys sollen ohne erneuten Scan wechseln. Eine zweite Durchführung derselben Vorlage muss leer beginnen. Das erste Ergebnis muss erhalten bleiben.

Offene Punkte für den Test sind die Verzögerung bis zum Fragenwechsel, die Bedienbarkeit der Wortfreigabe durch eine einzelne Person und die Lesbarkeit aus der letzten Reihe. Die Grenzen der öffentlichen Rechte und der Abrufintervalle sind in der [technischen Prüfung](machbarkeit.md) dokumentiert.
