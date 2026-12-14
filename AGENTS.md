# Arbeitsregeln für STROMSCRIPT

- Schreibkomfort hat Vorrang vor Funktionsumfang. Die klassische Drehbuchästhetik, die deutsche Bedienung und die vollständig per Tastatur erreichbaren Schreibfunktionen erhalten.
- Der Autor schreibt. Das Programm leitet Organisation, Berechnungen und Analysen ab. Keine verpflichtende Datenpflege, Projektassistenten, Dashboards oder Unterbrechungen.
- Der Editor muss lokal und offline nutzbar bleiben. Keine Telemetrie, keine Übertragung von Skripten. Unveröffentlichte Texte, lokale Schriften und Wörterbücher dürfen weder im Git-Verlauf noch in Logs, Screenshots oder Artefakten landen. Ausschließlich synthetische Beispieldaten verwenden.
- Änderungen klein halten. Semantik, Darstellung und Projektionen trennen. Keine fremden proprietären Implementierungen übernehmen. Keine allgemeine Projektlizenz ohne Entscheidung des Inhabers festlegen.
- Vor Änderungen docs/EDITOR_BEHAVIOR.md und docs/FILE_FORMAT.md berücksichtigen. Neue Übergänge, Speicheränderungen und Fehlerfälle mit Qt Test absichern. Layoutänderungen an echten Fensteraufnahmen prüfen. Den Ablauf aus docs/TESTING.md ausführen und Grenzen offenlegen.

## Gemeinsame Entwicklung ab 0.3

Desktop und Web sind ein Produkt. Auf main entwickeln. Vor Änderungen Remote-Branches und offene Arbeiten prüfen. Der frühere Web-Branch bleibt historisch erhalten und darf nicht unabhängig veröffentlicht werden. Keine erzwungenen Pushes.

shared/studio.json ist die gemeinsame Quelle für Elementnamen, vorläufige Enter-/Tab-Regeln, Profilgeometrie, Farben und Symbole. shared/fixtures enthält die gemeinsamen synthetischen Testdokumente. docs ist die gemeinsame Dokumentation, web/README.md beschreibt nur den technischen Einstieg. IDs alter Elementtypen und bestehende Dokumentinhalte erhalten.

Der ausdrückliche Auftrag 0.4 hebt den Modulstopp für Dokumentregister, Titelblatt, Rollen/Casting/Koordination, Berichte und Fountain auf. Web zuerst bereitstellen und prüfen, danach Windows. Priorität haben Schreibfluss, sichere lokale Ablage und ehrliche Dokumentation nicht fertiger Funktionen. Der ausdrückliche Auftrag 0.5 hebt den Drive-Modulstopp auf. Google Drive und die Ergänzungen in docs/AUFTRAG_05.md sind jetzt Entwicklungsumfang; Git-Backup, KI, Whisper, GEORGE, STEVEN und Lektoratsmodule bleiben Roadmap.

Gemeinsame Verträge und Fixtures in Qt Test und Playwright prüfen. Bei Designänderungen beide Anwendungen mit demselben shared/fixtures/studio-v1.json, 1600 × 1000 Pixeln, CALVARIA, 150 % und erster Szene aufnehmen. Unterschiede und nicht ausgeführte Prüfungen benennen. Eine erfolgreiche CI ersetzt keine gestalterische Freigabe durch den Hauptanwender.
