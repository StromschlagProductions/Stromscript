# STROMSCRIPT 0.6 DEV

Dieser Auftrag überarbeitet Speichern/Öffnen, die Drive-Ablage und Statusanzeige, den Schutz beim Schließen, Web-Menüs und Seitenumbrüche. Web und Windows behalten ihre gemeinsame Projektdatei, die vorhandenen OAuth-Clients, den eingeschränkten `drive.file`-Scope und die beim Build integrierte Picker-Konfiguration. Keine KI-, Whisper- oder sonstigen Zusatzmodule.

## Speicherablauf

Importe übernehmen den ursprünglichen Dateinamen. Strg+S bietet beim ersten Speichern Name und Speicherziel an, zunächst Google Drive. Bestätigte Ziele werden wiederverwendet. Eine vorherige Übernahme im Drive-Verwaltungsdialog ist nicht mehr notwendig. Danach speichern Strg+S und automatische Speicherung am zugeordneten Ziel. Öffnen bietet Drive und lokale Dateien; letzte Projekte zeigen Name und Speicherort. Downloadkopien und Export ändern keine Cloud-Zuordnung.

Windows speichert lokale Projekte als atomar geschriebene Dateien. Im Web heißt das lokale Ziel ausdrücklich „Lokal in diesem Browser“ (IndexedDB). Eine normale Website kann insbesondere auf dem iPad keine beliebige lokale Datei im Hintergrund überschreiben. „Kopie herunterladen“ erzeugt deshalb eine unabhängige Datei. Lokale Wiederherstellung bleibt für beide Ziele aktiv.

## Drive-Dateien und Umstellung

Im Arbeitsordner `Projekte` liegt pro Projekt eine lesbar benannte aktuelle Datei, z. B. `CALVARIA.stromscript`. Sie enthält das reguläre native JSON-Projekt und kann unabhängig heruntergeladen und geöffnet werden. Projektidentitäten stehen im Inhalt und in Drive-Metadaten, nicht im Dateinamen.

Unveränderliche Versionen bleiben als Konfliktschutz erhalten. Sie liegen gesammelt unter `Frühere Fassungen` innerhalb des gewählten STROMSCRIPT-Speicherbereichs; im Arbeitsordner gibt es keine vorgeschriebenen Projekt-/UUID-Unterordner mehr. Historische technische Revisionsdateien werden über „Gesicherte Versionen“ als reguläre Projektkopie geöffnet. Alte app-eigene Projektordner werden beim ersten Öffnen/Speichern des betreffenden Projekts vollständig dorthin verschoben, nicht gelöscht. Auch unbekannte enthaltene Dateien bleiben dabei erhalten. Frühere Revisionsdateien erhalten lesbare Namen mit Zeitangabe.

Die Umstellung verwendet dauerhaft gesicherte Anlage-IDs, Abfragen vorhandener app-eigener Objekte und Rückleseprüfungen. Nach einer verlorenen Antwort wird derselbe Vorgang fortgesetzt. Namenskollisionen, mehrere aktuelle Dateien oder außerhalb von STROMSCRIPT geänderte aktuelle Dateien stoppen eine automatische Überschreibung. Bestehende fremde Dateien werden nicht verändert. Aktuelle Dateien werden bei Änderungen mit einer bestätigten HTTP-ETag und `If-Match` geschützt. Ein paralleler Revisionszweig bleibt als Konflikt erhalten. Neue Speicherortvorgaben verschieben keine bereits zugeordneten Projekte.

## Status und Schließen

Der kompakte Bereich unter den Szenen trennt Kontoverbindung und Dokumentzustand. Ein gespeicherter Kontoname stellt keine aktive Anmeldung dar. Neue Eingaben entfernen die Bestätigung des zuvor hochgeladenen Stands. „Auf Drive gespeichert“ mit Uhrzeit erscheint erst nach bestätigter Übertragung und Rücklesen der aktuellen Datei. Lokale Sicherung, ausstehender Upload, Fehler und Konflikte bleiben unterscheidbar; Fehler sind auch bei geschlossenem Navigator sichtbar.

Ungesicherte Reiter bieten Speichern, Verwerfen oder Abbrechen. Fehlgeschlagene oder abgebrochene Speicherung schließt den Reiter nicht. Während der Rückfrage pausieren neue automatische Speichervorgänge für das betreffende Dokument. Bereits übertragene Fassungen werden nicht zurückgerufen oder gelöscht. Vor bewusstem Verwerfen nicht bestätigter Cloud-Änderungen bleibt eine unabhängige lokale Sicherung erhalten. Ein verworfener Cloud-Reiter wird bei erneutem Öffnen vom bestätigten Cloud-Stand geladen und nicht stillschweigend erneut hochgeladen.

Browser-Neuladen/-Schließen verwendet die verfügbare native Browserwarnung für unbestätigte Änderungen. Browser bestimmen Text, Anzeige und Zulässigkeit dieser Warnung und erlauben dabei keinen zuverlässig abwartbaren Upload. Die Warnung ist keine Garantie gegen Prozessabbruch, gelöschte Browserdaten oder ausgeschaltete Geräte. Eine unabhängige Downloadkopie bleibt sinnvoll.

## Menüs und Seiten

Web-Untermenüs werden außerhalb der beschneidenden Elternfläche in der Browser-Top-Layer dargestellt. Sie öffnen bei Bedarf links, oben oder unterhalb des Auslösers und scrollen bei Platzmangel vertikal. Tastatur, Escape, Außenklick und Hoverwechsel bleiben erhalten.

Kurze Spielanweisungen bleiben samt Klammern zusammen. Umbrüche am Absatzanfang liegen vor dem Absatz, sodass die öffnende Klammer nicht davor stehen bleibt. Rollen/Take-Nummern, folgende kurze Spielanweisungen und zwei vorhandene Dialogzeilen werden zusammengehalten. Szenenköpfe/Besetzung bleiben beim Szenenanfang; lange Texte dürfen mit begrenzten Ausweichregeln über Seiten laufen. Dialoganfang/-ende werden gegen einzelne verwaiste Zeilen geschützt. Eine Fortsetzung erzeugt keinen neuen Take.

`project.layout.sceneStartNewPage` und das Szenenfeld `pageBreakBefore` sind gemeinsame optionale boolesche Projektangaben. Anfangswert ist aus, auch in KADAITCHA Compact. Ansicht, PDF und nativer Druck werten sie aus; Skriptzoom und UI-Skalierung verändern diese Regeln nicht. Die Web-Pagination misst dafür die Seite unabhängig vom Ansichtszoom bei 100 %; der Ansichtszoom skaliert anschließend nur die Darstellung, nicht den Textfluss. Die gewählte Scrollposition bleibt erhalten. [Dateivertrag](FILE_FORMAT.md).

## Prüfung und Auslieferung

Die lokalen Abschlussprüfungen bestehen aus 45 bestandenen Qt-Prüfungen, 76 bestandenen Chromium-Prüfungen, zwei bestandenen Konfigurationsprüfungen und dem erfolgreichen Produktionsbuild. Die Produktionsoberfläche wurde zusätzlich über den Vorschau-Server mit dem vollständigen Live-Prüfskript kontrolliert, einschließlich Speichern, Öffnen und Seitenumbrüchen. Native Fensteraufnahmen wurden gesondert kontrolliert.

Veröffentlicht als [0.6 DEV](https://github.com/StromschlagProductions/Stromscript/releases/tag/v0.6-DEV), Quellstand `bb1eaaaab676a8ad48c683c08f12856fed6aca9c`. Beide regulären Builds verwenden die vorhandene Actions-Secret-Konfiguration; synthetische Konfigurationsbuilds wurden nicht veröffentlicht.

- [Web-Lauf 49502850108](https://github.com/StromschlagProductions/Stromscript/actions/runs/49502850108): **152 Browserfälle** in Chromium und WebKit, zwei Konfigurationsprüfungen, Produktionsbuild, Pages-Deployment und Prüfung der tatsächlichen öffentlichen URL erfolgreich. HTTP 200, Titel STROMSCRIPT, Einstieg `/Stromscript/assets/main-C29iy8Mk.js`, keine JavaScript-Fehler. Importname, Drive-Vorauswahl beim ersten Speichern, Öffnen und Seitenumbrucheinstellungen wurden auf der öffentlichen Seite geprüft und aufgenommen. Bestehende Brandingschrift, Icons, Verwaltungsfenster und kompakte Werkzeugleiste bleiben geprüft.
- [Windows-Lauf 49502849248](https://github.com/StromschlagProductions/Stromscript/actions/runs/49502849248): **45 Qt-Prüfungen** einschließlich Initialisierung/Abschluss, entpackter portabler Start mit isoliertem Suchpfad, synthetische Dialogprüfung und tatsächliche EXE-Aufnahmen erfolgreich. Das leere Startdokument wird nicht mehr durch seine anfängliche Formatierung fälschlich als geändert markiert.
- Windows Server 2022 wurde nacheinander auf System-Hell-/Dunkelmodus umgestellt. Weitere tatsächliche EXE-Starts mit Qt-Geräteskalierung **125/150/200 %** erfolgreich. **44 Fensterpaare pixelgleich**; die zusätzliche Desktopaufnahme unterscheidet sich entsprechend der Windows-Oberfläche. Kontrolliert wurden Editor, neue Speichern-/Öffnen-/Seitenumbruchdialoge, Rollen/Casting/Koordination, Titelblatt, Berichte, Schauplätze, Einstellungen, Menüs, Kontextmenü und Autovervollständigung. Der kompakte Statusbereich bleibt lesbar; die 200-%-DPI-Aufnahme des neuen Speicherdialogs zeigt vollständig sichtbare Bedienelemente.
- Die neuen synthetischen Speicherprüfungen kontrollieren Import → Strg+S → Drive → Schließen → Öffnen auf einem neuen Gerät, Offline-Neustart, Eingaben während eines gehaltenen Uploads, Fehler/erneuten Versuch, Verwerfen, Tabwechsel beim Zuordnen, Umbenennen, fremde Namenskollisionen und fortsetzbare Altbestandsmigration. Historien und unbekannte Projektfelder bleiben erhalten. Mehrseitige Prüfungen kontrollieren beide Profile, erste Take-Nummern jeder Seite, Rollen-/Spielanweisungsgruppen, lange Dialoge und übergroße Blöcke in Ansicht und PDF. Der WebKit-Test wartet bei einem sehr langen importierten Absatz auf den tatsächlich abgeschlossenen Import und die lokale Speicherung.

Sämtliche Dokumente sind synthetisch; Google-Dienste werden in Funktionstests simuliert. Das ist keine echte Google-Kontoabnahme.

Nach Sichtkontrolle wurde dasselbe geprüfte Windows-Paket veröffentlicht und ohne übergebenes GitHub-Token erneut vom öffentlichen Download-Link geladen. Der Inhalt ist bytegleich mit dem geprüften Paket. ZIP-CRCs, x64-Architektur, Qt-/TLS-/MSVC-Laufzeiten und Lizenzdateien stimmen. Größe **14.229.243 Bytes**, SHA256:

```text
3802a25126c79fd51a8c36b29103fdb532f512388f4c9547c80a89e955a6f243
```

[CI-Nachweis](bilder06/ci-evidence.json) · [Öffentlicher Web-Nachweis](bilder06/evidence.json) · [Paketprüfung](bilder06/package-evidence.json) · [Öffentlicher Download](bilder06/public-download-evidence.json) · [Hell-/Dunkelvergleich](bilder06/appearance-comparison.json)

## Sichtnachweise

| Bereich | Aufnahmen |
| --- | --- |
| Tatsächliche öffentliche Web-Version | [Editor](bilder06/Web-Live.png), [Speichern](bilder06/Speichern-Web.png), [Öffnen](bilder06/Oeffnen-Web.png), [Seitenumbrüche](bilder06/Seitenumbrueche-Web.png) |
| Windows-Editor | [System hell](bilder06/Windows-Light-Editor.png), [System dunkel](bilder06/Windows-Dark-Editor.png), [Desktop mit Taskleiste](bilder06/Windows-Dark-Bildschirm.png) |
| Neue Windows-Dialoge | [Speichern](bilder06/Windows-Light-Speichern-unter.png), [Öffnen](bilder06/Windows-Light-Oeffnen.png), [Seitenumbrüche](bilder06/Windows-Light-Seitenumbrueche.png), [Speichern bei DPI 200 %](bilder06/Windows-DPI200-Speichern-unter.png) |
| Lesbarkeit | [Rollenverwaltung Windows](bilder06/Windows-Light-Rollen.png), [Import-Untermenü bei 420 px und UI 200 % – lokaler Browsertest](bilder06/Import-Menue-UI200-Web.png) |

Die vollständige Serie aus synthetischen Aufnahmen und Referenz-PDFs liegt bei den [Release-Dateien](https://github.com/StromschlagProductions/Stromscript/releases/tag/v0.6-DEV).

Die persönliche Google-Anmeldung, die tatsächliche Freigabe zwischen Web-/Desktop-OAuth-Clients und die praktische iPad-Abnahme bleiben beim Anwender. Physische Drucker und ein Monitor-DPI-Wechsel mit Ab-/Anmeldung bleiben gesonderte Hardwareprüfungen.


[Web öffnen](https://larseickstaedt.de/Stromscript/) · [Windows-x64-Download](https://github.com/StromschlagProductions/Stromscript/releases/download/v0.6-DEV/STROMSCRIPT-v0.6-DEV-Windows-x64.zip)
