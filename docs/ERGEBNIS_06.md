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

Ungesicherte Reiter bieten Speichern, Verwerfen oder Abbrechen. Fehlgeschlagene oder abgebrochene Speicherung schließt den Reiter nicht. Während der Rückfrage pausieren neue automatische Speichervorgänge für das betreffende Dokument. Bereits übertragene Fassungen werden nicht zurückgerufen oder gelöscht. Vor bewusstem Verwerfen bleibt eine unabhängige lokale Sicherung erhalten. Ein verworfener Cloud-Reiter wird bei erneutem Öffnen vom bestätigten Cloud-Stand geladen und nicht stillschweigend erneut hochgeladen.

Browser-Neuladen/-Schließen verwendet die verfügbare native Browserwarnung für unbestätigte Änderungen. Browser bestimmen Text, Anzeige und Zulässigkeit dieser Warnung und erlauben dabei keinen zuverlässig abwartbaren Upload. Die Warnung ist keine Garantie gegen Prozessabbruch, gelöschte Browserdaten oder ausgeschaltete Geräte. Eine unabhängige Downloadkopie bleibt sinnvoll.

## Menüs und Seiten

Web-Untermenüs werden außerhalb der beschneidenden Elternfläche in der Browser-Top-Layer dargestellt. Sie öffnen bei Bedarf links, oben oder unterhalb des Auslösers und scrollen bei Platzmangel vertikal. Tastatur, Escape, Außenklick und Hoverwechsel bleiben erhalten.

Kurze Spielanweisungen bleiben samt Klammern zusammen. Umbrüche am Absatzanfang liegen vor dem Absatz, sodass die öffnende Klammer nicht davor stehen bleibt. Rollen/Take-Nummern, folgende kurze Spielanweisungen und zwei vorhandene Dialogzeilen werden zusammengehalten. Szenenköpfe/Besetzung bleiben beim Szenenanfang; lange Texte dürfen mit begrenzten Ausweichregeln über Seiten laufen. Dialoganfang/-ende werden gegen einzelne verwaiste Zeilen geschützt. Eine Fortsetzung erzeugt keinen neuen Take.

`project.layout.sceneStartNewPage` und das Szenenfeld `pageBreakBefore` sind gemeinsame optionale boolesche Projektangaben. Anfangswert ist aus, auch in KADAITCHA Compact. Ansicht, PDF und nativer Druck werten sie aus; Skriptzoom und UI-Skalierung verändern diese Regeln nicht. [Dateivertrag](FILE_FORMAT.md).

## Prüfung und Auslieferung

Die lokalen Abschlussprüfungen bestehen aus 45 bestandenen Qt-Prüfungen, 76 bestandenen Chromium-Prüfungen, zwei bestandenen Konfigurationsprüfungen und dem erfolgreichen Produktionsbuild. Die Produktionsoberfläche wurde zusätzlich über den Vorschau-Server mit dem vollständigen Live-Prüfskript kontrolliert, einschließlich Speichern, Öffnen und Seitenumbrüchen. Native Fensteraufnahmen wurden gesondert kontrolliert.

Die abschließenden CI-, Windows-Paket- und öffentlichen Bildnachweise werden nach der Veröffentlichungsprüfung ergänzt. Sämtliche Dokumente sind synthetisch; Google-Dienste werden in Funktionstests simuliert. Das ist keine echte Google-Kontoabnahme.

Die persönliche Google-Anmeldung, die tatsächliche Freigabe zwischen Web-/Desktop-OAuth-Clients und die praktische iPad-Abnahme bleiben beim Anwender. Physische Drucker und ein Monitor-DPI-Wechsel mit Ab-/Anmeldung bleiben gesonderte Hardwareprüfungen.
