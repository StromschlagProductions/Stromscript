# Arbeitsregeln für STROMSCRIPT

## Produktkatalog und Übergaben

Vor einer neuen Aufgabe [docs/BACKLOG.md](docs/BACKLOG.md) lesen. Dort stehen die erhaltenen Funktionsideen, Beobachtungen, Quellen und offenen Entscheidungen; [Issue #6](https://github.com/StromschlagProductions/Stromscript/issues/6) ist die Eingangsstelle dazu. Auf älteren Branches den aktuellen Stand auf main nachlesen, ohne lokale Änderungen zurückzusetzen.

Der Katalog ist keine pauschale Entwicklungsfreigabe: Nur den ausdrücklich beauftragten Umfang umsetzen. Vorhandene Wünsche bei Änderungen berücksichtigen; Konflikte benennen. Neue bestätigte Punkte und Erledigungsnachweise im Katalog pflegen. Die Tabelle „Ersetzte Vorgaben“ beachten; alte technische Versuche nicht als aktuelle Anforderungen wieder einführen. Übergaben und Abschlussberichte nennen die berührten Kennungen. Sammelliste und Dokumentation ersetzen keine Prüfung des tatsächlichen Implementierungsstands.

- Schreibkomfort hat Vorrang vor Funktionsumfang. Die klassische Drehbuchästhetik, die deutsche Bedienung und die vollständig per Tastatur erreichbaren Schreibfunktionen erhalten.
- Der Autor schreibt. Das Programm leitet Organisation, Berechnungen und Analysen ab. Keine verpflichtende Datenpflege, Projektassistenten, Dashboards oder Unterbrechungen.
- Der Editor muss lokal und offline nutzbar bleiben. Keine Telemetrie, keine Übertragung von Skripten. Unveröffentlichte Texte, lokale Schriften und Wörterbücher dürfen weder im Git-Verlauf noch in Logs, Screenshots oder Artefakten landen. Ausschließlich synthetische Beispieldaten verwenden.
- Änderungen klein halten. Semantik, Darstellung und Projektionen trennen. Keine fremden proprietären Implementierungen übernehmen. Keine allgemeine Projektlizenz ohne Entscheidung des Inhabers festlegen.
- Vor Änderungen docs/EDITOR_BEHAVIOR.md und docs/FILE_FORMAT.md berücksichtigen. Neue Übergänge, Speicheränderungen und Fehlerfälle mit Qt Test absichern. Layoutänderungen an echten Fensteraufnahmen prüfen. Den Ablauf aus docs/TESTING.md ausführen und Grenzen offenlegen.

## Gemeinsame Entwicklung ab 0.3

Desktop und Web sind ein Produkt. main enthält den gemeinsamen integrierten Stand. Vor Änderungen Remote-Branches und offene Arbeiten prüfen; ausdrücklich beauftragte Korrekturen und Prototypen dürfen auf eigenen Branches in getrennten Arbeitsverzeichnissen entstehen. Zusammenführung und Veröffentlichung nur im Umfang des konkreten Auftrags. Historische Web-Branches sind keine unabhängig zu veröffentlichenden Produktlinien. Keine erzwungenen Pushes.

shared/studio.json ist die gemeinsame Quelle für Elementnamen, vorläufige Enter-/Tab-Regeln, Profilgeometrie, Farben und Symbole. shared/fixtures enthält die gemeinsamen synthetischen Testdokumente. docs ist die gemeinsame Dokumentation, web/README.md beschreibt nur den technischen Einstieg. IDs alter Elementtypen und bestehende Dokumentinhalte erhalten.

Schreibfluss, sichere Ablage und ehrliche Dokumentation nicht fertiger Funktionen haben Vorrang. Die Versionsaufträge und Freigaben früherer Entwicklungsstufen sind Historie, keine neue Umsetzungs- oder Veröffentlichungsfreigabe. Der konkrete aktuelle Auftrag bestimmt den Umfang; docs/BACKLOG.md trennt vorhandenen Bestand, vorbereitete Module, offene Wünsche und Prüfideen. Ein vorhandener Feature-Branch belegt keine Integration. Der Anwender hat am 15.12.2026 die gemeinsame Web-Grundlage mit Tauri als Desktop-Hülle als Entwicklungsrichtung bestätigt. Künftige Produktfunktionen im gemeinsamen Web-Editor entwickeln; Dateisystem, Desktop-Anmeldung und lokale Hilfsprogramme als Plattformdienste anbinden. Qt bleibt Rückfallversion, neue Produktfunktionen werden dort nicht parallel nachgebaut. PR #7 muss noch kontrolliert integriert werden; eine vollständige produktive Ablösung ist damit nicht schon erfolgt.

Gemeinsame Verträge und Fixtures in Qt Test und Playwright prüfen. Bei Designänderungen beide Anwendungen mit demselben shared/fixtures/studio-v1.json, 1600 × 1000 Pixeln, CALVARIA, 150 % und erster Szene aufnehmen. Unterschiede und nicht ausgeführte Prüfungen benennen. Eine erfolgreiche CI ersetzt keine gestalterische Freigabe durch den Hauptanwender.

## Plattformumfang und optionale KI – bestehende Vorgabe ausdrücklich erhalten

Diese Vorgabe gilt für die gesamte Anwendung und alle geeigneten Funktionen, nicht nur für Timeline und Dramaturgie: **Gemeinsame Fachfunktionen so weit technisch möglich vollständig im Browser und auf dem Desktop anbieten. GEORGE, STEVEN und Ollama sind keine Voraussetzung dafür.**

- Berechnung, Regelprüfungen, Wissens-/Modellreferenzen, Darstellung, Verwaltung und Ausgabe in gemeinsam nutzbaren Modulen halten. Browsergeeignete Funktionen nicht allein wegen ihrer Verbindung zu einem Assistenten als reine Desktop-/Ollama-Funktion entwerfen.
- GEORGE und STEVEN sollen auf dem Desktop umfassende optionale Unterstützung über alle fachlich geeigneten Bereiche bieten und vorhandene Projekt-/Skriptinformationen nutzen. Sie ergänzen die regulären Werkzeuge; das Deaktivieren oder Fehlen eines Sprachmodells darf diese nicht sperren.
- Ollama ist eine optionale Modellanbindung, keine fachliche Pflichtabhängigkeit. Zusätzliche modellgestützte Interpretation/Generierung von deterministischen Berechnungen und regel-/wissensbasierten Hilfen unterscheiden; keine künstlich erzeugte Antwort als echte semantische Analyse ausgeben.
- Auch mögliche Assistentenzugänge im Browser nicht grundsätzlich ausschließen. Tatsächlich verfügbare, ausdrücklich gewählte Modellanbindungen getrennt behandeln; daraus folgt keine pauschale Freigabe zur Übertragung privater Skripte oder Einführung eines kostenpflichtigen Dienstes.
- Unvermeidliche Betriebssystem-/Browserunterschiede konkret benennen und in Plattformdienste kapseln. Daraus keine zweite unabhängig entwickelte Fachanwendung oder unnötig beschnittene Web-Ausgabe machen. Schreiben bleibt ohne KI vollständig möglich; Hintergrundanalyse darf die Eingabe nicht ausbremsen.

## Verlässliche Aufträge und überprüfbare Übergaben

Der Anwender beschreibt das gewünschte Verhalten; die vollständige technische Übersetzung und der Abgleich liegen beim formulierenden Agenten. Der Anwender muss technische Aufträge nicht als zweite Qualitätssicherung Wort für Wort prüfen.

- Bestätigte Namen, Schreibweisen, Farben, Positionen, Tastaturabläufe und Ausschlüsse gegen den aktuellen konkreten Auftrag und den aktuellen Katalog abgleichen. Markenschreibweise exakt **STROMSCRIPT**. Bestätigte Angaben bei Folgeaufträgen nicht beiläufig umformulieren oder normalisieren.
- Eine maßgebliche aktuelle Auftragsfassung erhalten. Änderungen gezielt einarbeiten; keine widersprüchlichen Nachträge oder stillschweigenden Umfangserweiterungen. Angeforderte kopierbare Aufträge vollständig in einem betitelten Dokument-/Schreibkasten liefern, nicht als Codeblock oder verstreute Fragmente.
- Vor Abgabe den Auftrag anhand der relevanten Vorgaben kontrollieren: Was muss enthalten sein, was muss erhalten bleiben, was ist ausgeschlossen, woran wird die konkrete Lieferung erkannt? Nicht beauftragte Entscheidungen nicht als Nutzeranforderung ausgeben. Nur tatsächlich fehlende, entscheidende Informationen erfragen.
- Unabhängige Arbeiten nicht unnötig koppeln: Die aktuelle Navigation wartet nicht auf die parallele Schriftuntersuchung. Keine neue Gesamtprüfung oder Architekturänderung allein aus einem anderen Arbeitspaket ableiten.
- Übergabe von Anhängen überprüfen: Ein Chat-/Library-Link oder ein hier sichtbares Bild belegt keinen Dateizugriff des empfangenden Entwicklers. Autorisierte Projektressourcen über einen für den Empfänger erreichbaren Weg bereitstellen; konkrete Dateipfade und Revisionen nennen. Private Referenzbilder, Texte und lokale Schriften nicht dadurch veröffentlichen.
- Jeden Testbuild mit eindeutigem Programmstand, tatsächlichem EXE-Namen und verständlichem Zweck kennzeichnen: aktueller Gesamtstand oder isolierte Probe auf anderer Grundlage. Dem Anwender genau sagen, welcher Stand für welchen Zweck bestimmt ist; keine Probe als vollständigen Ersatz ausgeben.
- Beobachtung, Hypothese, gemessenen Befund und fertig integrierte Korrektur auseinanderhalten. Ein grüner Test ersetzt keine sichtbare Umsetzung oder persönliche Gestaltungsabnahme. Ergebnisgrenzen nicht allein durch wiederholte Formulierung zu bewiesenen Ursachen oder Unmöglichkeiten machen.
- Aktuelle ausdrückliche Freigaben und Lieferziele prüfen, statt Einschränkungen wie „keine Web-Veröffentlichung“ ungeprüft aus jedem alten Auftrag weiterzukopieren. Bereitstellung, Merge und Produktfreigabe getrennt benennen.
- Kein Hintergrundarbeiten oder automatisches Erreichen anderer Chats behaupten. Laufende externe Sitzungen müssen Änderungen tatsächlich einlesen. Keine erfundenen Fertigzeiten oder zugesagte Fehlerfreiheit; geschätzte Zeiten und tatsächlich abgeschlossene Ergebnisse klar unterscheiden.
