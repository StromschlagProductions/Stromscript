# Veröffentlicht · Story Room und aufgeräumtes Dateimenü

**Web und Windows-Download sind veröffentlicht und öffentlich geprüft.**

- [Webversion öffnen](https://larseickstaedt.de/Stromscript/)
- [Aktuelles Windows-ZIP herunterladen](https://github.com/StromschlagProductions/Stromscript/releases/download/v0.6.4-DEV-story-room-menu-449fb939/STROMSCRIPT-DEV-Story-Room-Menue-Windows-x64.zip)
- [DEV-Release mit Voraussetzungen und bekannten Grenzen](https://github.com/StromschlagProductions/Stromscript/releases/tag/v0.6.4-DEV-story-room-menu-449fb939)

Gemeinsamer Programmstand: `449fb939bac0671c4a0f1116f5d217df69a2da54`.
[PR #26](https://github.com/StromschlagProductions/Stromscript/pull/26) übernimmt
Story Room und Menü aus dem geprüften gemeinsamen Stand einschließlich des bereits
öffentlichen Papier-Fixes. Veröffentlichung auf dem vorhandenen freigegebenen Zweig
`feature/web-workplace-publication`; kein main-Merge. Die bisher öffentliche
BACKLOG-Version bleibt unverändert. Keine Änderungen am laufenden Schriftumbau.

## Sichtbare Änderungen

Story Room steht direkt unter Skript und öffnet die Timeline. Szenenbalken und
Tabelle sind verbunden; Doppelklick springt ins Skript, die Schreibszene bleibt
markiert. Figurenverlauf und Spielzeitaufschlüsselung werden bei Bedarf eingeblendet.
Die fünf Erzählmodelle einschließlich eigener Schemata bleiben verfügbar; Phasenfelder
haben Platz für mindestens zwei Zeilen, gleiche Höhe und zentrierten Text bei
unveränderter Schriftgröße. Hilfe und weitere Einstellungen bleiben zurückhaltend.

Das Dateimenü bündelt Einstieg, Sichern, Austausch, Ausgabe und Google Drive.
PDF/Fountain stehen jeweils einmal unter Exportieren. Windows behält seine nativen
Dateisicherungen. Befehle, Tastenkürzel, Speicherlogik und Dokumentidentität bleiben erhalten.

## Tatsächlich geprüft

[Vollständige Programmprüfung](https://github.com/StromschlagProductions/Stromscript/actions/runs/50116253560)
und [erfolgreicher öffentlicher Abschluss](https://github.com/StromschlagProductions/Stromscript/actions/runs/50122630931).
Ausschließlich synthetische Dokumente und Konten; keine Prüfaufträge an den Autor.

| Prüfung | Ergebnis |
| --- | --- |
| Gesamter Chromium-/WebKit-Lauf | 531 bestanden, 161 bestehende Plattform-/opt-in Fälle übersprungen; keine Fehler |
| Gebauter Papierstart, beide Browser, 125/150 % | 4 bestanden |
| Schreibmatrix, 2/131/224 Seiten, Ansichten, Positionen, Speicherzustände | 54 Fälle, 432 Zeichen; P95 30 ms, alle unveränderten Grenzen bestanden; Text/Cursor/Undo geprüft |
| Tatsächliche Windows-App mit nativer GDI-Ausgabe | 21 bestanden, ein reiner Browser-Injektionsfall übersprungen |
| Neu entpacktes Windows-ZIP mit bereinigtem PATH | 2 echte Menü-/Exportfälle bestanden |
| Kompatibler Rückweg einschließlich wartendem Worker und gehaltenem Upload | 2 bestanden; lokaler Gegenlauf ebenfalls bestanden |
| Direkte öffentliche HTTPS-Anwendung | HTTP 200, exakte Quelle, Produktionskonfiguration und alle 39 Programmdateien integritätsgeprüft |
| Öffentliches Schreiben/Sichern/Neuladen und Offlinebetrieb | bestanden; stabile Blockidentitäten, fünf Modelle, Offline-Hilfe, beide PDF-Profile mit eingebetteten Schriften |
| Öffentlicher Papierstart, 125/150 % | 2 bestanden; keine dunklen Zwischenbilder, echte Papierpunkte weiß |
| Öffentliche Menüs und tatsächliche PDF-/Fountain-Exporte | 4 bestanden, Chromium und WebKit, einschließlich schmaler Fenster und UI-Skalierung |
| Öffentlich heruntergeladenes Windows-ZIP | anonymer Download, SHA256, ZIP-CRCs und sämtliche Manifestdateien bestätigt |

Die erste Freigabe hielt korrekt an einer Prüfhilfe an: Beim Rückwechsel zur bewusst
älteren Anwendung erwartete diese das neue Drive-Untermenü. Die Hilfe unterstützt
jetzt den vorhandenen flachen und den neuen Menüweg; sämtliche fachlichen Prüfungen
bleiben erhalten. Die Fortsetzung bestätigte maschinell, dass alle Anwendungsinputs
gegenüber der vollständig geprüften Quelle unverändert sind. Eine abweichend
übergebene Buildkennung wurde ebenfalls vor Auslieferung abgefangen und korrigiert.
Die Veröffentlichung verwendet exakt denselben Programmstand wie das zuvor
geprüfte Windows-Paket; bestandene Gesamtprüfungen wurden erhalten.

[Prüfübersicht](menu-publication-checks/verification.json) ·
[unveränderte Programminputs](menu-publication-checks/continuation.json) ·
[Schreibbudgets](menu-publication-checks/writing-budget.md) ·
[öffentliche Auslieferung](menu-publication-checks/public-web.json) ·
[anonymer Windows-Download](menu-publication-checks/release.json).

## Echte Bildschirmaufnahmen und Bedienung

Diese neuen Bilder stammen direkt von der öffentlichen Webversion beziehungsweise
vom tatsächlichen Start des entpackten Produktions-ZIPs. Keine Entwürfe.
[Herkunft und Bildprüfsummen](menu-publication-media/provenance.json).

| Ansicht | Aufnahme |
| --- | --- |
| Öffentliches Dateimenü, Chromium | [PNG](menu-publication-media/Datei-Web-Chromium.png) |
| Öffentliches Dateimenü, WebKit | [PNG](menu-publication-media/Datei-WebKit.png) |
| Öffentlicher Story Room, offline | [PNG](menu-publication-media/Story-Room-Web-offline.png) |
| Dateimenü aus dem entpackten Windows-ZIP | [PNG](menu-publication-media/Datei-Windows.png) |
| Windows-Untermenü Exportieren | [PNG](menu-publication-media/Exportieren-Windows.png) |

Die bereits gelieferte echte [Windows-Bewegungsaufnahme des Szenensprungs](story-room-analysis-media/Szenensprung-Windows.mp4)
und die [grafischen Analysen einschließlich aller zwölf Heldenreise-Phasen](STORY_ROOM_ANALYSIS_RESULT.md)
bleiben erhalten. Ihre ursprüngliche Feature-Prüfherkunft ist dort ausgewiesen;
sie werden nicht als neue öffentliche Aufnahme ausgegeben.

## Windows und verbleibende Grenzen

ZIP vollständig entpacken und STROMSCRIPT.exe mit allen Unterordnern starten.
Windows 10 ab 1809/Windows 11 und vorhandenes WebView2; unsignierte DEV-Vorabversion.
Reguläre Drive-/Picker-Konfiguration enthalten. Schreiben und Analysen funktionieren
offline ohne GEORGE, STEVEN oder Ollama.

Alle 48 Manifestdateien des heruntergeladenen Pakets sind unabhängig geprüft,
einschließlich Versionskennung und EXE; die 27 nativen Komponenten sind bytegleich
zum gepinnten gemeinsamen Basisprogramm `0363e40`.
[Paketprüfung](menu-publication-checks/windows-package.json).

Die allgemeine GDI-Leistungsabnahme bei getakteter Eingabe und paralleler PDF-Ausgabe
bleibt offen. Ein echter Google-Abgleich zweier privater Geräte wurde nicht
nachgewiesen; der optionale Spielzeitvergleich ist nicht empirisch kalibriert.
Vorhandene Releases werden nicht überschrieben.

Vor Umschaltung wurden das vorherige öffentliche Programm und der kompatible Rückweg
als 90-Tage-Artefakte im Abschlusslauf gesichert. Der vorhandene Wiederherstellungsweg
akzeptiert diesen geprüften Abschlusslauf. Ein tatsächlicher Rückfall war nicht nötig.

Bereits offene Schreibsitzungen werden vom wartenden Service Worker weiter geschützt.
Nach dem Sichern einmal **alle STROMSCRIPT-Tabs schließen und neu öffnen**, um die
neue Version zu aktivieren. **Keine Browserdaten löschen.**
