# Oberflächenvergleich I22 / B13 – unveröffentlichter Folgebranch

Anwendungsbasis **326e556e714424e4b88a93d60a3e346b9e5abb94**, Branch `feature/dark-shell-recent-projects`, ab reinem Dokumentationsstand c5954c2. Folge zu PR #9, kein Merge/Release/öffentliche Webänderung. Frühaufnahmen stammen aus dem Arbeitsstand; endgültige CI-Aufnahmen nennen den vollständigen Build-Commit in capture.json und Windows VERSION.txt.

## Änderung und Abgrenzung

Gemeinsames screen-only Gehäuse in `web/src/shell-theme.css`, ohne Änderungen an der bisherigen Layoutdatei, Skriptgeometrie oder Schriften. Neutrale Anthrazitauswahl statt Gold/Braun, weiße Originalmarke, sichtbare Signalakzente. Grüne Speicherung wird aus demselben vorhandenen Quittungszustand abgeleitet wie der Text; ein verbundenes Konto bestätigt keine Speicherung. Fehler bleiben rot.

B13 verwendet die bestehende Top-Layer-Untermenütechnik und die vorhandenen ID-gebundenen Öffnungswege. Die Liste entsteht unmittelbar vor Öffnung und gibt ihre Einträge nach Schließen frei. Aktive Tabs werden aktiviert, nicht doppelt geöffnet; kein zusätzliches zentrales Auswahlfenster. Tastatur und reale Mausbewegung haben getrennten Vorrang, damit platzierungsbedingtes Hover ein gerade per Tastatur geöffnetes Untermenü nicht schließt.

## Nachweise / laufende Prüfungen

Neue Prüfungen: `dark-shell.spec.ts` vergleicht dieselben realen Skriptpixel, Farben und Metriken mit deaktiviertem/aktiviertem Theme bei 125/150 %, einschließlich Druckstilen; UI-Kontrast und echter Tastaturfokus. `recent-projects.spec.ts` prüft unabhängiges Undo, ungesicherte Änderungen, Wiederöffnung und Identität, lange Namen, Bildschirmränder bei UI 100/150/200, Listenfreigabe und Tastatur-/Pointerwechsel. `status-colors.spec.ts` prüft verbundene, ausstehende, bestätigte und fehlgeschlagene Speicherung getrennt über tatsächliche UI-Abläufe (Google-Dienst synthetisch).

Frühe Prüfungen entdeckten geerbte helle Seitenzahlen, einen Keyboard-/Hover-Konflikt am schmalen Fensterrand und die CSS-Spezifität des Speicherfehlers; diese Befunde wurden korrigiert, nicht durch gelockerte Erwartungen verdeckt. Technische Abnahmen und Messungen folgen mit festen Commitständen. Schreibbudgets bleiben unverändert.

Web und Windows werden mit derselben synthetischen Datei shared/fixtures/studio-v1.json, CALVARIA Classic, 1600 × 1000 Inhaltsviewport, 150 %, erster Szene und echten Speicherquittungen aufgenommen. Fensterrahmen gehören nicht zum Vergleich. Drei Aufnahmen: Gesamtansicht, Letzte Projekte, Rollen-/Castingdialog. Keine nachgebaute Designattrappe oder private Inhalte.

## Fester lokaler Stand 5f4550f

[Gesamtansicht](reviews/ui-5f4550f/web/01-overview.png) · [Untermenü](reviews/ui-5f4550f/web/02-recent-projects.png) · [Dialog](reviews/ui-5f4550f/web/03-dialog.png). Wirkliche App-Aufnahmen, Quelle und Prüfsummen im [Manifest](reviews/ui-5f4550f/manifest.json).

Build und TypeScript erfolgreich. 20 gezielte Fälle (einschließlich kalter Erstaktivierung und Speicherabläufen), neun zusätzliche Bestandsprüfungen zu UI-Skalierung, Schriften und Austausch erfolgreich. Sechs wiederholte Pixel-/Druck-/Kontrastfälle erfolgreich. Ein zwischenzeitlicher Vergleich las unmittelbar nach Medienumschaltung noch die vorherige Layoutposition; beide Seiten warten jetzt auf dieselbe tatsächliche Zeichengrenze. Keine Toleranz für abweichende Skriptpixel eingeführt. Gemessene ausgewählte Textkontraste mindestens 4,79:1; Fokus mindestens 3:1.

Schreibmessungen mit 224 Seiten, beiden Ansichten, Drive aus/gehaltenem Upload und Mitte/Ende, je acht Fälle und laufendem Spielzeitworker: [125 %](reviews/ui-5f4550f/performance/web125.md), [150 %](reviews/ui-5f4550f/performance/web150.md), unveränderte Grenzen bestanden. Cloud-P95 gerundet 60/120 ms; bei 150 % liegt diese lokale Stichprobe nahe an der 120-ms-Grenze. Separater CI-150-%-Lauf misst 32 ms und besteht ebenfalls. Das ist keine Zusicherung für beliebige Hardware und keine Rechtfertigung, Budgets zu lockern. Rohmessungen sind im selben Ordner erhalten.

Folge-[PR #10](https://github.com/StromschlagProductions/Stromscript/pull/10) zielt ausschließlich auf den ungemergten Grundumbau #9. CI prüft beide Browser, beide Hauptzoomstufen, Windows/WebView2 einschließlich aller sechs Zoomstufen, Ressourcen und unabhängigen PDF-Vergleich. Der erste CI-125-%-Versuch scheiterte vor Tests an HTTP 403 des zusätzlichen Microsoft-Paketservers; keine Anwendungsmessung daraus abgeleitet.

Gebautes Offlinepaket: tatsächliche Service-Worker-Installation, danach erstmalige optionale Worker-/PDF-/Schriftnutzung ohne Netzwerk bestanden. Ressourcenlauf mit 18 großen Dokumenten in sechs Chargen einschließlich Schließen/Wiederöffnen bestanden; nach Freigabe bleiben ein Worker und 242 Listener konstant. [Rohdaten](reviews/ui-5f4550f/resources-chromium.json); keine stundenlange oder unbegrenzte Sitzung daraus abgeleitet.

Windows-Zwischenlieferung desselben **5f4550f**: [klar benannter Vergleichsbuild](https://github.com/StromschlagProductions/Stromscript/actions/runs/49797974107/artifacts/17000010885), [echte Windows-App-Screenshots](https://github.com/StromschlagProductions/Stromscript/actions/runs/49797974107/artifacts/17000175606). Tatsächlicher Start, Dateisicherheit und Aufnahmeablauf bestanden; weitere CI-Ergebnisse getrennt protokolliert. Artefakte sind zeitlich begrenzt, kein Release. Der native Code enthält keine Betreiber-Zugangsdaten; Google-Anmeldung benutzt weiterhin die sichere lokale Einrichtung. Die Cloud kann die materialisierten ZIP-URLs nicht selbst einlesen (HTTP 403); die Artefaktbereitstellung ist erfolgreich, eine persönliche Windows-Sichtprüfung wird daraus nicht behauptet.

Zwischenzeitlicher Remote-Abgleich: main wechselte von 29b4caa auf **7c7d265** durch zwei reine BACKLOG-Commits (8dcb9ad/B14 und 7c7d265/I22). Keine Programmänderung, kein neuer öffentlicher App-Stand daraus abgeleitet. Die B14-Anforderung ist im Katalog erhalten und bleibt ausdrücklich außerhalb dieses begrenzten I22/B13-Programmauftrags offen. Der geprüfte Elternbranch bleibt c5954c2 unverändert.

## Getrennt offene Abnahmen

Persönliche Gestaltungssicht und B08 unter realer GPU/DPI bleiben offen; pixelgleiche Softwareaufnahmen widerlegen keine Nutzerbeobachtung. Echte Google-Anmeldung braucht weiterhin die eigene sichere Desktop-Client-Einrichtung. Physischer Druck und Spielzeitkalibrierung bleiben wie in ARCHITECTURE_RESULT.md abgegrenzt. I19/I20 und weitere Produktfunktionen sind hier nicht gebaut. Kein Vorschau-Hosting gesucht oder öffentliche Anwendung verändert.


## Erster vollständiger Plattformnachweis 5f4550f

Windowslauf [49797974107](https://github.com/StromschlagProductions/Stromscript/actions/runs/49797974107) vollständig erfolgreich: Rust 23 Anmelde-/Dienst- und 20 Dateispeicherfälle, zehn echte Datei-/Einrichtungsfälle, gemeinsame UI-Aufnahmen, Schärfediagnose, Schreiben während PDF-Ausgabe, alle sechs Zoomstufen mit unveränderten Budgets und 18 große Dokumente einschließlich Freigabe/Wiederöffnung. Native P95: 150 % Hauptmatrix 33 ms; große Fenster 50/75/100/125/200 % 55/46/40/90/96 ms. Software-/Stichprobenwerte, keine persönliche GPU-Abnahme. Unabhängiger PDF-Vergleich: 19 A4-Seiten, 2167 Wörter, Text/Seitenzuordnung/Schriften identisch, größte Wortverschiebung 0,000 pt.

Web-Gesamtlauf [49797974466](https://github.com/StromschlagProductions/Stromscript/actions/runs/49797974466): 378 erfolgreich, 104 explizit bedingt übersprungen; beide Fehler betreffen dieselbe historische hellgraue Vollflächen-Erwartung in workflow042 (je Chromium/WebKit). Diese wird durch die beauftragte neutrale Verlaufserwartung ersetzt; alle angrenzenden Skript-/PDF-/Datenschutzprüfungen bleiben erhalten. Die unabhängigen neuen Theme-/Kontrast-/B13-/Statusprüfungen bestanden in beiden Engines. Web-Schärfediagnose unter Windows [49797974284](https://github.com/StromschlagProductions/Stromscript/actions/runs/49797974284) erfolgreich; kein Nachweis echter GPU-Identität.

Die abschließende Anpassung des alten Auswahltests besteht lokal einschließlich unveränderter PDF-/Datenschutzassertionen. PR-Mergetree 6af1ffe ist vor dieser reinen Prüfanpassung bytegleich zum gesamten 5f4550f-Tree.

Der folgende Commit ändert ausschließlich Tests, CI-Vorbereitung und Dokumentation; Programmdateien bleiben bytegleich zu 5f4550f. CI verwendet auch im Performancejob die gemeinsame Ubuntu-Vorbereitung; ein dafür unbenötigter zusätzlicher Microsoft-Paketfeed wird auf dem Wegwerf-Runner deaktiviert, Ubuntu-Signaturprüfung bleibt erhalten. Der vollständige PR-Prüflauf wird auf diesem Stand manuell gestartet; keine unnötige erneute native Reparatur oder Änderung des gelieferten Vergleichsprogramms.


## Abschluss der technischen Prüfungen

Vollständiger manueller PR-Lauf [49800757718](https://github.com/StromschlagProductions/Stromscript/actions/runs/49800757718) auf **edf3a87be6edbe8af51872e2c830be49359cd7af** vollständig erfolgreich: **380 Browserfälle bestanden, 104 ausdrücklich bedingte Fälle übersprungen, kein Fehler**. Zusätzlich 14 Konfigurations-/Budget-/Profilfälle, vier Renderer-Patch-Invarianten, 54 unveränderte Spielzeitfälle, TypeScript, Build, echtes Offlinepaket, synthetische App-Aufnahmen, 18-Dokument-Lebensdauer, Eingabe/Undo/Redo während 225-Seiten-PDF-Ausgabe und Qt-Rückfallprüfung erfolgreich. Web-Schreibbudgets 125/150 % jeweils acht Fälle: P95 **29/23 ms**, keine gelockerte Grenze. Der externe Paketfeed blockiert die Vorbereitung nicht mehr.

[Abschlussdaten](reviews/ui-5f4550f/validation.json) enthalten feste Quellen, native Nachweise und Messdaten. [Erneute Web-App-Aufnahmen](https://github.com/StromschlagProductions/Stromscript/actions/runs/49800757718/artifacts/17001651423) stammen aus demselben unveränderten Programm. Der Windows-Vergleichsbuild bleibt **5f4550f**; edf3a87 und die anschließende reine Nachweisdokumentation ändern dessen Programmdateien nicht. Kein erneuter nativer Doppelbau für reine Tests/Dokumentation; keine Zusammenführung oder Veröffentlichung. Die oben getrennt aufgeführten persönlichen und hardwareabhängigen Abnahmen bleiben offen.
