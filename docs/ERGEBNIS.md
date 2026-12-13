# Ergebnisbericht · STROMSCRIPT 0.1 DEV

Das leere Projekt wurde als C++17-Anwendung mit Qt 6 Widgets, CMake und GitHub Actions aufgebaut. Für die Bedienung sind keine Nutzerkonten, KI, Netzwerkverbindung oder Projektstammdaten erforderlich.

## Funktionsstand

Zehn Absatzarten, kontextabhängiges Enter und Tab, Szenenindex, Rollenpräfixe und Gesprächswechsel, freie Texteingabe und Formatierung, Auswahl, Zwischenablage, Undo/Redo, Suche, Zoom, Fokus, lokale Überschriftenschrift, Einstellungen, atomisches Speichern und Wiederherstellung sind implementiert. Die vier Courier-Prime-Schnitte sind in der EXE. Die lokale Schrift bleibt außerhalb des Projekts. Das Beispielmaterial wurde künstlich erstellt.

## Nachweise

- Linux, Qt 6.8.2, GCC 14, Release, offscreen. Der erste Lauf deckte einen durch Zoom ausgelösten Änderungsstatus, ein schreibgeschütztes Testprofil und nur 137 Seiten auf. Der Rand wird beim Dokumentaufbau gesetzt. Die Tests laufen mit schreibbarem Testprofil und mehr Text.
- Beim erweiterten Lauf meldete Qt Test zehn bestandene Einträge inklusive Einrichtung und Abschluss, keine Fehler oder übersprungenen Tests. Acht Fachprüfungen einschließlich der Fensteraufnahmen liefen. 4.600 Absätze ergaben 197 Seiten. Ein Lauf ergab 162 ms für Aufbau und Layout, 133 ms für 101 Scrollschritte, 32 ms für 100 simulierte Eingaben und 48.296 KiB maximalen residenten Speicher des vollständigen Testprozesses. Diese Einzelmessung ist keine Aussage über die Latenz auf dem Zielgerät.
- [Windows-Build](https://github.com/StromschlagProductions/Stromscript/actions/runs/49160674376) und [erster Prerelease](https://github.com/StromschlagProductions/Stromscript/actions/runs/49160728925) bestanden einschließlich Start der entpackten Anwendung. ZIP nach Download per SHA256 und Archivprüfung verifiziert. Die Prüfung der Dateiliste zeigte einen abweichenden Namen des deutschen Qt-Katalogs. Build 2 lädt den ausgelieferten Katalog und überprüft beim Starttest zusätzlich die deutsche Beschriftung der Abbrechen-Schaltfläche.
- [Schreibansicht](bilder/Schreibansicht.png), [Navigator](bilder/Navigator.png), [Vorschläge](bilder/Rollen.png), [Fokus](bilder/Fokus.png) und [Seitenlayout](bilder/Layout.png) zeigen das laufende Qt-Fenster unter Linux. Schrift, klassische Einzüge und Abstände wurden visuell kontrolliert.

## Grenzen

Synthetisches CALVARIA-Layout ohne Abgleich mit privaten Originalen. Kein Profilwechsel, keine typografische Gruppierung von Rolle und Dialog über Seitengrenzen. Zoom kann den Umbruch beeinflussen. Keine PDF- oder Importfunktion. Vorschläge verwenden eine Heuristik. Reste früherer Absturzsicherungen können erneut angeboten werden. Die [Windows-Praxistests](TESTING.md) am realen Arbeitsplatz stehen noch aus.
