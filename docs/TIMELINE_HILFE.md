# Story Room · Bedienung und Hilfe für Codex B

Aktuelle Fassung vom 17.12.2026 zu I01, I08 und I19 für den gemeinsamen Stand aus PR #17. Sie ersetzt die frühere Menübezeichnung „Timeline“ aus den bisherigen Aufträgen. Die Änderung ist hier dokumentiert. Die Umsetzung im Programm liegt bei Codex B.

## Einstieg und Szenen

- Direkt unter „Skript“ steht **Story Room**. Der Bereich öffnet unmittelbar die bisherige **Timeline** mit Spielzeit und Erzählmodellen. Ein Klick genügt. Die übrigen Einträge behalten ihre Reihenfolge. Tastaturreihenfolge und sichtbare Reihenfolge stimmen überein. Interne Bereichs-IDs, gespeicherte Zuordnungen und die bisherige Gestaltung erhalten.
- In der Timeline dieselben Szenennummern wie in der Skriptübersicht verwenden. Balken, Tabelle, Details, Kurzinfos und zugängliche Beschriftungen zeigen 01, 02, …, 09, 10, …, 100. Vor der ersten Szene stehendes Material erhält keine eigene Nummer. Die erste echte Szene bleibt 01. Bestehende Szenen-IDs und Nummern im Manuskript bleiben erhalten.

## Übersicht auf den ersten Blick

Für den gesamten Story Room gilt eine ruhige, übersichtliche Darstellung. Die Szenen und ihre zeitliche Verteilung stehen im Mittelpunkt. Die Grafik soll auch bei geöffnetem Erzählmodell gut sichtbar bleiben.

- Im Normalfall reichen eine knappe Überschrift mit geschätzter Spielzeit, die Modellwahl und „? Hilfe“, darunter die Zeitachse mit Szenenbalken und die kompakte Tabelle. Doppelte Angaben wie eine zweite Szenenzählung oder eine Erklärung der bereits beschrifteten Achse entfallen.
- Nur passende Bedienelemente zeigen. Bei „Ohne Modell“ entfallen die Modelloptionen. Nach Wahl eines Modells die verwendete Zeitbasis knapp kenntlich machen. Das Eingabefeld für die Zielzeit erscheint bei „Zielspielzeit“. Weitere Einstellungen und die Bearbeitung eigener Schemata erst auf Wunsch öffnen. Gespeicherte Auswahlen erhalten.
- Erläuterungen, Quellen, Modellannahmen und Grenzen der Berechnung sind über die Hilfe oder aufklappbare Details zugänglich. Der dauerhafte Statistikhinweis und der Absatz „Schema-Referenz, kein Befund zum Skript …“ entfallen aus der Hauptansicht. Ein kurzes Label wie „Orientierung“ an der Modellspur genügt.
- Statt wiederholter Hinweise in jeder Tabellenzelle die Information einmal in den Details anbieten. Bei fehlenden Daten oder einem tatsächlichen Fehler genügt eine kurze Meldung an der betroffenen Stelle.

## Verständliche Spielzeit

Der Anwender findet die bisherige Kombination aus Gesamtspielzeit, Modellspanne und offener Obergrenze verwirrend. Vorgeschlagene Darstellung für den aktuellen Beispielwert:

**Geschätzte Spielzeit · 3 Min. 07 Sek.**

Die Zeit kommt dynamisch aus der vorhandenen Schätzung. Das Beispiel ist kein Festwert. Bei offener Obergrenze bleibt die geschätzte Zeit allein in der Kopfzeile. Die Erklärung steht in den Details und der Hilfe. Auch in Szenendetails und Kurzinfos verständliche Formulierungen verwenden. In der kompakten Tabelle bleibt die Einheit Minuten und Sekunden erkennbar.

Die vorhandenen Spannen bleiben in den Details abrufbar. Wenn beide Grenzen vorliegen, einen Bereich in normaler Zeitangabe anzeigen. Ist nur der untere Rechenwert bekannt, beide Angaben in eigenen Sätzen erklären, etwa „Bei kurzer Ausführung rechnet STROMSCRIPT mit 2 Min. 09 Sek. Wie lang die Aufnahme höchstens dauert, lässt sich noch nicht abschätzen.“ Fehlende Daten von tatsächlich null Sekunden unterscheiden. Berechnung, Projektformat und Zielspielzeit bleiben unverändert.

## Hilfe in der Ansicht

Oben einen kleinen, per Tastatur erreichbaren Button „? Hilfe“ anbieten. Er öffnet und schließt die Hilfe innerhalb der Ansicht. Den Zustand zugänglich benennen. Hilfe nur auf Wunsch öffnen und vollständig offline in Web und Tauri anbieten. Projekt, Auswahl, Undo und Ansichtseinstellungen erhalten.

## Hilfetext für die Oberfläche

### Was zeigt die Timeline in Story Forge?

An den farbigen Balken siehst du, wie sich die geschätzte Spielzeit auf deine Szenen verteilt. Ein breiterer Balken bedeutet eine längere Szene. Die Farben helfen dir, benachbarte Szenen zu unterscheiden. Die Zeitachse beginnt am Anfang deines Skripts.

Die Tabelle zeigt, wann jede Szene beginnt, wie lange sie dauert und wie viel Zeit bis zu ihrem Ende insgesamt vergangen ist. Dauert Szene 01 acht Minuten und Szene 02 sechs Minuten, beginnt Szene 02 bei 8:00 und endet bei 14:00.

### Wie genau ist die Spielzeit?

STROMSCRIPT zählt die gesprochenen Wörter und rechnet mit einem Hörspieltempo von 122 Wörtern pro Minute. In diesem Tempo stecken Pausen, Übergangsmusiken, Intro und Atmos bereits mit drin. Der Wert stammt aus zwei fertigen Produktionen, jeweils gemessen bis zum letzten gesprochenen Satz vor „THE END“. Dort traf er beide Laufzeiten auf etwa zwei Prozent genau. Zwei Produktionen sind noch wenig; neue Stoffe, ein anderes Sprechtempo oder lange Klangpassagen können abweichen.

Eine Zeile „THE END“, „ENDE“, „CREDITS“ oder „ABSPANN“ beendet die Geschichte. Szenen danach, etwa Post-Credit-Szenen, erscheinen als Nachspann und zählen nicht zur Spielzeit. Für eine bekannte lange Passage kannst du die Dauer angeben, zum Beispiel „Atmo: Sturm zieht auf [Dauer: 1 Min.] [solo]“. Szenen ohne gesprochenen Text erhalten einen vorläufigen Klangwert.

### Was machen die Erzählmodelle?

Du kannst ein Erzählmodell auswählen und seine Phasen und Orientierungspunkte über den Szenen einblenden. Die Erläuterungen helfen dir, das Schema zu verstehen. „Ohne Modell“ lässt die reine Szenenansicht stehen.

Die Markierungen sind eine freiwillige Strukturreferenz. Sie erkennen keine tatsächlichen Wendepunkte und bewerten deine Geschichte nicht. Deine Szenen und Texte werden dadurch nicht verändert oder umgeordnet. Du musst dich an kein Schema halten.

### Welche Zeitbasis soll ich wählen?

- **Aktuelle Ist-Schätzung:** Das Schema bezieht sich auf die bisher geschätzte Gesamtdauer deines Skripts. Während des Schreibens kann sich diese Grundlage verschieben.
- **Planungszielzeit:** Das Schema richtet sich nach der Zielzeit, die du oben bei der Planung eingestellt hast, zum Beispiel 45 oder 60 Minuten.
- **Zielspielzeit:** Du gibst freiwillig die angestrebte Gesamtdauer vor. Das Schema orientiert sich daran; vorhandenes Material jenseits des Ziels bleibt sichtbar.
- **Keine:** Du nutzt die qualitativen Erläuterungen ohne zeitliche Modellmarkierungen. Die Szenenzeiten bleiben davon unabhängig.

### Wie plane ich mit meinen Gedanken?

Jeder Gedanke aus dem Ideenpool kann einen Platz auf der Zeitleiste bekommen, er muss aber nicht. Zieh ihn am Griff ⋮⋮ auf die Grafik oder nimm „Auf Zeitleiste platzieren …“ und gib eine Zeit wie „12:00“ oder einen Anteil wie „30 %“ ein. Der Gedanke bleibt derselbe: Was du im Ideenpool oder rechts neben dem Skript änderst, siehst du überall.

Mit einer Planungszielzeit planst du in Minuten. Ohne Zielzeit planst du zwischen Anfang und Ende. Änderst du die Zielzeit, wandern die Punkte im gleichen Verhältnis mit. Wenn dein Skript wächst, verschiebt das keinen geplanten Punkt. Eine Position heißt nur „ungefähr hier“, sie gibt dem Gedanken keine Dauer.

„Zuordnung entfernen“ nimmt nur den Zeitpunkt weg, der Gedanke bleibt im Ideenpool. Eine Kategorie wie Handlung oder Klang/Musik ist freiwillig. Schreibst du „Musik:“ an den Anfang, schlägt STROMSCRIPT die Kategorie vor, ändert aber deinen Text nicht.

### Wie hilft mir das beim Schreiben?

Beginne mit der reinen Szenenansicht: Wo liegen lange und kurze Abschnitte? Nimmt eine einzelne Szene viel von der bisherigen Gesamtdauer ein? Passt diese Gewichtung zu deiner Absicht?

Blende bei Bedarf ein Erzählmodell ein und vergleiche seine Orientierungspunkte mit deiner geplanten Geschichte. Bei einer festen Ziellänge wähle die Zielspielzeit; bei einem offenen Entwurf kann die aktuelle Schätzung genügen. Eine lange Szene kann richtig sein, ein ungewöhnlicher Wendepunkt ebenso. Die Timeline hilft beim Überblick – die dramaturgische Entscheidung triffst du.

Alle diese Werkzeuge funktionieren auch ohne GEORGE, STEVEN oder ein Sprachmodell.

### Wie wechsle ich zwischen Übersicht und Schreiben?

Ein Klick auf einen Balken oder eine Tabellenzeile wählt die Szene in beiden Ansichten. Kurzinfos zeigen Sprechrollen und Takes. Doppelklick auf Balken oder Szenenbezeichnung und „Im Skript öffnen“ springen zur Szene. Die normale Rückkehr über „Skript“ erhält dagegen deine Schreibposition. „✎ Schreibszene“ bezeichnet die Szene am aktiven Ende deiner Textauswahl.

### Was zeigen die neuen Auswertungen?

Unter „Figuren“ wählst du eine oder mehrere Rollen. Die Spuren markieren ausschließlich Szenen mit gesprochenen Wörtern; erste und letzte Einsätze sind gekennzeichnet. Die aufklappbaren Rollenangaben nennen auch Lücken und Szenen ohne messbare Dauer. Namensnennungen und leere Takes belegen keinen Sprecheinsatz. Nicht leere Rollenabsätze zählen als Takes; weitere Dialogabsätze desselben Takes zählen nicht erneut. Sprechtext ohne Rollenzuordnung bleibt in den Szenendetails kenntlich.

„Spielzeit aufschlüsseln“ zeigt das ganze Skript oder die ausgewählte Szene. Dialog und Erzähler bleiben gemeinsame Sprechzeit, solange keine eindeutige Erzählerkennzeichnung vorliegt. Zeitgleiche Belegung wird innerhalb jeder Kategorie nur einmal gezählt. Musik, Atmo und Sprache können einander überlagern; ihre Werte lassen sich deshalb nicht zur Gesamtspielzeit addieren. Fehlende Angaben und nicht ausgewiesene Kategorien sind keine null Sekunden.

## Fertigstellung

Die Beschriftungen mit der tatsächlichen Bedienung abgleichen. Echte Ansichten ohne Modell und mit aktivem Modell in breitem und schmalem Fenster prüfen. Die Hilfe bleibt beim Öffnen des Story Room zugeklappt. Hilfe, Reihenfolge und Tastaturbedienung sowie Nummerierung mit und ohne Vorspann prüfen. Für die Zeitdarstellung sowohl vollständig begrenzte als auch offene und fehlende Zeitwerte prüfen. Offline-Funktion und Skriptzustand erhalten. Keine Änderung an Schrift/GDI, Speicherwegen oder Animation. Keine zusätzlichen Handtests vom Anwender verlangen. Den tatsächlich umgesetzten Programmstand benennen.
