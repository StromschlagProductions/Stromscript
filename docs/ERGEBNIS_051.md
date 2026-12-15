# STROMSCRIPT 0.5.1 DEV

Dieser Auftrag umfasst ausschließlich die automatisch mitgelieferte Google-Picker-Konfiguration, den Wegfall manueller API-/Client-Eingaben sowie die Web-Icons und den Browser-Titel STROMSCRIPT. Keine anderen Funktionen oder Layoutänderungen.

Die gemeinsame Konfiguration wird beim Build aus `shared/drive-v1.json` und dem Actions-Secret `GOOGLE_PICKER_API_KEY` erzeugt. Web und Windows behalten ihre OAuth-IDs und `drive.file`. Windows verwendet die veröffentlichte Picker-Seite; ein Schlüssel steht nicht mehr in der Rückgabe-/Startadresse. Vorhandene Projekte, Drive-Zuordnungen, Warteschlangen, Speicherorte und Versionshistorien bleiben erhalten.

Der eingeschränkte Browser-Schlüssel ist im ausgelieferten Build technisch sichtbar. Er muss beim Betreiber auf die Picker API und die vorgesehene Website eingeschränkt sein. OAuth-Tokens und vertrauliche Anmeldedaten werden nicht in Repository oder Build-Protokolle geschrieben. [Technische Dokumentation](GOOGLE_DRIVE_05.md).

Favicon und Web-App-Icons verwenden die vorhandene Windows-Marke. Größen 16/32/48/180/192/512, Apple-Touch-Icon und Web-App-Manifest sind enthalten. Beide Browserseiten heißen STROMSCRIPT. Die private Google-Anmeldung und die tatsächliche Installation auf dem persönlichen iPad bleiben der persönlichen Abnahme vorbehalten.

## Veröffentlichung und Prüfung

Veröffentlicht als [0.5.1 DEV](https://github.com/StromschlagProductions/Stromscript/releases/tag/v0.5.1-DEV), Quellstand `0baedf7c978774196b7ea6777f4908ae817d9f3c`. Der anfänglich fehlende Actions-Schlüssel wurde vom Betreiber freigegeben. Die abschließenden regulären Builds haben ihn erfolgreich integriert; synthetische QA-Builds wurden nicht veröffentlicht.

- [Web-Lauf 49476357630](https://github.com/StromschlagProductions/Stromscript/actions/runs/49476357630): zwei Konfigurationsprüfungen, Produktionsbuild, 126 Browserfälle in Chromium/WebKit, Pages-Deployment und Prüfung der tatsächlichen öffentlichen URL erfolgreich. Der ausgelieferte Einstieg ist `/Stromscript/assets/main-BEfcXI7d.js`; HTTP 200, Titel STROMSCRIPT, keine JavaScript-Fehler. Favicon entspricht bytegenau dem bestehenden Windows-Icon; alle sechs PNG-Größen, Apple-Touch-Link, Manifest und veröffentlichte Picker-Seite wurden abgerufen und geprüft.
- [Windows-Lauf 49476501654](https://github.com/StromschlagProductions/Stromscript/actions/runs/49476501654): 42 Qt-Prüfungen einschließlich Initialisierung/Abschluss, konfigurierte native Ressource, entpackter portabler Start mit isoliertem Suchpfad, synthetische Dialogtests und Aufnahmen der tatsächlichen EXE erfolgreich. Windows Server 2022 wurde nacheinander auf System-Hell-/Dunkelmodus umgestellt. Weitere EXE-Starts mit Qt-Geräteskalierung 125/150/200 % erfolgreich; dies ersetzt keinen physischen Monitor-DPI-Wechsel mit Ab-/Anmeldung.
- Sichtkontrolle der neuen Anmelde-/Speicherortdialoge und Web-Aufnahmen bei UI 100/200 %. Keine Schlüssel- oder Client-ID-Felder. 41 Fensteraufnahmen zwischen Systemmodi pixelgleich; die zusätzliche Desktopaufnahme zeigt die abweichende Windows-Oberfläche. Fenster-, EXE- und Taskleistenlogo sichtbar; die Web-Icons sind aus derselben bestehenden Marke abgeleitet. Größenvergleich auf heller/dunkler Fläche visuell geprüft.
- Die bestehenden synthetischen Drive-Prüfungen für Ordneranlage/-wiederverwendung, Auswahl, Neustart, geräteübergreifende Metadaten, Projektzuordnungen, Versionen und Konflikterhaltung bleiben erfolgreich. Keine Datenformatmigration oder Verschiebung vorhandener Projekte.

Nach Sichtkontrolle wurde dasselbe geprüfte Windows-Paket veröffentlicht und anschließend über den öffentlichen Download-Link ohne übergebenes GitHub-Token erneut heruntergeladen. Alle ZIP-CRCs, x64-Architektur, Qt-/TLS-/MSVC-Laufzeiten und Lizenzdateien stimmen. Größe **14.180.833 Bytes**, SHA256:

```text
423263d0626b77b2c3b3f5efa55d1e37756dd68fc48af163169788ced321f120
```

[Öffentlicher Web-Nachweis](bilder051/evidence.json) · [Paketprüfung](bilder051/package-evidence.json) · [Hell-/Dunkelvergleich](bilder051/appearance-comparison.json)

## Sichtnachweise

Alle Inhalte sind synthetisch. Die Live-Aufnahme stammt von der öffentlichen Website; die Web-Speicherortdialoge verwenden simulierte Google-Dienste.

| Bereich | Nachweis |
| --- | --- |
| Öffentliche Web-Version | [Live-Aufnahme](bilder051/Web-Live.png) |
| Web-Speicherortdialog | [100 %](bilder051/Google-Speicherort-Web.png), [200 %](bilder051/Google-Speicherort-UI200-Web.png) |
| Windows ohne manuelle Konfiguration | [Anmeldung](bilder051/Windows-Light-Google-Anmeldung.png), [Speicherort](bilder051/Windows-Light-Google-Speicherort.png), [200 %](bilder051/Windows-Light-Google-Speicherort-UI200.png) |
| Originalmarke | [Kleine Web-Icons auf Hell/Dunkel](bilder051/Icon-Preview.png), [EXE-Icon](bilder051/Windows-EXE-Icon.png), [echter Windows-Desktop mit Taskleiste](bilder051/Windows-Dark-Bildschirm.png) |

Die echte private Google-Anmeldung, tatsächliche Google-Picker-Freigaben zwischen beiden OAuth-Clients und der praktische Gerätewechsel einschließlich persönlichem iPad bleiben ausdrücklich der persönlichen End-to-End-Abnahme vorbehalten. Simulierte Dienste und erfolgreiche Konfigurationsprüfungen beweisen diese privaten Abläufe nicht. Der veröffentlichte Browser-Schlüssel wird technisch sichtbar ausgeliefert; seine Google-Cloud-API-/Website-Einschränkungen sind Betreiberverantwortung.

[Web](https://larseickstaedt.de/Stromscript/) · [Windows-x64-Download](https://github.com/StromschlagProductions/Stromscript/releases/download/v0.5.1-DEV/STROMSCRIPT-v0.5.1-DEV-Windows-x64.zip)
