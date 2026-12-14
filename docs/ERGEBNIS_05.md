# STROMSCRIPT 0.5 DEV

Veröffentlicht am 14.12.2026. Web und Windows verwenden den geprüften Quellstand `cc7f97236b7c1cd8784dd8a35421ea369c691b42`.

[Web öffnen](https://larseickstaedt.de/Stromscript/) · [Windows x64 herunterladen](https://github.com/StromschlagProductions/Stromscript/releases/download/v0.5-DEV/STROMSCRIPT-v0.5-DEV-Windows-x64.zip) · [Release und sämtliche Nachweise](https://github.com/StromschlagProductions/Stromscript/releases/tag/v0.5-DEV)

Google Drive ist optional. Für die Auswahl vorhandener Ordner muss im Google-Cloud-Projekt noch die Picker API aktiviert und ein eingeschränkter öffentlicher Browser-API-Schlüssel hinterlegt werden. Es wurde kein produktiver Picker-Schlüssel bereitgestellt. Die Einrichtung steht im [Drive-Leitfaden](GOOGLE_DRIVE_05.md); die reale private Google-Abnahme bleibt offen.

## Implementiert

- Web-Anmeldung über Google Identity Services; Windows über Systembrowser, PKCE und Loopback. Nur `drive.file`. Web-Tokens ausschließlich im Arbeitsspeicher, Windows-Zugangsdaten benutzergebunden per DPAPI. Keine privaten Daten im Repository.
- Speicherortwahl bei Ersteinrichtung (automatisch, vorhandener Ordner, STROMSCRIPT-Unterordner), offizieller Google Picker mit `drive.file`, geräteübergreifender Standardort und feste bestehende Projektordner. Die fremde Ordnerauswahl benötigt noch die aktivierte Picker API und einen eingeschränkten Browser-Schlüssel; dieser kann im Dialog hinterlegt werden. [Einrichtung](GOOGLE_DRIVE_05.md).
- App-eigene Dokumentliste und Ordnerwiederverwendung, bewusste Übernahme lokaler Projekte, Öffnen, Umbenennen, Archivierung, Historie und Wiederherstellung. Unveränderliche Revisionen, dauerhafte Uploadwarteschlange, Rücklesebestätigung, Offline-Wiederholung und Konflikte ohne automatische Überschreibung. [Protokoll](GOOGLE_DRIVE_05.md).
- Eine gemeinsame gruppierte Werkzeugleiste mit Skriptzoom oben, rechts Selawik Bold und 40-Pixel-Originalmarke. Keine durchgehende untere Statusleiste. Kompakte konfigurierbare Navigatoranzeige und sichtbare Fehler auch bei verborgenem Navigator.
- Navigator ohne maximale Breite, beide Arbeitsbereiche vollständig schließbar und wieder aufziehbar. Lange Überschriften umbrechen. Getrennte gespeicherte UI-/Skript-Skalierung, Absatzausrichtung mit Undo/Redo und PDF, kompakter Skalierungsdialog.
- Der native Szenenbericht zählt den tatsächlichen letzten Szenenabsatz und hält seine Spalten lesbar; lange Inhalte bleiben über Tooltips und vollständige Exporte verfügbar.
- Native äußere Scrollleisten und sichtbare Seitenzwischenräume ohne Änderung der Druckgeometrie. KADAITCHA ohne Pflichtinstallation der Bohemian Typewriter; eingebettete Courier Prime, Szenenüberschriften 14 pt. Erste linke Take-Nummern nach Web-Seitenumbrüchen korrekt verankert.

## Abschlussprüfung

- [Web-Lauf 49417757270](https://github.com/StromschlagProductions/Stromscript/actions/runs/49417757270): 124 bestandene Browserprüfungen in Chromium und WebKit, anschließend Deployment und erfolgreiche Prüfung der tatsächlich öffentlich ausgelieferten Oberfläche. Frischer Browser, dunkles Browser-Systemdesign, UI 100/125/150/200, KADAITCHA ohne Schriftinstallation, PDF und die mitgelieferte Picker-Seite. Der öffentliche Nachweis bestätigt `/Stromscript/assets/main-N4l3uoM7.js` und keine JavaScript-Fehler.
- [Windows-Lauf 49417756649](https://github.com/StromschlagProductions/Stromscript/actions/runs/49417756649): 41 Qt-Prüfungen, entpacktes portables Paket mit isoliertem Suchpfad gestartet und die tatsächliche Anwendung unter Windows Server 2022 aufgenommen. System-Hell- und Dunkelmodus sowie zusätzliche Starts mit Qt-Geräteskalierung 125/150/200 %. Originales Fenster-/EXE-Icon und Selawik-Branding bestätigt.
- Sichtkontrolle von Editor, Titelblatt, Rollen, Casting, Koordination, Schauplätzen, Einstellungen, Berichten, Menüs, Kontextmenü, Autovervollständigung und Drive-Dialogen. Alle 41 verglichenen Widget-Aufnahmen sind zwischen System-Hell-/Dunkelmodus pixelgleich. Die zusätzliche Desktop-Aufnahme unterscheidet sich erwartungsgemäß durch die Windows-Oberfläche. Der bei der Sichtprüfung aufgefallene Szenenbericht wurde vor Veröffentlichung korrigiert und erneut aufgenommen.
- Die vier nativen Prüf-PDFs haben jeweils 100 A4-Seiten und alle 800 linken Take-Nummern. Bei beidseitiger Nummerierung sind außerdem alle 800 rechten Nummern vorhanden; bei ausschließlich linksseitiger Ausgabe keine rechten. Beide Profile wurden vollständig ausgewertet. Die Browserprüfungen kontrollieren zusätzlich die gerenderten Seitenanfänge nach Neupagination und Szenenverschiebung.
- Titelblatt-PDF bei UI 100 und 200 mit identischem Rasterbild; keine Auswahlrahmen im PDF. Courier Prime Regular/Bold/Italic im Skript-PDF eingebettet. Native Absatzpositionen gegen A4-Druck verglichen; Einfügen, Cursor, Page Up, Cover-Versatz und große Dokumente geprüft.
- Vollständige Projektdaten, lokale Wiederherstellung, angenommener Upload mit verlorener Antwort, stabile Datei-/Ordner-IDs, Konfliktzweige, Speicherortwechsel ohne Projektverschiebung und unveränderte fremde Ordner mit synthetischen Google-Diensten geprüft. Diese Prüfungen sind keine echte Google-Kontoabnahme.

Das veröffentlichte Windows-ZIP wurde danach **ohne Anmeldung erneut heruntergeladen**. Alle ZIP-CRCs, x64-Architektur, Qt einschließlich Network/TLS, MSVC-Laufzeit und Lizenzdateien geprüft. Größe: **14.183.209 Bytes**. SHA256:

```text
67c61762fdf661a181580bc376bd34bc9e982ac3c36e5e7c9fd0f1dca3ddca7a
```

[Prüfverfahren](TESTING.md) · [Layoutmaße und Grenzen](LAYOUT_05.md) · [Paketnachweis](bilder05/package-evidence.json) · [PDF-Nummern](bilder05/take-evidence.json) · [Hell-/Dunkelvergleich](bilder05/appearance-comparison.json)

## Sichtnachweise

Alle Aufnahmen enthalten ausschließlich synthetische Daten. Die Web-Live-Aufnahme stammt von der öffentlichen Website. Der gesonderte Web-Speicherortdialog stammt aus dem synthetischen Protokolltest, nicht aus einer echten privaten Google-Anmeldung.

| Bereich | Windows | Web |
| --- | --- | --- |
| Editor / Branding | [Editor](bilder05/Windows-Light-Editor.png), [echter Desktop im Dunkelmodus](bilder05/Windows-Dark-Bildschirm.png) | [Öffentliche Live-Seite](bilder05/Web-Live.png) |
| Rollen / Casting / Koordination | [Rollen](bilder05/Windows-Light-Rollen.png), [Casting](bilder05/Windows-Light-Casting-Uebersicht.png), [Koordination](bilder05/Windows-Light-Koordination.png) | [Rollen](bilder05/Rollen-Web.png), [UI 150](bilder05/Rollen-UI150-Web.png) |
| Titelblatt / PDF | [Editor](bilder05/Windows-Light-Titelblatt.png), [PDF](bilder05/Windows-Light-Titelblatt-Referenz.pdf) | [Editor](bilder05/Titelblatt-Web.png) |
| Berichte | [Korrigierte Spalten und Seitenumfänge](bilder05/Windows-Light-Berichte.png) | [Berichte](bilder05/Berichte-Web.png) |
| Speicherort | [Einrichtung](bilder05/Windows-Light-Google-Speicherort.png), [UI 200](bilder05/Windows-Light-Google-Speicherort-UI200.png) | [Synthetischer Dialog bei UI 200](bilder05/Speicherort-Web-Synthetisch-UI200.png) |
| Skalierung | [Editor UI 200](bilder05/Windows-Light-Editor-UI200.png), [DPR 200 Rollen](bilder05/Windows-DPI200-Rollen.png) | [UI 200](bilder05/Editor-UI200-Web.png), [KADAITCHA ohne Installation](bilder05/Kadaitcha-ohne-Installation-Web.png) |

Weitere Aufnahmen und maschinenlesbare Nachweise: [bilder05](bilder05/), vollständige Sammlung im Release.

## Persönliche Abnahme

Die Tests simulieren Google-Dienste. Eine reale private Google-Anmeldung und ein tatsächlicher Gerätewechsel mit dem privaten Konto wurden nicht ausgeführt und werden nicht als erfolgreich behauptet. Dafür ist die persönliche End-to-End-Abnahme vorgesehen. Private Originalskripte und originales Fade-In-PDF bleiben für den abschließenden metrischen Vergleich maßgeblich; keine privaten Inhalte sind Testbildern oder Artefakten beigefügt. Physische Drucker und ein vollständiger Windows-Monitor-DPI-Wechsel mit Ab-/Anmeldung bleiben separate Hardwareprüfungen.

[Web](https://larseickstaedt.de/Stromscript/) · [Windows-x64-Download](https://github.com/StromschlagProductions/Stromscript/releases/download/v0.5-DEV/STROMSCRIPT-v0.5-DEV-Windows-x64.zip)

Entwicklungsstopp zur persönlichen Abnahme. Frühere Releases bleiben erhalten.
