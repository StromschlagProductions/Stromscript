# STROMSCRIPT – Web-Entwicklung und Windows-Archiv

## Verbindliche Entscheidung vom 20.12.2026

Der Anwender hat die Web-App nach Teil B (Rollen-Solo/-Mute) praktisch erprobt und ausdrücklich beauftragt, die native Windows-App abzuschließen, einzufrieren und keine weiteren Windows-Builds oder Windows-Releases zu erzeugen. Ausschließlich die Web-App wird weiterentwickelt. Die über Chrome installierte App gehört dazu.

Diese Entscheidung ersetzt ältere gegenteilige Plattform-, Prüf- und Lieferanforderungen, auch in alten Aufträgen, Berichten und Branches. Sie ist keine Freigabe für weitere Features. Bereits laufende externe Sitzungen lesen den aktuellen Repository-Stand neu ein; andere Chats werden durch einen Commit nicht automatisch benachrichtigt.

## Erhaltener Archivstand

- Release: [v0.6.4-DEV-common-display-b5377f31](https://github.com/StromschlagProductions/Stromscript/releases/tag/v0.6.4-DEV-common-display-b5377f31).
- Unveränderter Programmcommit: `b5377f31beeb38cada3d0b2e85f36f325e242d92`.
- ZIP: `STROMSCRIPT-DEV-Windows-x64-b5377f31.zip`, 8.506.342 Bytes.
- ZIP-SHA256 laut qualifiziertem Abschlussbericht: `250fb9a79cdd2f9ad32f33cd85e31b92397541a0350e2234d749266b67cc959a`.
- EXE-SHA256 laut demselben Bericht: `fa8d03c1679a941cc686f6c129c8fc0b5412cfcfcdbebc88cbf74698a4f96944`.
- [Abschlussbericht Teil B](RESULT_20261220_ROLLEN_SOLO.md). Tag und vorhandene Release-Assets sind erhalten; keine neue ZIP, keine Änderung bestehender Releases, kein erneuter Windows-Test im Umstellungsauftrag.

`src/`, Qt-Dateien, `desktop-tauri/`, historische native Tests und Hilfsskripte bleiben erhalten, werden aber nicht weitergepflegt oder in aktiven Workflows gebaut. `web/`, benötigte gemeinsame Module, Schriften, synthetische Fixtures, Dateiformat und Dokumentinhalte bleiben unverändert.

## Ausgangsbranch für neue Aufgaben

Aktueller Produktbranch ist **`feature/web-workplace-publication`**, vor dieser Umstellung Head `ab98518fffa75952889b741171b9b77ed1367059`, veröffentlichtes Programm `b5377f31`. Er enthält Rollen-Solo/-Mute, Rollen-PDFs, das hellere Textmarker-Gelb und B28. Vor jedem neuen Auftrag seinen aktuellen Remote-Head lesen und eine eigene Arbeitskopie/Branch davon anlegen.

`main` enthält einen älteren, auseinanderlaufenden Programmstand (`f4d6796d` bei der Umstellung). Die Plattformentscheidung wird auch dort am Einstieg hinterlegt; daraus folgt keine Zusammenführung der Produktquellen. Kein Force-Push, kein Rücksetzen und keine pauschale Bereinigung offener PRs. Historische Arbeitsbranches nicht unabhängig veröffentlichen. Das gilt auch dann, wenn dort noch alte Windows-Workflows sichtbar sind.

## Aktive Abläufe

- `.github/workflows/web-pages.yml`: bestehender Web-Build, Browserprüfungen, Offline-/Rollbackprüfung, Schreibmessungen, Browser-Zoommatrix, Pages und öffentliche Prüfung. Windows-Paket, Windows-Zoommatrix, native Bildnachweise, Windows-Release und alte Sonderfortsetzungen entfallen. Web-Deploy wartet nur auf Web-Nachweise. Hosting, Ursprung und Speicherdaten ändern sich nicht.
- `.github/workflows/pr-checks.yml`: bestehende Web-Prüfung und Web-Schreiblatenz. Kein Qt-/Windows-Job.
- `.github/workflows/web-only-policy.yml`: kurzer statischer Schutz gegen erneute native Builds und unzulässige Job-Abhängigkeiten.
- Alte einmalige Vorqualifikationen und Windows-Lieferabläufe bleiben unverändert außerhalb des Actions-Verzeichnisses unter `ci/archive/windows-20261220/workflows/` erhalten und sind in diesem Stand inaktiv.

Browserprüfungen in Chromium und WebKit bleiben bestehen. Während der Umsetzung gezielt prüfen, vor Veröffentlichung vollständig. Die Windows-Stilllegung ist kein Anlass, Browserprüfungen oder Leistungsgrenzen zu lockern. Größere Optimierungen der verbleibenden Browser-Prüfkette sind ein eigener Auftrag.

## Unveränderte fachliche Grenzen

Die abgestimmte Spielzeitberechnung (`hoerspieltempo/1` und bestehende Vergleichsmodelle), Skriptschrift, PDF-Geometrie, Import/Export und Speicher-/Updatewege bleiben erhalten. Ollama-Versuchsreihe/PR #40 bleibt pausiert. Solo/Mute und dunkle Titelleiste sind vom Anwender positiv erprobt; Druckabnahme des Gelbtons bleibt offen. Die bestehende unzuverlässige Story-Forge-Drag-Prüfung in WebKit wird durch diese Umstellung nicht als behoben ausgegeben.

## Prüfnachweis dieser Umstellung

Die aktiven YAML-Dateien wurden lokal geparst und der Job-/Abhängigkeitsgraph einschließlich Workflow-Eingaben geprüft. Der Plattformschutz besteht zusätzlich vier gezielte Gegenproben (nativer Runner wird abgewiesen, fehlende Job-Abhängigkeit wird erkannt, archivierte Workflows bleiben inaktiv, falscher Veröffentlichungsbranch wird abgewiesen). Die archivierten Workflow-Blobs sind bytegleich mit den Ausgangsdateien. Ein Baumvergleich bestätigt: kein Anwendungscode, keine Fachmodule, keine Fonts und keine Produktprüfungen verändert. Der Katalog wurde ergänzt, nicht gekürzt.

Die Archivierung und CI-Konfiguration benötigen kein neues Produktrelease. Die Umstellungscommits verwenden `[skip ci]`, damit die bereits veröffentlichte und erprobte Anwendung nicht für reine Dokumentations-/CI-Änderungen erneut vollständig gebaut und bereitgestellt wird. Die bestehenden Browserprüfungen wurden in dieser Umstellung nicht erneut ausgeführt; die geänderte Veröffentlichungskette ist statisch geprüft und wird beim nächsten konkret beauftragten Web-Release erstmals vollständig ausgeführt. Es wird keine gemessene Zeitersparnis behauptet.
