# Dateimenü · B19

Eigener Branch `feature/menu-cleanup` auf dem gemeinsamen Stand von PR #23,
`3fbf9dbbe0135113882bfc16ff2e8ac535846673` (Programm `0363e40`). Aktuelle AGENTS.md
und Katalog auf main `e4ab6d0` gelesen. Keine Zusammenführung in fremde Branches
und keine öffentliche Web-Umschaltung.

Die Dateiliste ist in fünf Gruppen gegliedert. Neu, Öffnen und letzte Projekte
stehen zusammen; Speichern, Speichern unter, Downloadkopie und lokale Sicherungen
bilden eine Gruppe. Import und Export sind benachbart. PDF und Fountain stehen
jeweils einmal unter Exportieren. Vorschau, Drucken und Titelblatt bleiben direkt
erreichbar. Die Drive-Befehle stehen in einem eigenen Untermenü mit kurzen Namen.

Vorhandene Befehlsknoten werden verschoben, ihre IDs und Handler bleiben erhalten.
Nur die früher zusätzlich erzeugten Export-Stellvertreter entfallen. Kein neuer
Datei-, Ausgabe-, Konto- oder Speicherweg. Bestehende Menüüberlagerung und
Tastaturführung werden weiterverwendet. Lange Untermenütexte umbrechen bei Bedarf;
Schriftgrößen, Papier, GDI, Zeitkern und Projektformat werden nicht geändert.

Prüfstand vor CI: TypeScript/Vite-Build bestanden; 22 bestehende gemeinsame
Menü-/Navigationsfälle bestanden. Die neue Grenzprüfung fand einen horizontalen
Überlauf bei großer UI-Skalierung; korrigiert und beide neuen Bedienfälle bestanden.
Vollständiger Browserlauf, gebautes Offlinepaket und Windows werden im eigenen
Prüfworkflow ausgeführt. Abschließende Ergebnisse, echte Bilder und Download
werden nach dessen Abschluss in diesem Bericht ergänzt. Keine Handtests des Autors.

Das Windows-Paket baut den gemeinsamen Editor und Tauri-Host neu. Die nativen
GDI-/Qt-Komponenten werden unverändert aus dem bereits gepinnten gemeinsamen
Programm `0363e40df71c28ddf5b7551b4586b2df3a63d53d`, Lauf `50050880709`, übernommen
und vor/nach dem Paketbau per SHA256 verglichen. Dies ist ein Menüvergleich mit
dem vorhandenen Schriftweg. Die im [Integrationsbericht](COMBINED_STORY_RUNTIME_RESULT.md)
dokumentierten offenen Takt-/PDF-Leistungsgrenzen des Basisstands werden hierdurch
nicht neu abgenommen oder als behoben ausgegeben.

Berührt B19, B07/B13 und I19. Der private Nutzerscreenshot wurde nicht übernommen;
alle Aufnahmen verwenden `shared/fixtures/studio-v1.json`, CALVARIA Classic,
Skriptzoom 150 %. Die vorhandene Arbeit aus PR #24 bleibt unabhängig.
