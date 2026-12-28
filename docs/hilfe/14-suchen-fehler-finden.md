---
id: skriptwerkzeuge
titel: Suchen und Ersetzen · Fehler finden
kurz: Skript durchsuchen, sicher ersetzen und echte Leerabsätze manuell korrigieren.
suchbegriffe: Eszett, scharfes S, Projektsuche, alle Skripte, Schreibstelle, zurückspringen, Alt+Z, Suchen, Finden, Lupe, Ersetzen, Alle ersetzen, Auswahl durchsuchen, Leerabsatz, Leerzeile, doppelte Leerzeichen, Formatprüfung, Fehler finden, Strg+F, Strg+H
---

## Suchen und Ersetzen {#werkzeuge-suchen-ersetzen}

Bearbeiten → Suchen und Ersetzen … oder Strg+H öffnet Ersetzen. Die Lupe und Strg+F öffnen dieselbe Suche. Escape oder Schließen schließt das schwebende Fenster; das Skript bleibt währenddessen bearbeitbar. Enter im Suchfeld sucht die nächste, Umschalt+Enter die vorige Stelle.

„Suchen in“ umfasst standardmäßig das gesamte Skript einschließlich ausgeblendeter Solo-/Mute-Inhalte. Die Elementfilter verwenden die regulären Skriptarten. Ideenpool, Skriptnotizen, Titelblatt und Verwaltungsdaten gehören nicht dazu. „Nur in markierter Auswahl“ verwendet die vor dem Öffnen gewählte Skriptauswahl und führt deren Grenzen bei Änderungen mit. Ohne geeignete Auswahl ist die Option gesperrt. Wird eine gesicherte Auswahl beim Bearbeiten ganz geleert, bleibt ihr Suchbereich leer und weitet sich nicht auf das Skript aus. Undo/Redo stellt auch den zugehörigen Bereich wieder her.

Groß-/Kleinschreibung und ganze Wörter sind optional. Die normale Textsuche unterstützt Unicode und zusammengesetzte Umlaute; bei ausgeschalteter Groß-/Kleinschreibung findet „Straße“ auch „STRAẞE“ und „STRASSE“. Das gilt ebenso für die Projektsuche. Ganze Wörter grenzen sich an Buchstaben, kombinierenden Zeichen, Ziffern und Unterstrichen ab. Keine regulären Ausdrücke. Treffer bleiben innerhalb eines Absatzes. Anfang und Ende werden gemeldet; es gibt keinen automatischen Umlauf.

Beim gezielten Sprung in verborgene Inhalte wechselt STROMSCRIPT sichtbar zum vollständigen Skript und meldet das Aufheben von Solo/Mute beziehungsweise der reinen Notizansicht. Die Sucheingabe selbst zieht keinen Fokus ins Skript.

**Vorherige** und **Nächste** bringen die gewählte Stelle möglichst in die vertikale Mitte des tatsächlich sichtbaren Skriptbereichs. Dabei werden Dokumentgrenzen, Skriptzoom, Seiten-/fortlaufende Ansicht und ein davorliegendes verschobenes Werkzeugfenster berücksichtigt. Die Anleitung bleibt in der allgemeinen Programmhilfe; Suche und Fehlerprüfung haben keinen zusätzlichen langen Hilfeblock.

„Ersetzen“ bearbeitet nur den aktuellen Treffer. Leerer Ersatztext entfernt ihn. „Alle ersetzen“ verarbeitet die vorher angezeigte endliche Treffermenge einmal als gemeinsamen Undo-Schritt. Auch ein Ersatz, der den Suchtext erneut enthält, löst keine Wiederholung aus. Ein einzelner Ersatz fährt hinter dem eingefügten Text fort.

Absatzarten, IDs und fremde Metadaten bleiben erhalten. Ersatz übernimmt die Auszeichnungen des ersten gefundenen Zeichens; außerhalb des Treffers bleibt auch gemischte Formatierung unverändert. Szenenüberschriften werden gemäß ihrer normalen Regel vollständig groß gespeichert. Rollenzeilen sind suchbar, werden aber aus normalem Ersetzen ausgeschlossen. „Rolle umbenennen …“ öffnet die vorhandene Rollenverwaltung für die konkrete Kennung; nur dort erfolgt eine echte Umbenennung. Sammelergebnisse nennen ausgelassene Rollentreffer.

## Fehler finden {#werkzeuge-fehler-finden}

**Markierungsfarbe** bietet genau **Blau** und **Orange**. Blau ist der Startwert. Die Auswahl wirkt sofort und einheitlich auf alle Fehlerfundstellen, auch die aktuelle, und bleibt auf diesem Gerät auch nach einem Neustart erhalten. Verwendet wird nur die gewählte Textmarkerfläche: keine dunkle Kontur, kein Rahmen und kein Seitenbalken. Beschreibung, Absatzangabe und Vorherige/Nächste bleiben unabhängig von der Farbe verfügbar. Suchtreffer, Rechtschreibung, Formatfarben und Notizen werden dadurch nicht geändert. Die Markierungen gehören weder zur Projektdatei noch zu PDF oder Druck.

Werkzeuge → Fehler finden … startet die manuelle Prüfung. „Leere Absätze“ und „Mehrfache Leerzeichen“ sind einzeln abschaltbar. Beim Öffnen beginnt die Prüfung am ersten Befund an oder nach deiner bisherigen Cursorstelle; folgt dort keiner mehr, am Dokumentanfang. **Nächste** läuft nach dem letzten Befund zum ersten, **Vorherige** vor dem ersten zum letzten. Ein einzelner Befund bleibt erreichbar; bei null Befunden sind beide Knöpfe deaktiviert.

Der Sprung macht den Befund sichtbar und setzt nur einen Cursor, keine automatische Textauswahl. So bleibt die gewählte Markerfarbe erkennbar. Du kannst weiterhin selbst Text markieren und bei offenem Fenster direkt im Skript korrigieren. Erledigte Befunde verschwinden, Undo/Redo aktualisiert die aktuelle Befundmenge ohne fortlaufende Fokusübernahme. Keine weiteren Auffälligkeiten ist ein regulärer Abschluss, kein automatisches Bereinigen. × oben rechts und Schließen unten rechts schließen das Fenster. Die Anleitung bleibt in dieser allgemeinen Hilfe; der lange aufklappbare Hilfetext entfällt nur im Prüffenster. Der fehlende automatische Umlauf der Textsuche und der endliche Sammelersatz bleiben unverändert.

Leerabsätze sind echte leere oder ausschließlich mit Leerraum gefüllte Skriptabsätze. Ein einzelner schemaerforderlicher leerer Eingabeabsatz im sonst leeren Dokument wird nicht beanstandet. Abstände und Seitenraum zählen nicht als Absätze; weiche Zeilenumbrüche sind Inhalt. Absichtlich leere Absätze, etwa vor ENDE, sind lediglich Hinweise und werden nicht gelöscht.

Die zweite Kategorie findet ausschließlich mehrere gewöhnliche Leerzeichen U+0020. Geschützte Leerzeichen und automatische Einzüge sind keine gewöhnlichen Mehrfachleerzeichen. Zulässige Spielanweisungen wie „(lacht)“, „(legt auf)“ oder „(wird unterbrochen)“ am Dialogende werden nicht beanstandet. Es gibt keine strenge US-Filmprüfung.

Bei Dokumentwechsel schließen die Werkzeuge und verwerfen alte Fundstellen sowie den alten Auswahlbereich. Markierungen sind reine Ansichten und gelangen weder in Projekttext noch PDF/Druck. Alles funktioniert offline ohne Textübertragung.

## Suchbegriffe und Tastenkürzel {#werkzeuge-suche-tasten}

Suchen, Finden, Lupe, Wortsuche, Text ersetzen, Alle ersetzen, Auswahl durchsuchen, Leerabsatz, Leerzeile, doppelte Leerzeichen, Formatprüfung, Fehler finden.

Strg+F (auch Cmd+F): Suchen. Strg+H (auch auf dem Mac mit Control): Suchen und Ersetzen. Enter/Umschalt+Enter im Suchfeld: nächste/vorige Fundstelle. Escape: schließen. Bestehende Kürzel Alt+L (Wort lernen), Strg+M (Rechtschreibfundstelle), Strg+Z und Wiederholen bleiben erhalten.

## Suche während des Szenenfokus {#suchen-szenenfokus}

Der Szenenfokus begrenzt die Suche und die Formatprüfung nicht. Ein bewusst gewähltes Ziel außerhalb der Szene hebt ihn auf und zeigt die Fundstelle im vollständigen Skript. „Alle ersetzen“ arbeitet im angegebenen Suchumfang und öffnet dafür die vollständige Ansicht. „Nur in markierter Auswahl“ begrenzt weiterhin auf die gesicherte Auswahl. [Szenenfokus bedienen](#ansicht-szenenfokus).

## Zur letzten Schreibstelle {#werkzeuge-schreibstelle}

Du hast einen Dialog geschrieben und schlägst den Anfang der Szene nach. Mit **Bearbeiten → Zur letzten Schreibstelle** oder `Alt+Z` springst du direkt zum letzten bearbeiteten Absatz und kannst weiterschreiben. Lesen, Markieren und Suchen verschieben die Marke nicht. Du siehst dabei auch den Text davor. Ist **Schreibzeile in der Mitte** eingeschaltet, steht die Stelle in der Fenstermitte. Jedes geöffnete Skript hat in der laufenden Sitzung seine eigene Marke. Vor der ersten Bearbeitung ist der Befehl ausgegraut.

## Projektsuche {#werkzeuge-projektsuche}

1. Öffne mit `Strg+F` die Suche und wähle **Projektsuche …**. Ein eingegebener Suchbegriff wird übernommen.
2. Wähle **Aktuelles Skript** oder **Alle geöffneten Skripte**. Geschlossene Dateien, Drive-Ordner und unabhängige Sammlungen im Idea Lab bleiben außen vor.
3. Setze Häkchen bei den gewünschten Bereichen. Du kannst zum Beispiel nur in **Skriptnotizen** und **Ideen und Gedanken** nach einem Hinweis suchen. Eine mit dem Skript verknüpfte Idee erscheint nur einmal. **Rollen** umfasst Namen und Beschreibungen.
4. Klicke einen Treffer an oder öffne den ersten mit `Enter`. Das Skript bleibt dabei unverändert. Du siehst pro Absatz oder Eintrag die erste passende Stelle. Ausgeblendete Notizen öffnen sich bei eingeschalteter Story Forge dort als Gedanke, sonst im eingeschalteten Ideenpool. Sind beide Bereiche ausgeschaltet, werden platzierte Skriptnotizen direkt im Skript eingeblendet. Für weitere Treffer wähle **Weitere Treffer**.

Die Projektsuche dient zum Nachschlagen. Ersetzen bleibt auf die normale Skriptsuche beschränkt. Beim Sprung zu einem verdeckten Text kann sich die Filteransicht ändern.
