# PR #41 – Integration in den gemeinsamen aktuellen Web-/Windows-Stand

**Abgeschlossen:** PR #41 vollständig integriert, gemeinsame Qualifikation erfolgreich, Programm **`d137b010`** als Webfassung und portable Windows-DEV-ZIP veröffentlicht. Die zusätzlich gefundene Komponentenregression ist repariert; der getrennte Vor-Klick-Messfehler ist mit unveränderten Animationsgrenzen korrigiert und separat nachgeprüft. [Folge-PR #42](https://github.com/StromschlagProductions/Stromscript/pull/42), kein Merge nach main.

- [Webfassung](https://larseickstaedt.de/Stromscript/)
- [Portable Windows-ZIP mit STROMSCRIPT.exe](https://github.com/StromschlagProductions/Stromscript/releases/download/v0.6.4-DEV-common-display-d137b010/STROMSCRIPT-DEV-Windows-x64-d137b010.zip)
- [Echte Windows-Bildschirmaufnahmen](https://github.com/StromschlagProductions/Stromscript/tree/3b3a64f54d9db19215e5fb5dd85211980fc4930f/docs/audit33-media/package-50352708373)
- [Öffentliche Web-Aufnahmen, Messdaten und Original-Gegenproben](https://github.com/StromschlagProductions/Stromscript/tree/0a09cd8c7cbeef950d2e7617fff32f4125ce13eb/docs/story-room-integration-20261218)

## Abgegrenzte Übernahme

Ausgangspunkt: `29969eaa84658a6a74280fde6611b649c779d34a`, Dokumentationsabschluss des gemeinsam veröffentlichten Programmstands `94ec5eb042408a1f56bf53f76f75eeae01581ca3`. PR #41 vollständig bis `e84e114e14d25d7d461cd009dc5e07550399ba07` übernommen. Kein älterer Gesamtstand, keine erneute Übernahme alter Logo-/Navigationscommits. [Bs Bericht](RESULT_STORY_ROOM_PHASE_TABLE.md) und dessen Browserlauf 50338079138 bleiben eigenständige Nachweise.

Die Produktänderungen betreffen ausschließlich `narrative-timeline/phase-labels.ts`, `view.ts`, `narrative.css` und `timeline/timeline.css`. Es gibt nur noch eine proportionale beschriftete Phasenleiste auf derselben horizontalen Zeitfläche wie Minutenachse und Szenenbalken. Mindestbreite nach vollständigen Wörtern, einheitliche 14 px und gemeinsame Höhe; bei Platzmangel gemeinsames horizontales Scrollen. Kein eigenes vertikales Scrollfenster und kein Zeilenlimit der Szenentabelle. Szenen-IDs, Auswahl, Doppelklick und Sprung bleiben erhalten.

Skriptpapier-/Schärfe-CSS, Zoomanker, aktuelle Navigation, weißes Logo und Original-Markenschrift, Speichern/Drive, Projektformat, Erzählmodelle, Spielzeitberechnung, Original-Courier-Prime-Dateien, PDF-Regeln und ursprüngliche Leistungsbudgets bleiben bytegleich zum Ausgangsstand. Die separate lokale GEORGE-/STEVEN-Entwicklung gehört nicht zu diesem Delta; vorhandene Offlineporträts bleiben erhalten.

## Gemeinsame Prüfung

Produktions-/Offlinebuild lokal bestanden. Elf gezielte Chromium-Fälle (Phasenbeschriftung, Story-Room-Analyse und plattformübergreifende Projekt-/Editorerhaltung) bestanden. Die gezielten Browserprüfungen und anschließenden tatsächlichen gemeinsamen Paketprüfungen werden getrennt protokolliert. Keine Aussage über die neue Windows-ZIP allein aus Bs Browserlauf.

Die bestehende Phasen-/Tabellenprüfung wird in Windows an der tatsächlich gebauten, vollständig entpackten EXE ausgeführt. Fenstergrößen werden über den bereits vorhandenen OS-Helfer am eigenen sichtbaren Fenster eingestellt, nicht über CDP-Viewportemulation. Browsergrößen 1600/900/420 px bleiben erhalten; native Fenster mindestens 900 px gemäß vorhandener Desktop-Mindestgröße. UI-Skalen 100/150/200, fünf Modelle, zwölf vollständige Heldenreise-Titel, eigener langer Titel in 1-Prozent-Phase, gemeinsame Zeitkoordinaten, 125/150-Skriptzoom, 2/80 Tabellenzeilen und echter Szenensprung bleiben Assertions. Zusätzliche unveränderte OS-Aufnahmen zeigen Phase-Anfang/-Ende und Tabelle-Anfang/-Ende; Fenster-/Bildschirmkoordinaten werden mitgesichert.

Die bestehende Veröffentlichungspipeline fordert weiterhin normale portable OS-Starts, verbindliche K1-Schärfeprüfung vor/nach Klicks/Tabwechseln, unabhängige PDF-Geometrie und sämtliche unveränderten Schreibgrenzen. Die sechs neuen Browserfälle werden zusätzlich am echten gebauten Offlinepaket ausgeführt. Keine Grenzlockerung, CSS-Injektion oder Testreduzierung.

## Lieferstatus

Gemeinsame Schlussqualifikation und Veröffentlichung sind am 18.12.2026 abgeschlossen. Maßgeblicher gemeinsamer Produktlauf 50352708373 ist erfolgreich; Web und Windows tragen denselben unveränderlichen Programmstand d137b010. Der spätere Test-/Nachweisstand cc196037 verändert keine Programmdatei. Kein Installer, kein Merge nach main; PR #33 bleibt ungemergt. Verbleibende geräteabhängige Rastergrenzen, reale OAuth-Anmeldung, Hardwaredruck und andere separat offene Anforderungen werden durch diese Darstellungskorrektur nicht als erledigt ausgegeben.

## Nicht veröffentlichter erster Kandidat und bestätigte Integrationsregression

Kandidat `9456703cdd9faf9598fdfdb36029b9f47516386e`, Lauf [50346768193](https://github.com/StromschlagProductions/Stromscript/actions/runs/50346768193): vollständiger Windows-Teil einschließlich realer Story-Room-Fensteraufnahmen, sieben Schärfefällen, 63 Fachfällen, unabhängiger PDF-/Eingabeprüfung und sämtlicher sechs Zoomstufen erfolgreich. Die Browser-Gesamtmatrix endet jedoch mit **620 bestanden, zwei fehlgeschlagen, 136 unveränderten bedingten Ausnahmen**. Je ein unveränderter Fall in Chromium/WebKit: `narrative-timeline.spec.ts`, injected lifecycle. Dieser Kandidat wurde **nicht veröffentlicht**; Deployment und Release blieben gesperrt.

Konkrete Ursache: Die neue `phaseLabels`-Hilfe ermittelt beim Erzeugen `phases.closest(".timeline-plot")!` und speichert das Ergebnis. Der bestehende öffentliche Komponentenvertrag erlaubt dagegen unabhängig injizierte `controlsHost`/`bandsHost`, auch vor einer Montage an einer Zeitgrafik. Bereits der initiale leere/pending/error-Zustand ruft `labels.update()` auf und dereferenziert den nicht vorhandenen Plot. Der Fehler ist im unveränderten bestehenden Chromium-Lebensdauerfall lokal reproduziert. Das zusätzliche fehlgeschlagene Budget-Auswertungsfeld des CI-Laufs ist ein Folgefehler: Die separate Messaufzeichnung wurde nach dem früheren Funktionsfehler korrekt nicht ausgeführt; deshalb fehlt deren Messdatei. Das ist keine gemessene Überschreitung und auch kein bestandener Schreibnachweis.

Begrenzte Produktkorrektur ausschließlich in `phase-labels.ts`: Breitenhost bei der Aktualisierung auflösen, bis zur Einbettung die eigene Phasenfläche verwenden, beim Wechsel eine vorherige eigene Breitenreservierung freigeben, beim Dispose nur tatsächlich belegte Breite aufräumen. Kein neues Datenmodell, kein zusätzlicher Observer und keine Änderung von Zeitanteilen oder Schrift-/Papierregeln. Der ursprüngliche Lebensdauerfall bleibt unverändert. Ein zusätzlicher Vertragstest prüft Erzeugung vor Montage, anschließende gemeinsame Achse, zwölf Phasen, keine Speicherung sowie wiederholtes Dispose einschließlich späterem Fontsignal. Der vorhandene gezielte Browserkonfigurationsweg umfasst jetzt auch die ursprüngliche Komponentenprüfung.

[Windows-Originalbilder des nicht veröffentlichten Kandidaten](https://github.com/StromschlagProductions/Stromscript/tree/5bd4ce6e49358c816f2db052d62a57e463301b67/docs/audit33-media/package-50346768193) bleiben mit Quelle, EXE-Hash und allen 94 Dateihashes erhalten. Sie wurden tatsächlich angesehen und werden ausdrücklich **nicht** als Nachweis eines danach geänderten Produkts umetikettiert. Die folgende gemeinsame Qualifikation muss auf dem korrigierten, neu gebauten und erneut entpackten Paket erfolgen.

Korrigierter Arbeitsbaum lokal geprüft: Produktions-/Offlinebuild bestanden; 18 bestehende gezielte Chromium-Fälle einschließlich des ursprünglich roten Lebensdauerfalls bestanden. Der neue Zusatztest wurde zunächst durch einen nicht serialisierbaren Testkontext vor seinem Prüfkörper gestoppt; nach Konstruktion der Kontextfunktionen im Browser besteht auch dieser Fall mit sämtlichen ursprünglichen Assertions. Kein fehlgeschlagener Programmtest durch Wiederholung ohne Änderung als erledigt erklärt. Die neue gemeinsame Paketqualifikation folgt auf einem eigenen eingefrorenen Programmstand.

## Korrigierter gemeinsamer Paketstand

Programmstand **`d137b010ae228fa371066a09045a90f253ecd22d`**, gemeinsame Qualifikation [50352708373](https://github.com/StromschlagProductions/Stromscript/actions/runs/50352708373). Neue EXE und neue vollständig entpackte ZIP, keine Umbenennung des vorherigen Pakets. Der vollständige Windows-Teil besteht: 48 Rust-Prüfungen; normaler OS-Start ohne Entwicklerwerkzeuge; sieben verbindliche Schärfe-/Testmodusfälle; vier Schrift-/PDF-Fälle (eine unveränderte bedingte Ausnahme); 63 Bedien-/Fachfälle (zwei unveränderte bedingte Ausnahmen); drei feste Eingabe-/unabhängige Dauerlösch-/PDF-Nebenläufigkeitsfälle; eine wiederholte Ressourcenprüfung. Auch die korrigierte Browser-Gesamtmatrix und sämtliche abschließenden Veröffentlichungsprüfungen sind erfolgreich; Ergebnisse unten.

Feste Eingabekadenz bei 125/150: P95 **31,9/32,4 ms**. Unabhängige 320-Tasten-Dauerlöschprobe: maximale Paintlatenz **114,6/84,6 ms**, Taktjitter **10,0628/9,4791 ms**, sämtliche ursprünglichen Paint-/Zustell-/Takt-/Undo-Assertions bestanden. Unabhängige Bildschirm-/PDF-Prüfung erneut am neuen Paket: maximal **0,01523 pt X** und **0,10295 pt Baseline**, beide unter unveränderten **0,4 pt**; übereinstimmende 19/14 Seiten in beiden Profilen.

[Originale Windows-Aufnahmen der neuen EXE](https://github.com/StromschlagProductions/Stromscript/tree/3b3a64f54d9db19215e5fb5dd85211980fc4930f/docs/audit33-media/package-50352708373): alle **94 Dateien** unabhängig gegen das SHA256-Manifest geprüft. Sechs originale Schärfe-Herkunftsbelege stimmen exakt mit Quelle und EXE-Hash überein, Originalassertions aktiv, Variante basis, keine CSS-Injektion. Zwölf neue OS-Aufnahmen enthalten zusätzlich Fenster-/Bildschirmkoordinaten: tatsächliche 900/1600 × 1000 Clientfenster vollständig auf 1920 × 1080. Phasenanfang/-ende, schmale Ansicht, Tabellenanfang/-ende mit 80 Szenen, normaler ZIP-Start sowie Schärfe vor und nach Klick/Tabwechsel bei 125/150 tatsächlich angesehen. Die hinter dem schmalen Fenster teilweise sichtbare Konsole gehört zum synthetischen CI-Runner.

| Tatsächliche neue Windows-Ansicht | Anfang | Ende |
| --- | --- | --- |
| Heldenreise, 1600 px, 150 % | [OS-Bild](https://github.com/StromschlagProductions/Stromscript/blob/3b3a64f54d9db19215e5fb5dd85211980fc4930f/docs/audit33-media/package-50352708373/StoryRoom-Phasen-1600-z150-Anfang-Windows-OS.png) | [OS-Bild](https://github.com/StromschlagProductions/Stromscript/blob/3b3a64f54d9db19215e5fb5dd85211980fc4930f/docs/audit33-media/package-50352708373/StoryRoom-Phasen-1600-z150-Ende-Windows-OS.png) |
| 80 Szenen, ein Story-Room-Scroll | [OS-Bild](https://github.com/StromschlagProductions/Stromscript/blob/3b3a64f54d9db19215e5fb5dd85211980fc4930f/docs/audit33-media/package-50352708373/StoryRoom-Tabelle-80-Anfang-Windows-OS.png) | [OS-Bild](https://github.com/StromschlagProductions/Stromscript/blob/3b3a64f54d9db19215e5fb5dd85211980fc4930f/docs/audit33-media/package-50352708373/StoryRoom-Tabelle-80-Ende-Windows-OS.png) |

Paket zusätzlich unabhängig heruntergeladen und auf CRC, vollständiges Manifest und frische Extraktion geprüft: ZIP-SHA256 `85158a81aae563dee1a06ce0110b1d59216936cb6affb5eb3dc9672361833284`, EXE-SHA256 `f4277c8e883d5ca77898ce3460a018942adc3557de1343b8cbccd2dd386c56e5`.

Auch das zusätzliche Windows-Raster aller sechs angebotenen Zoomstufen ist am **exakt gleichen** Paket erfolgreich; der entpackte EXE-Hash ist im Messjob erneut belegt. P95 bei 125/150/100/200/50/75 %: **61/62/60/67/58/56 ms**. Unveränderte Grenzen: gepoolte P95 ≤120 ms, jedes Zeichen ≤200 ms, Acht-Tasten-Stau ≤600 ms, Zustellwartezeit ≤100 ms, Main-Thread-Blockade ≤250 ms, Befehl ≤300 ms. Die unabhängige Dauerlöschprobe behält ihre eigene 300-ms-Paint- und 30-ms-Taktgrenze; sie wird nicht durch dieses Raster ersetzt.

## Zusätzliche PR-Vorprüfung: Messfehler vor dem Eingabebeginn

Der getrennte PR-Lauf [50352719406](https://github.com/StromschlagProductions/Stromscript/actions/runs/50352719406) besteht seine vollständige **624-Fall-Browsermatrix** mit 136 unveränderten bedingten Ausnahmen. Sein zuvor ausgeführter isolierter kalter WebKit-Bewegungsfall bei 125 % scheitert jedoch. Originales `motion.json` aus `PR-Web-Ressourcen`, unverändert: erster Punkt Richtung 0 vor dem Klick `time=1317`, `left=252`; nach dem echten Klick bei 559/642/735 ms stets `left=0`. Richtung 1 endet bei 555/557/641/734 ms jeweils korrekt bei `left=252`. Die eigentliche Bewegung überschreitet die ursprüngliche 550-ms-Endruhegrenze in diesem Beleg **nicht**. Der Recorder verwendete die Uhr des Messaufbaus bis zum tatsächlichen Klick und vermischte dadurch einen kalten Vor-Klick-Punkt mit fertigen Animationsframes.

Ausschließlich Testkorrektur: Vor-Eingabe-Geometrie bleibt mit eigenem `phase`/`armedElapsed` erhalten; die Animationszeit beginnt erst beim unveränderten echten vertrauenswürdigen Klick. Die 550-ms-Grenze, mindestens neun tatsächliche Zwischenpositionen, gemeinsamer Chromerand, unveränderte Blattgröße, Zentrierung, Scrollposition, Cursor/Dokument/Undo und keine Analysen/Speicherungen bleiben unverändert geprüft. Zusätzlich wird eine 1400-ms-Verzögerung **vor dem ersten Klick** deterministisch erzeugt und nachgewiesen; mindestens drei echte Endruhepunkte werden nun ausdrücklich verlangt. Zwei lokale Chromium-Fälle bestehen damit. Kein Programm-, CSS- oder Animationsumbau und keine neue Windows-/Web-Paketversion wegen dieses Testaufbaus.

Der vorhandene gezielte Story-Room-CI-Weg führt den reparierten kalten WebKit-Fall, beide Browser und die gebauten Offlinefälle aus. Ein expliziter Diff-Guard erlaubt gegenüber Programm `d137b010` ausschließlich die benannten Test-/Konfigurations-/Nachweisdateien. Die bereits erfolgreiche vollständige Produktqualifikation wird damit sachgerecht wiederverwendet; der alte rote Messaufbau bleibt als solcher dokumentiert und wird nicht durch einen unveränderten Wiederholungsversuch überschrieben.

## Abgeschlossene Browser- und öffentliche Qualifikation

Produktlauf **50352708373 vollständig erfolgreich**, Quelle `d137b010ae228fa371066a09045a90f253ecd22d`. Vier tatsächliche gebaute Erstlade-Papierfälle bei 125/150 in beiden Engines, **624 Browserfälle bestanden**, **136 unveränderte bedingte Ausnahmen**. Anschließend sechs bisherige gebaute Offlinefälle, 14 Navigationsfälle und sechs neue Phasen-/Tabellenfälle am gebauten Offlinepaket bestanden. Das vollständige **54-Fall-Schreibmessraster mit 432 Zeichen** hält alle unveränderten gemeinsamen Budgets ein: gepoolte P95 **33 ms**. Drei kompatible Dateirückwegfälle bestanden. Kein erneuter Produktlauf wegen der nachfolgenden reinen Messaufbaukorrektur.

Zusätzliche Raster am gleichen tatsächlich gebauten beziehungsweise entpackten Produkt, jeweils sämtliche Einzelgrenzen bestanden:

| Skriptzoom | Windows P95 | Gebauter Browser P95 |
| --- | ---: | ---: |
| 125 % | 61 ms | 33 ms |
| 150 % | 62 ms | 33 ms |
| 100 % | 60 ms | 35 ms |
| 200 % | 67 ms | 28 ms |
| 50 % | 58 ms | 34 ms |
| 75 % | 56 ms | 37 ms |

Die Zahlen beschreiben diese konkreten Messläufe, keine kausale Leistungssteigerung durch das Story-Room-CSS und keine neue Grenze.

Die reale HTTPS-Veröffentlichung wurde um **18:20:46 UTC** auf Quellstand d137b010, Entry `/Stromscript/assets/main-B22RNDxt.js` und **55 vollständige Dateihashes** geprüft. Produktionseinstellung für Drive vorhanden; tatsächliches lokales und Offline-Schreiben/Speichern/Neuladen, fünf Erzählmodelle, Offlinehilfe, stabile Blockidentität und eingebettete Originalfonts in beiden PDF-Profilen erfolgreich. Zusätzlich zwei öffentliche Erstlade-Papierfälle und acht öffentliche Menü-/Exportfälle in Chromium/WebKit bestanden. Echte öffentliche Story-Room-Aufnahme angesehen; Originalporträts bleiben klein mit Namen sichtbar, auch offline. Keine neue lokale GEORGE-/STEVEN-Funktion vorweggenommen.

Die veröffentlichte Windows-ZIP wurde um **18:21:48 UTC** anonym zurückgeladen, CRC, vollständiges Manifest und **frische vollständige Extraktion** erneut erfolgreich geprüft; Quelle, ZIP- und EXE-Hash entsprechen den oben tatsächlich geprüften Windows-Bildern und Messungen. Kein Installer. ZIP vollständig entpacken und `STROMSCRIPT.exe` starten.

## Abgeschlossene Messaufbaukorrektur und Prüfgrenzen

Nachweisstand **cc19603750a23c4b8694afa3c68730034a07408f**, [Lauf 50359566041](https://github.com/StromschlagProductions/Stromscript/actions/runs/50359566041) erfolgreich: **vier kalte WebKit-Fälle**, **44 gezielte Fälle in Chromium/WebKit**, **sechs gebaute Offlinefälle**. Der explizite Diff-Guard bestätigt unveränderte Programmdateien gegenüber d137b010. Sechs originale positive Bewegungsprotokolle zusätzlich unabhängig geprüft: vertrauenswürdige Klicks, nachgewiesene Verzögerung von mindestens 1300 ms vor dem ersten Klick, mindestens drei Endruhepunkte je Richtung ab unveränderten 550 ms, Differenz jeweils unter 0,1 px. Alte negative 125-%- und kontrollierende 150-%-Protokolle bleiben unverändert erhalten. Alle 15 ausgewählten öffentlichen, Schreib-, Release- und Bewegungsdateien sind mit SHA256/Herkunft manifestiert; Originalbytes einschließlich Generatorformatierung bleiben erhalten. Dieser Test-/Nachweisstand erzeugt keine neue Produktversion und ersetzt nicht den realen Windows-/Web-Paketlauf.

Offen bleiben die bereits separat ausgewiesenen geräteabhängigen Web-/GPU-Rasterfragen, reale Google-Anmeldung und tatsächlicher Geräteabgleich mit autorisierten Konten, Hardwaredruck, empirische Spielzeitkalibrierung und die übrigen unabhängigen Katalogpunkte. Ein Windows-CI-Desktop ist kein Nachweis für jede Grafikhardware. Die separate lokale GEORGE-/STEVEN-Entwicklung gehört nicht zu diesem PR. Keine neue Einschränkung der Phasen-/Tabellenanforderung festgestellt; keine offenen Reparaturpunkte dieses begrenzten Deltas. PR #33 bleibt ausdrücklich offen und ungemergt.
