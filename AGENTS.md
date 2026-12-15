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
