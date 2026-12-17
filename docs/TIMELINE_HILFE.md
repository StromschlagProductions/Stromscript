# Timeline-Hilfe · Ergänzung für Codex B

Anwenderwunsch vom 17.12.2026 zu I01/I08/I19. Ergänzung des bestehenden Timeline-/Modellstands aus PR #17, kein neuer Timeline-Umbau. Der begleitende Planungs-Chat hält Anforderung und Text fest; die UI setzt Codex B um. Noch nicht als eingebaut melden.

## Bedienung

Oben in der Timeline-Ansicht einen kleinen, gut erkennbaren Button „? Hilfe“ anbieten. Er öffnet/schließt eine lesbare Hilfe innerhalb derselben Ansicht. Per Tastatur erreichbar, Zustand zugänglich benannt; kein reiner Hover-Tooltip. Kein automatisches Öffnen, kein neues Browserfenster, kein Netzabruf. Web und Tauri, offline ohne KI. Beim Öffnen/Schließen bleiben Projekt, Auswahl, Undo und Ansichtseinstellungen erhalten. Keine Änderung an Schrift/GDI oder Speicherwegen. An der Navigation ausschließlich die nachfolgend gewünschte Position von Timeline ändern; übrige Gestaltung erhalten.

## Zwei weitere Bedienkorrekturen vom 17.12.2026

1. **Szenennummern wie in der Skriptübersicht:** Alle sichtbaren Szenennummern der Timeline mit mindestens zwei Stellen darstellen: 01, 02, …, 09, 10, …, 100. Dies gilt für Szenenbalken, Tabelle und zugehörige sichtbare Szenenbeschriftungen. Vorhandene Szene/Nummer wiederverwenden, nicht eine neue Nummerierung aus dem Tabellenindex erzeugen. Stabile interne Szenen-IDs, Manuskriptnummern und implizites Material ohne Szenennummer unverändert lassen. Keine zusätzliche 00-Szene einführen.
2. **Menüposition:** „Timeline“ direkt unter „Skript“ in der linken Seitenleiste platzieren. Die übrigen Einträge folgen in ihrer bestehenden Reihenfolge. Die sichtbare Reihenfolge und Tastaturreihenfolge stimmen überein; bestehende Bereichs-IDs/Routingzuordnungen erhalten, damit Rollen-/Casting-/Berichtsaufrufe und gespeicherte Ansichtszustände nicht versehentlich einen anderen Bereich öffnen. Kein neuer Menügestaltungs- oder Animationsumbau.

Diese beiden Korrekturen gehören zusammen mit dem Hilfe-Button in Codex Bs vorhandenen PR #17. Nicht als Produktänderung dieses Dokumentationscommits ausgeben.

## Hilfetext für die Oberfläche

### Was zeigt die Timeline?

Die Timeline zeigt, wie sich die geschätzte Spielzeit auf deine Szenen verteilt. Jede Farbe kennzeichnet eine Szene. Je länger der Balken, desto länger ihre geschätzte Dauer. Die waagerechte Achse zeigt die Zeit ab Beginn des Skripts; die Farben sind keine Bewertung der Spannung.

In der Tabelle findest du die einzelnen Szenen mit Dauer, Beginn und kumuliertem Ende. „Dauer“ meint nur diese Szene, „Ende“ die bis dahin verstrichene Gesamtzeit. Beispiel: Nach einer achtminütigen Szene dauert die nächste sechs Minuten. Sie beginnt bei 8:00 und endet bei 14:00.

### Wie entstehen die Zeiten?

STROMSCRIPT schätzt anhand des Skripts unter anderem Sprechzeit, Pausen und akustische Ereignisse. Gleichzeitig ablaufende Ereignisse werden nach den Annahmen des Rechenkerns eingeordnet. Die Werte werden nach Textänderungen aktualisiert.

Es sind vorläufige Schätzungen, keine gemessenen Aufnahmezeiten. Sprechweise, Musik, Geräusche und Inszenierung können die fertige Laufzeit verändern. Das Modell ist noch nicht an realen Produktionen kalibriert. Eine offene Obergrenze bedeutet, dass die längstmögliche Dauer nicht bestimmt ist; nicht, dass die Szene keine Zeit braucht.

### Was machen die Erzählmodelle?

Du kannst ein Erzählmodell auswählen und seine Phasen und Orientierungspunkte über den Szenen einblenden. Die Erläuterungen helfen dir, das Schema zu verstehen. „Ohne Modell“ lässt die reine Szenenansicht stehen.

Die Markierungen sind eine freiwillige Strukturreferenz. Sie erkennen keine tatsächlichen Wendepunkte und bewerten deine Geschichte nicht. Deine Szenen und Texte werden dadurch nicht verändert oder umgeordnet. Du musst dich an kein Schema halten.

### Welche Zeitbasis soll ich wählen?

- **Aktuelle Ist-Schätzung:** Das Schema bezieht sich auf die bisher geschätzte Gesamtdauer deines Skripts. Während des Schreibens kann sich diese Grundlage verschieben.
- **Zielspielzeit:** Du gibst freiwillig die angestrebte Gesamtdauer vor. Das Schema orientiert sich daran; vorhandenes Material jenseits des Ziels bleibt sichtbar.
- **Keine:** Du nutzt die qualitativen Erläuterungen ohne zeitliche Modellmarkierungen. Die Szenenzeiten bleiben davon unabhängig.

### Wie hilft mir das beim Schreiben?

Beginne mit der reinen Szenenansicht: Wo liegen lange und kurze Abschnitte? Nimmt eine einzelne Szene viel von der bisherigen Gesamtdauer ein? Passt diese Gewichtung zu deiner Absicht?

Blende bei Bedarf ein Erzählmodell ein und vergleiche seine Orientierungspunkte mit deiner geplanten Geschichte. Bei einer festen Ziellänge wähle die Zielspielzeit; bei einem offenen Entwurf kann die aktuelle Schätzung genügen. Eine lange Szene kann richtig sein, ein ungewöhnlicher Wendepunkt ebenso. Die Timeline hilft beim Überblick – die dramaturgische Entscheidung triffst du.

Alle diese Werkzeuge funktionieren auch ohne GEORGE, STEVEN oder ein Sprachmodell.

## Fertigstellung

Text gegen tatsächliche Beschriftungen/Funktion im aktuellen PR #17 abgleichen. Inhaltlich nicht bestätigte Funktionen nicht ergänzen. Kleinen Bediennachweis für Öffnen/Schließen und Tastatur vornehmen, Offline-/Skriptzustand erhalten; keinen allgemeinen Schrift- oder Leistungsumbau daraus beginnen. Keine erneuten Handtests vom Anwender anfordern. Im Ergebnis den wirklichen Code-/Buildstand mit Hilfe benennen. Diese Dokumentation startet keine externe Sitzung automatisch.
