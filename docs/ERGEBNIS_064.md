# STROMSCRIPT 0.6.4 DEV · Bedienkorrektur

Web und Windows sind veröffentlicht. Programmquellstand: **`80c3bfb0f756349cc375d8fedbda327e6f180e44`**. [PR #5](https://github.com/StromschlagProductions/Stromscript/pull/5) wurde nach erfolgreicher Prüfung ohne Änderung des geprüften Commits nach main übernommen. Grundlage bleibt die veröffentlichte Schreibflusskorrektur0.6.3.

[Web öffnen](https://larseickstaedt.de/Stromscript/) · [Windows x64 ZIP](https://github.com/StromschlagProductions/Stromscript/releases/download/v0.6.4-DEV/STROMSCRIPT-v0.6.4-DEV-Windows-x64.zip) · [Release mit synthetischen Nachweisen und Aufzeichnungen](https://github.com/StromschlagProductions/Stromscript/releases/tag/v0.6.4-DEV).

## Konkrete Änderungen

- Ein einziges nicht editierbares Skriptzoom-Dropdown mit **50/75/100/125/150/200%**, Standard150%. Keine zusätzlichen Prozentfelder, Schritt-Pfeile oder Plus-/Minus-Schaltflächen. Dauerhaft pro Gerät, auch beim Dokumentwechsel; Oberflächenskalierung und Titelblattzoom bleiben unabhängig. Alte passende Werte bleiben erhalten, Zwischenwerte gehen zur nächsten Stufe, Gleichstand zur größeren (110→100,137→125,175→200). Native Zoomkürzel und Strg+Mausrad folgen den angebotenen Stufen.
- Weniger vertikaler Abstand in Menü, Werkzeugleiste und Dokumentreitern bei unveränderten Schriftgrößen. Rechtsbündiges Branding und Zugriff auf überlaufende Werkzeuge bleiben erhalten. Qt berücksichtigte einen ausgeblendeten zweizeiligen Speicherstatus weiterhin bei der Menüleistenhöhe. Die kompakte Ersatzanzeige bleibt jetzt einzeilig, vollständige Details im Tooltip; Fehleranzeige und Sichtbarkeitsregeln bleiben erhalten. Die tatsächliche Menü-/Schrifthöhe wird bei UI100/150/200 geprüft.
- Web-Untermenüs folgen dem aktuellen Maus-/Tastaturpfad. Wechsel zu anderen Einträgen, Außenklick, Befehle und Abbruch der Dateiauswahl schließen nicht mehr benötigte Menüs. Escape schließt zunächst das Untermenü mit Fokus auf dessen Überschrift, danach das Hauptmenü. Pfeile, Home/End, Top-Layer-Darstellung und Bildschirmrandbegrenzung bleiben erhalten.
- Gemeinsame Szenenzeiten einschließlich MITTAG, NACHMITTAG, KURZ DARAUF, GLEICHZEITIG und KONTINUIERLICH. Übernahme eines Zeitvorschlags erzeugt genau ` - `. Vorhandene Titel werden nicht automatisch umgeschrieben. Freie Angaben wie NÄCHSTER MORGEN bleiben möglich. Die Vorschlagsbreite folgt dem längsten Eintrag und weicht am Bildschirmrand aus.

Seitenskalierung, Pagination, Textfluss, PDF-Generator, Drive-Protokoll, Dateizuordnung und Namenskollisionen wurden nicht umgebaut. Keine neue Speichermigration. Fountain-PR#2 und GEORGE/STEVEN bleiben außerhalb dieses Pakets.

## Frische Abschlussprüfungen

| Prüfung desselben Programmstands | Ergebnis |
| --- | --- |
| [PR-Prüfung49597794744](https://github.com/StromschlagProductions/Stromscript/actions/runs/49597794744) |202 Browserfälle in Chromium/WebKit,51 Qt-,12 Node-Prüfungen sowie8 Web-/6 native Latenzfälle bestanden |
| [Erneute Prüfung nach Übernahme auf main49599914508](https://github.com/StromschlagProductions/Stromscript/actions/runs/49599914508) |Alle gemeinsamen Prüfungen erneut erfolgreich, tatsächlicher main-Commit80c3bfb |
| [Web-Auslieferung49599911319](https://github.com/StromschlagProductions/Stromscript/actions/runs/49599911319) |202 Browserfälle,12 Node-Prüfungen, vollständiges54-Fälle-Latenzraster, Deployment und öffentliche Prüfung erfolgreich |
| [Windows-Auslieferung49599909259](https://github.com/StromschlagProductions/Stromscript/actions/runs/49599909259) |51 Qt-Prüfungen,6 aktuelle Latenzfälle, portabler EXE-Start, echte Hell-/Dunkel- und DPI-Aufnahmen erfolgreich |

Die zwei in der normalen Browsersuite übersprungenen Latenz-Einstiegstests werden ausdrücklich gesondert ausgeführt. PR-Teilmenge und vollständiges Release-Raster bleiben verschieden; gemeinsame Grenzwertquelle ist unverändert `ci/performance/budgets.json`. Keine Grenze wurde gelockert. Die endgültigen Rohmessungen nennen explizit80c3bfb als Quelle,54 beziehungsweise6 erwartete Fälle und vollständigen Abschluss.

`controls064.spec.ts`, `controls064-long.spec.ts` und Qt `controls064` prüfen alle Zoomstufen, Altwertabbildung, Gerätepräferenz/Dokumentwechsel/Neustart und unabhängige UI-Skalierung. Ein synthetisches Skript mit mehr als200Seiten **in beiden Profilen** wurde bei125/150/200 auf sämtliche Seitenrechtecke, Zwischenräume, echte Mauspositionierung in der Dokumentmitte, echte Tastatureingaben, sichtbaren Cursor und exaktes Undo/Redo geprüft. Text, UUIDs und PDF-Platzierungen bleiben bei Zoomänderungen erhalten. Die bisherigen Speicher-, Wiederöffnungs-, Offline-, Konflikt-, Identitäts- und Schreibflussfälle bleiben enthalten.

Die erste Aufbereitung des vergrößerten Testdokuments dauerte in WebKit länger als5s. Der Test wartet hierfür bis60s; Eingabe-/Cursorprüfungen und Latenzbudgets wurden nicht erweitert. Ein weiterer CI-Einrichtungslauf kam wegen eines extrem langsamen Azure-Ubuntu-Paketspiegels nicht bis zum Testbeginn. Die vollständigen Browserläufe verwenden jetzt den offiziellen Ubuntu-Spiegel mit unveränderter Paketprüfung. Fehlgeschlagene oder abgebrochene Zwischenläufe gelten nicht als Freigabenachweis.

## Messungen und tatsächliche Darstellung

Web-Release: **P9534ms über432 Zeichen**, alle54 Fälle innerhalb sämtlicher Grenzen. Windows/Qt: **P9534ms über48 Zeichen**, alle6 Fälle bestanden. [Web-Rohdaten](performance064/web-release.json) · [Web-Auswertung](performance064/web-budget.md) · [Windows-Rohdaten](performance064/windows-native.json) · [Windows-Auswertung](performance064/windows-budget.md).

Zusätzlicher lokaler Abschlusslauf unter Linux/Chromium156 bei1600×1000,224Seiten, je4Fälle (Drive getrennt/gehaltener Upload × Mitte/Ende): P9563ms bei125% ohne Aufzeichnung,63ms bei150% und47ms bei200% mit CDP-Aufzeichnung und atomarer Sicherung während des Wortes. Alle zwölf Fälle einschließlich exaktem Text, Cursor und Undo bestanden. Zwei Filme je aufgezeichneter Zoomstufe wurden kontrolliert. Der zusätzliche native Linux-Lauf bestand alle6 Fälle; er ist kein Windows-Nachweis. [Lokale Messungen125](performance064/local-zoom125-measurements.json) · [150](performance064/local-zoom150-measurements.json) · [200](performance064/local-zoom200-measurements.json) · [Native Linux-Auswertung](performance064/native-budget.md).

Vergleich der tatsächlichen Windows-Fenster bei1600×1000: Der Beginn der weißen Schreibfläche liegt bei UI100/150/200 um **21/43/54Pixel** höher als in0.6.3, ohne kleinere Schrift. Im Web ergeben identische Referenzaufnahmen jeweils6Pixel mehr Schreibhöhe. [Windows vorher](bilder064/Vorher-Windows-Editor.png) · [Windows nachher](bilder064/Windows-Light-Editor.png) · [Windows UI200/Dunkelmodus](bilder064/Windows-Dark-Editor-UI200.png) · [Web vorher](bilder064/Vorher-Web-UI100.png) · [Web nachher](bilder064/Nachher-Web-UI100.png).

Die paketierte tatsächliche EXE wurde bei Windows-Hell-/Dunkelmodus und Qt-Geräteskalierung125/150/200 gestartet. **83 vergleichbare Anwendungsbilder sind zwischen den Systemmodi pixelgleich**; die Desktopaufnahme zeigt die erwarteten Systemunterschiede. Kopfzeile, Menü, Navigator, Titelblatt, Rollen, Casting, Koordination und Berichte wurden visuell kontrolliert. [Bildpaarvergleich](performance064/windows-appearance.json).

Die öffentliche Web-Adresse antwortete mit HTTP200, TitelSTROMSCRIPT und Werkzeugleistenhöhe42px. Tatsächlich ausgelieferte Anwendung, Dropdown-Bedienung, Seitenübergänge mehrerer Seiten bei mehreren Zoomstufen, Menüs, Dialoge und Schreibstellen bei25/50/75% eines224-Seiten-Dokuments wurden kontrolliert. [Öffentliche Prüfung](performance064/public-web.json). Der lokale Produktionsbuild bestand zwei Offline-Neustarts samt Schreiben, gleicher Projekt-UUID, Zoom125 und unverändert erhaltenen1048577Bytes Zusatzdaten, ohne JavaScript-Fehler. [Offline-Nachweis](performance064/production-offline.json).

## Windows-Archiv und Anleitung

Das veröffentlichte ZIP umfasst **14267295Bytes**, SHA256:

`b4659a695bb2443ba5196ee50f95c45e9197a781095903836c3dfc35ef1aa11b`

CRC, eindeutige sichere Archivpfade, x64-EXE, erforderliche Laufzeitbibliotheken und Lizenztexte geprüft. Die nachgezogene START.txt beschreibt0.6.4 und die sechs neuen Zoomstufen. Alle **36 übrigen Archiveinträge**, insbesondere EXE, DLLs und Lizenzen, sind bytegleich mit dem tatsächlich geprüften CI-Paket. Dieser einzelne Dokumentationsschritt ist separat protokolliert. Das öffentliche ZIP wurde anschließend anonym erneut geladen und bytegleich bestätigt. [Paketprüfung](performance064/package-evidence.json) · [Dokumentationsabgleich](performance064/packaging-documentation.json) · [Anonymer Download](performance064/anonymous-download.json).

## Verbleibende Grenzen

Keine private Google-Anmeldung oder Original-CALVARIA-Abnahme im CI; nur synthetische Dokumente und Konten. Quantitative Browser-Latenzprüfung in Chromium, WebKit funktional. Große Dokumente können beim erstmaligen Öffnen/Profilwechsel weiterhin mehrere Sekunden für die abgeleitete Seitenaufbereitung benötigen. Windows-Runner und Qt-Geräteskalierung ersetzen keine Prüfung aller Grafikkarten, physischen Monitor-DPI oder eines echten iPad. Persönliche Schreib- und Google-Abnahme bleiben ausstehend. Die Regressiongrenzen sind keine pauschale Zusicherung subjektiver Verzögerungsfreiheit auf jedem Gerät.

Bis zur persönlichen Abnahme werden keine weiteren Funktionen integriert. Frühere öffentliche Releases bleiben erhalten.
