# PR #41 – Integration in den gemeinsamen aktuellen Web-/Windows-Stand

## Abgegrenzte Übernahme

Ausgangspunkt: `29969eaa84658a6a74280fde6611b649c779d34a`, Dokumentationsabschluss des gemeinsam veröffentlichten Programmstands `94ec5eb042408a1f56bf53f76f75eeae01581ca3`. PR #41 vollständig bis `e84e114e14d25d7d461cd009dc5e07550399ba07` übernommen. Kein älterer Gesamtstand, keine erneute Übernahme alter Logo-/Navigationscommits. [Bs Bericht](RESULT_STORY_ROOM_PHASE_TABLE.md) und dessen Browserlauf 50338079138 bleiben eigenständige Nachweise.

Die Produktänderungen betreffen ausschließlich `narrative-timeline/phase-labels.ts`, `view.ts`, `narrative.css` und `timeline/timeline.css`. Es gibt nur noch eine proportionale beschriftete Phasenleiste auf derselben horizontalen Zeitfläche wie Minutenachse und Szenenbalken. Mindestbreite nach vollständigen Wörtern, einheitliche 14 px und gemeinsame Höhe; bei Platzmangel gemeinsames horizontales Scrollen. Kein eigenes vertikales Scrollfenster und kein Zeilenlimit der Szenentabelle. Szenen-IDs, Auswahl, Doppelklick und Sprung bleiben erhalten.

Skriptpapier-/Schärfe-CSS, Zoomanker, aktuelle Navigation, weißes Logo und Original-Markenschrift, Speichern/Drive, Projektformat, Erzählmodelle, Spielzeitberechnung, Original-Courier-Prime-Dateien, PDF-Regeln und ursprüngliche Leistungsbudgets bleiben bytegleich zum Ausgangsstand. Die separate lokale GEORGE-/STEVEN-Entwicklung gehört nicht zu diesem Delta; vorhandene Offlineporträts bleiben erhalten.

## Gemeinsame Prüfung

Produktions-/Offlinebuild lokal bestanden. Elf gezielte Chromium-Fälle (Phasenbeschriftung, Story-Room-Analyse und plattformübergreifende Projekt-/Editorerhaltung) bestanden. Die gezielten Browserprüfungen und anschließenden tatsächlichen gemeinsamen Paketprüfungen werden getrennt protokolliert. Keine Aussage über die neue Windows-ZIP allein aus Bs Browserlauf.

Die bestehende Phasen-/Tabellenprüfung wird in Windows an der tatsächlich gebauten, vollständig entpackten EXE ausgeführt. Fenstergrößen werden über den bereits vorhandenen OS-Helfer am eigenen sichtbaren Fenster eingestellt, nicht über CDP-Viewportemulation. Browsergrößen 1600/900/420 px bleiben erhalten; native Fenster mindestens 900 px gemäß vorhandener Desktop-Mindestgröße. UI-Skalen 100/150/200, fünf Modelle, zwölf vollständige Heldenreise-Titel, eigener langer Titel in 1-Prozent-Phase, gemeinsame Zeitkoordinaten, 125/150-Skriptzoom, 2/80 Tabellenzeilen und echter Szenensprung bleiben Assertions. Zusätzliche unveränderte OS-Aufnahmen zeigen Phase-Anfang/-Ende und Tabelle-Anfang/-Ende; Fenster-/Bildschirmkoordinaten werden mitgesichert.

Die bestehende Veröffentlichungspipeline fordert weiterhin normale portable OS-Starts, verbindliche K1-Schärfeprüfung vor/nach Klicks/Tabwechseln, unabhängige PDF-Geometrie und sämtliche unveränderten Schreibgrenzen. Die sechs neuen Browserfälle werden zusätzlich am echten gebauten Offlinepaket ausgeführt. Keine Grenzlockerung, CSS-Injektion oder Testreduzierung.

## Lieferstatus

Gemeinsame Schlussqualifikation und Veröffentlichung sind noch ausstehend. Die vorherige öffentliche Version bleibt bis zum erfolgreichen Abschluss bestehen. Kein Installer, kein Merge nach main; PR #33 bleibt ungemergt. Verbleibende geräteabhängige Rastergrenzen, reale OAuth-Anmeldung, Hardwaredruck und andere separat offene Anforderungen werden durch diese Darstellungskorrektur nicht als erledigt ausgegeben.
