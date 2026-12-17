# Codex B – Zoomstelle erhalten und Story-Room-Beschriftung verbessern

**Aktuelle Präzisierung nach Abschluss dieses B-Auftrags:** Die untenstehende ursprüngliche Bedingung, Porträts nur bei bereits nutzbarer Assistenz einzubinden, ist überholt. Der Haupt-Codex ergänzt jetzt die rein visuelle Anzeige beider Originalporträts im bestehenden Story Room; keine erneute B-Implementierungsrunde erforderlich. Maßgeblich ist die Präzisierung am Beginn von AUFTRAG_20261217_HAUPTCODEX.md. Bs bereits gelieferter Bericht bleibt eine korrekte Beschreibung seines damaligen Umfangs.

**Verbindlicher Rahmen:** [Gemeinsamer Auftrag vom 17.12.2026](AUFTRAG_20261217_GEMEINSAM.md), aktuelles docs/BACKLOG.md auf main und AGENTS.md. Katalogbezug B20, B22/I08 sowie Erhaltung deiner Menüarbeit B19/I19. Dies ist die Umsetzung konkreter Bedienkorrekturen, keine erneute Menü- oder StoryForge-Neugestaltung.

## Ergebnis und Basis

Implementiere im gemeinsamen Web-/Tauri-Code einen stabilen sichtbaren Textanker beim Zoomwechsel und vollständig lesbare Phasentitel ohne zerrissene Wörter. Liefere den integrierbaren Branch an den Haupt-Codex. Deine aktuelle Menüumstellung und alle bisherigen Story-Room-Funktionen bleiben erhalten.

Geprüfte Basis: release/story-room-menu, Commit 56cadbc65f53a4fb54d39c06a7f71683540a6dc7. Er enthält deinen Menüstand #25 sowie den bereits öffentlichen Papierfix. Vor Beginn aktuelle Remote-Deltas und laufende Veröffentlichung lesen und erhalten. Neuer eigener Zweig z. B. fix/zoom-story-labels; keine fremden laufenden Builds abbrechen. Du kannst sofort starten, ohne auf den neuen Desktop-Schriftweg zu warten.

## 1. Beim Vergrößern genau an der betrachteten Textstelle bleiben – B20

Der Anwender steht mitten im Skript und möchte dieselbe Szene/Zeile größer oder kleiner sehen. Momentan landet die Web-App nach einem Zoomwechsel mehrere Seiten davor oder dahinter.

Vor dem Zoom die im eigentlichen Skriptviewport sichtbare semantische Textposition erfassen: Absatzidentität, passende Textposition und Höhe im sichtbaren Bereich. Nach der Größenänderung diese Stelle an derselben Bildschirmhöhe wiederherstellen, soweit die tatsächlichen Scrollgrenzen es zulassen. Ein Textanker statt unverändertem scrollTop oder bloßem Seitenindex hält auch bei langen Seiten und eingerückten Dialogen.

Ein Cursor weit außerhalb des gerade betrachteten Bereichs darf die Ansicht nicht dorthin ziehen. Die Auswahl und Cursorposition selbst bleiben erhalten; kein Fokusraub vom Zoom-Dropdown. Keine künstliche Cursorbewegung und kein Undo-Schritt. Zoom bleibt Geräteeinstellung und ändert weder Text/Projektformat noch echte Schriftgröße, Zeilenumbrüche, Seitenzahl oder PDF.

Alle vorhandenen Zoomstufen, Dropdown und vorhandenen Strg+Mausradweg bedienen. Besonders 100 ↔ 125 ↔ 150 %, in beiden Richtungen. Seitenansicht und fortlaufende Ansicht berücksichtigen. Auch bei langsamer Pagination/Schriftladung, schnellen aufeinanderfolgenden Wechseln und Dokumenttabwechseln muss zuletzt gewählter Zoom und zum richtigen Dokument gehöriger Anker gelten. Keine späteren fremden Restore-/Layoutantworten darüberlegen. Ein versehentlich wiederholtes Scrollspringen nach scheinbar fertiger Anzeige ist ebenfalls zu verhindern.

Rendererunabhängig implementieren: Haupt-Codex ersetzt den separaten GDI-Weg durch normale Browserdarstellung und kann CSS-Skalierung/Compositing anpassen. Verwende tatsächliche DOM-Geometrie und bestehende Dokument-/Revisionsgrenzen; keine Abhängigkeit von GDI-Pixeln oder einer zwingenden transform-Skalierung. Fasse den Anker in einem kleinen eigenen Modul zusammen. Gezielte Aufrufstellen in refinement.ts bzw. vorhandener Layout-/Ansichtskoordination, keine Neuschreibung der gesamten Datei.

## 2. Erzählmodell-Phasentitel an Wortgrenzen umbrechen – B22

Bei der Heldenreise erscheint „Entscheidend“ und darunter „e Prüfung“. Gewünscht ist das vollständige Wort „Entscheidende“ mit normalem Umbruch vor „Prüfung“.

Alle verfügbaren Erzählmodelle korrigieren. Keine erzwungene Trennung innerhalb von Wörtern oder automatische Silbentrennung. Alle Felder weiterhin gleich hoch, mindestens zwei vollständige Zeilen, Innenabstand, horizontal und vertikal zentriert. Die bisherige Ausgangsschriftgröße 14 px erhalten. Zuerst eine tragfähige responsive Aufteilung/Platzreserve und bei Bedarf gemeinsame zusätzliche Höhe verwenden; keinen Text abschneiden, mit Auslassungspunkten ersetzen oder mit Markierungen überlagern.

Wenn bei schmaler Darstellung eine minimale gemeinsame Schriftanpassung tatsächlich nötig ist, anhand realer Aufnahmen nachvollziehbar begründen und für die Ebene konsistent halten. Keine je Feld schwankenden Mini-Schriften. Einzelne lange Wörter müssen vollständig lesbar bleiben. Zeitpositionen/-proportionen, Szenenbreiten, Hilfe, Figurenspuren und Spielzeitberechnung bleiben unverändert.

Schwerpunkt in web/src/timeline/ bzw. vorhandenen narrative-/Modellstyles. Keine allgemeine Skript-CSS-Regel oder PDF-Schrift ändern.

## 3. Avatarmaterial zugänglich halten, keinen neuen KI-Prototyp vorziehen

Das ausdrücklich zur App-Verwendung bereitgestellte Original liegt mit diesem Auftrag unter assets/assistants/george-steven-original.webp; README enthält Herkunft und SHA256. Dieses Bild darf später dezent GEORGE und STEVEN im Story Room/StoryForge kennzeichnen. Keine Ersatzzeichnung.

Prüfe, ob im aktuellen gemeinsamen Code bereits ein tatsächlich nutzbarer optionaler Assistentenbereich besteht. Wenn ja, Originalporträts dort klein und unaufdringlich als Namenskennzeichnung einbinden, für Web und Desktop/offline. Falls keine solche Funktion besteht, das Originalmaterial und eine konkrete passende spätere Einbindestelle übergeben, statt jetzt eine funktionslose Chatmaske oder deaktivierte KI-Knöpfe zu bauen. Das Bild allein darf keine laufende Ollama-Verbindung vortäuschen. Die eigentliche Offline-Assistentenintegration ist der nächste gesonderte Auftrag und blockiert die aktuelle Lieferung nicht.

Keine neue Hauptnavigation, kein endgültiges Umbenennen Story Room → StoryForge und keine Pflichtkarten/-formulare daraus ableiten. Es bleibt beim vom Anwender gewünschten ruhigen Arbeitsbereich.

## Prüfung und Übergabe

Gezielt mit synthetischen Daten in Chromium und WebKit: langes Skript mitten in einer Szene, Textanker/Take vor und nach allen Zoomwegen vergleichen, auch mit unsichtbar entferntem Cursor und verzögertem Layout; Auswahl/Undo/Tabzustände erhalten. Prüfen, dass derselbe Text an derselben Höhe bleibt und Dokument-/PDF-Geometrie nicht neu umbricht. Toleranz aus tatsächlicher Pixelrundung erklären, keinen Seitenversatz als gültig werten.

Phasentitel aller Modelle breit und schmal, bei den üblichen UI-Skalierungen, auf Worttrennung, komplette Zeichen, gemeinsame Höhe und Markerabstand prüfen. Echte Browseraufnahmen erzeugen; keine HTML-Mockups. Produktionsbuild und relevante bestehende Menü-/Timeline-Fälle ausführen. Keine eigene wiederholte vollständige Windows-Release-Matrix; Haupt-Codex prüft dein Ergebnis abschließend im integrierten echten Windows-Paket.

Liefere atomare Implementierungscommits/PR mit Basis/Programmcommit, betroffenen Dateien, knappen Integrationshinweisen und docs/RESULT_20261217_B.md. Eng begrenzte Änderungen an refinement.ts gegen Haupt-Codex abstimmen bzw. im PR exakt beschreiben, keine ganze Altdatei übernehmen. A besitzt Import/Rollen-/PDF-Semantik; Haupt-Codex Schrift-Compositing und Veröffentlichung. Deine bisherigen Menüs bleiben unangetastet, sofern keine direkte Korrektur für diesen Auftrag nötig ist.

Nicht bei einem Plan oder bloßen Reproduktionsbericht aufhören: Zoomanker und Wortumbruch tatsächlich implementieren und liefern. Kein eigener öffentlicher Download und keine separate Webumschaltung; gemeinsame Veröffentlichung erfolgt durch den Haupt-Codex.
