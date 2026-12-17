# Dateimenü · B19

[PR #25](https://github.com/StromschlagProductions/Stromscript/pull/25) auf
`feature/menu-cleanup`, eigener Checkout auf dem gemeinsamen Stand von PR #23,
`3fbf9dbbe0135113882bfc16ff2e8ac535846673` (Programm `0363e40`). Aktuelle AGENTS.md
und Katalog auf main `e4ab6d0` gelesen. **Anwendungs-/Prüfstand:
3a938c60639bccc39da3f31e46b9105e2ca76f66.** Nachfolgende Berichts- und Bildcommits
ändern den Anwendungscode nicht. Kein Merge oder öffentliches Deployment.

## Sichtbare Ordnung

Die bisherige Dateiliste mit 17 direkten Einträgen im Browser hat jetzt 13,
verteilt auf fünf Gruppen mit feinen Trennlinien:

| Gruppe | Befehle |
| --- | --- |
| Einstieg | Neu, Öffnen, Letzte Projekte |
| Sichern | Speichern, Speichern unter, Kopie herunterladen, Lokale Sicherungen |
| Austausch | Importieren und Exportieren als Untermenüs |
| Ausgabe | PDF-Vorschau, Drucken / PDF, Titelblatt gestalten |
| Geräteabgleich | Google Drive als Untermenü |

PDF und Fountain stehen jeweils einmal unter **Exportieren**. Die zusätzlichen
Export-Stellvertreter aus `file-workflow.ts` sind entfernt; vorhandene
Befehlsknoten werden verschoben und bleiben Eigentümer ihrer Handler und IDs.
Die PDF-Schaltfläche in der Werkzeugleiste bleibt der vorhandene direkte Zugang.
**Google Drive** enthält Verbinden/Konto verwalten/Erneut verbinden je nach Zustand,
Dokumente und Einstellungen sowie Jetzt synchronisieren. Die früher wiederholte
Kontobezeichnung entfällt innerhalb dieses eindeutig benannten Untermenüs.

Windows behält außerdem **Sicherungen dieser Datei** in der Speichergruppe.
Die bestehende Downloadkopie, lokale Sicherungen, letzte Projekte und Dateiauswahl
bleiben erhalten. Die Speicher-/Kontologik und Ausgabeimplementierungen werden
nicht geändert. Bestehende Tastenkürzel, Dokumentidentität, Auswahl und Undo bleiben
bei der Menüorganisation erhalten.

Untermenüs nutzen weiterhin die gemeinsame Überlagerung mit Randkorrektur und
Maus-/Tastaturführung. Ein Klick nach Hover lässt das Untermenü offen. Escape
kehrt zur jeweiligen Überschrift zurück und schließt erst danach das Hauptmenü.
Lange Beschriftungen umbrechen innerhalb der begrenzten Fläche; kein horizontales
Scrollen in Export- und Drive-Untermenü bei 420/900 px und UI 100/150/200.
Schriftgrößen, Papier, GDI, Zeitkern und Projektformat werden nicht geändert.

## Tatsächlich geprüft

[Vollauf 50088196777](https://github.com/StromschlagProductions/Stromscript/actions/runs/50088196777) und
[erfolgreicher Abschluss 50092788971](https://github.com/StromschlagProductions/Stromscript/actions/runs/50092788971).
Ausschließlich synthetische Dokumente und Konten, keine Handtests des Autors.

| Prüfung | Ergebnis |
| --- | --- |
| TypeScript/Vite-Build lokal und im CI | bestanden |
| Gezielte bestehende Menü-/Navigationsfälle lokal | 22 bestanden |
| Neue reale Export- und Menübedienung lokal | 2 bestanden |
| Speicher-, Drive-, Konto- und Konfliktfälle mit neuen Wegen lokal | 35 bestanden |
| Gebautes Offlinepaket lokal | 3 bestanden |
| Vollständiger Chromium-/WebKit-Lauf | Vollauf: 526 bestanden, 161 bestehende Plattform-/opt-in Fälle übersprungen; eine PDF-Prüfung zunächst ohne Prüfbibliothek. Nachinstallation: 5 bestanden (PDF-Vergleich + Menüs beider Browser), eine bestehende WebKit-PDF-Qualifikation übersprungen |
| Gebautes Offlinepaket in Chromium/WebKit | 6 bestanden |
| Gebaute Windows-App mit vorhandener nativer Schriftausgabe | 19 bestanden, ein reiner Browser-Injektionsfall übersprungen; keine Fehler |

Die neuen Bedienfälle erzeugen tatsächliche PDF- und Fountain-Dateien über das
Menü. PDF-Kennung, Fountain-Inhalt, vorgeschlagener Projektname, unveränderte
Dokumentdaten und Cursorposition werden geprüft. Die Grenzprüfung fand zunächst
einen horizontalen Überlauf der langen Drive-Beschriftung bei großer UI-Skalierung;
die Korrektur nutzt kurze Namen und einen auf diese Untermenüs begrenzten Umbruch.
Die abschließenden Prüfungen setzen die Grenzen nicht herab.

Im ersten Windows-Lauf ließ die angepasste Testbereinigung nach einem Escape das
Datei-Hauptmenü offen. Der nächste serielle Test schloss es versehentlich und
wartete auf den unsichtbaren Öffnen-Befehl. Die Bereinigung schließt jetzt beide
Menüstufen und prüft diesen Ausgangszustand. Alle 20 Windows-Fälle wurden danach
erneut ausgeführt. Die Prüfumgebung installiert außerdem die vorher fehlende
PyMuPDF-Version 1.26.6. Es wurden ausschließlich Test/Workflow geändert;
`web/src`, `desktop-tauri` und `shared` sind gegenüber `684c7ed` identisch.
Die bereits bestandenen 526 Browserfälle werden zusammen mit der gezielten
Nachprüfung des einzigen Fehlfalls gewertet. Der unabhängige PDF-Vergleich besteht
für alle zwölf Kombinationen aus Format-/Seiten-/Titelblattfall, Profil und Zoom;
[Messwerte](menu-cleanup-checks/pdf-screen.json), kein gesenkter Grenzwert.

Die bestehenden Speicher-/Drive-Fälle verwenden ihre bisherigen Fehler-, Konto-,
Wiederöffnungs- und Konfliktprüfungen. Lediglich der tatsächliche Weg ins neue
Untermenü ist ergänzt. Der Windows-Lauf prüft außerdem native Datei-/Anmeldewege,
Story Room, Szenensprünge und Rückkehr mit erneut gezeichneter GDI-Ausgabe.
[Protokoll und Medienherkunft](menu-cleanup-checks/verification.json).

## Windows-Vergleichsversion

**[Windows-Vergleichsversion als ZIP herunterladen](https://github.com/StromschlagProductions/Stromscript/actions/runs/50092788971/artifacts/17135437824)**

Anwendung **STROMSCRIPT.exe**, neu gebaut aus dem oben genannten Programmcommit.
VERSION.txt und SHA256.txt gehören zum Paket. Nach Download sind alle ZIP-CRCs, die Versionskennung, EXE-SHA256 und die
27 unveränderten nativen Komponenten unabhängig bestätigt.
EXE-SHA256: `94616b8451207f9bb110a269f7cbe8c314d1727a0c81b1aa8214de98bdf164d9`.
[Prüfsummen und Komponentenvergleich](menu-cleanup-checks/windows-package.json).
Die unveränderten nativen GDI-/Qt-Komponenten stammen aus dem bereits gepinnten
Programm `0363e40df71c28ddf5b7551b4586b2df3a63d53d`, Lauf `50050880709`.
Version und bisherige EXE-Prüfsumme wurden vor dem Bau geprüft; sämtliche Dateien
unter `gdi/` werden vor/nach der neuen Paketierung per SHA256 verglichen.
Keine neue Schriftinstallation oder Änderung am nativen Schriftweg.

Dies ist der **Menüvergleich auf dem gemeinsamen PR23-Stand**, keine neue allgemeine
Produktfreigabe. Die im [Integrationsbericht](COMBINED_STORY_RUNTIME_RESULT.md)
dokumentierten offenen Takt-/PDF-Leistungsgrenzen des Basisstands werden hierdurch
nicht neu abgenommen oder als behoben ausgegeben. Start mit allen Unterordnern;
Windows 10 1809/11 und vorhandenes WebView2. Google-Prüfkonfiguration synthetisch.
Actions-Downloads werden 30 Tage vorgehalten und erfordern GitHub-Anmeldung.

## Echte Bildschirmaufnahmen

Alle Bilder stammen aus tatsächlich gestarteten Browsern bzw. der gebauten App.
Gemeinsames `shared/fixtures/studio-v1.json`, CALVARIA Classic, Skriptzoom 150 %,
1600 × 1000 px; schmale Ansicht 420 × 650 px. Keine privaten Nutzertexte oder
Referenzbilder übernommen. Die vorhandene Navigationstransition wird vor der
Aufnahme abgewartet. PNGs sind unveränderte Bildschirmbilder, keine Entwürfe.

| Ansicht | Chromium | WebKit | Windows |
| --- | --- | --- | --- |
| Dateimenü | [PNG](menu-cleanup-media/Datei-Chromium.png) | [PNG](menu-cleanup-media/Datei-WebKit.png) | [PNG](menu-cleanup-media/Datei-Windows.png) |
| Exportieren | [Bildsatz](https://github.com/StromschlagProductions/Stromscript/actions/runs/50092788971/artifacts/17134876407) | [Bildsatz](https://github.com/StromschlagProductions/Stromscript/actions/runs/50092788971/artifacts/17134876407) | [PNG](menu-cleanup-media/Exportieren-Windows.png) |
| Google Drive | [Bildsatz](https://github.com/StromschlagProductions/Stromscript/actions/runs/50092788971/artifacts/17134876407) | [Bildsatz](https://github.com/StromschlagProductions/Stromscript/actions/runs/50092788971/artifacts/17134876407) | [PNG](menu-cleanup-media/Google-Drive-Windows.png) |
| Schmales Fenster | [Bildsatz](https://github.com/StromschlagProductions/Stromscript/actions/runs/50092788971/artifacts/17134876407) | [Bildsatz](https://github.com/StromschlagProductions/Stromscript/actions/runs/50092788971/artifacts/17134876407) | [PNG](menu-cleanup-media/Datei-schmal-Windows.png) |

Der Browser-Bildsatz enthält alle acht Original-PNGs aus Chromium und WebKit.
Die oben direkt verlinkten PNGs sind zusätzlich dauerhaft im PR abgelegt.

## Konkrete Übernahme

Nur den Delta dieses PRs auf `integration/story-runtime-current` übernehmen.
Produktänderungen betreffen `file-menu.ts`, dessen einmaligen Aufruf in
`file-workflow.ts`, kurze Menütexte in `drive-workspace.ts` und neun CSS-Zeilen für
Trennlinien/Umbruch. `main.ts`, Ausgabe, native Komponenten, Zeitmodell und
Speicherprotokoll bleiben unberührt. Die Menüpfade in vorhandenen Tests werden
aktualisiert; ihre fachlichen Prüfungen bleiben erhalten. Die Papierkorrektur aus
PR #24 und die Webveröffentlichung werden nicht übernommen oder überschrieben.

Berührt B19, B07/B13 und I19. Katalog und EDITOR_BEHAVIOR.md im eigenen Branch
aktualisiert. Main-Änderungen an App-Identität und weitere Schrift-/Papierarbeit
wurden gelesen und bleiben gesonderte Aufgaben.
