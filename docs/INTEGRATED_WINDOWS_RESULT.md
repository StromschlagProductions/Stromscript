# Gemeinsamer Windows-Teststand 3c5bbea

[Windows-ZIP – aktueller Gesamtstand](https://github.com/StromschlagProductions/Stromscript/actions/runs/50035997721/artifacts/17107816821) · [Draft-PR #20](https://github.com/StromschlagProductions/Stromscript/pull/20)

Programm **3c5bbea303a190186c56ea1408861083ff1d023c**. ZIP entpacken und **STROMSCRIPT.exe** mit seinem Unterordner `gdi` starten. Ein gemeinsames Produkt mit aktueller Web-Oberfläche und nativer Windows-Schriftausgabe; keine isolierte Schriftprobe. Qt, MSVC-Laufzeit und originale Courier Prime sind enthalten. `VERSION.txt` nennt den vollständigen Programmcommit. EXE-SHA256: `3A001D614D487BD129AD5706FA51EC026638EBF5825F9B464B6EB187742A1843`. GitHub-Artefakt mit 14 Tagen Aufbewahrung, kein Release. Kein Merge nach main und keine Webbereitstellung.

## Zusammenführung und tatsächliche Änderungen

PR #15 (Programm `4d612336c4585d9aa48d8f89cb40dea87dd07b01`, Bericht `acb741b`) und PR #18 (Programm `055bb9c84b34908dea32e0c0dccc9b8f1d9e5e1b`, Bericht `ef4f9d9`, einschließlich #16/#17) über den geprüften gemeinsamen Vorfahren `1dd4741981b15b76a0a05e6cae131104ac7ba65e` zusammengeführt. Echte Historienzusammenführung in `30423ce`, aktuelle main-Vorgaben bis `4c47474` in `8c248d2`; keine doppelte Timeline und keine Änderung der Quellbranches.

Ein Runtime-Dienst versorgt Footer und Story Room. Native Original-Courier-Prime-Ausgabe mit echten 12 pt, ursprüngliche Formatierung und PDF-Geometrie bleiben erhalten. Dunkle Navigation, Projektverwaltung, Rollen/Casting, Koordination, Castingtexte und Sprecherunterlagen sind im gemeinsamen Programm erreichbar. Story Room enthält Timeline, fünf Erzählmodelle und vollständige Hilfe. Der gemeinsame Speicherweg und Drive-Dienste sind erhalten. Browserupdates/Service Worker bleiben browserbezogen; native Stage enthält kein sw.js. Die Seitenschattenkorrektur aus #18 bleibt auf nicht-native Fenster begrenzt. Testauswahl, native/Worker-sichere Drive-Simulation und Performance-Fassaden beider Seiten sind vereinigt.

Nachgereichter UI-Wunsch umgesetzt: ausschließlich `#scenes button` auf **14,4 px × vorhandene UI-Skalierung** geändert. Tatsächlicher Windows-Befund: Titel 14,4 px, Gewicht 650, Nummern und Seitenangaben weiterhin 14 px. Skript- und PDF-Schrift unverändert.

Die Integration deckte eine zusätzliche native Transportschwäche auf. Fertig publizierte Pixel konnten hinter Eingabeereignissen warten. Der bestehende identitäts-/sequenzgeprüfte Read-only-Leser erhält nun auch an Tastaturereignissen eine Gelegenheit. Die längere Gegenprobe zeigte danach einen Rückstau von Tauri-Befehlsquittungen: 3f3a5c3 erreichte nach 320 Löschereignissen die unveränderte Schutzgrenze 64. Dieses Paket ist **keine Endlieferung**. Die eng abgegrenzte Kapsel `gdi-ack.ts` hält nur den eigenen aktuellen Zeichen-HTTP-Auftrag einschließlich Antwortkörper unter Kontrolle. Nach nachgewiesener nativer Fertigstellung beendet sie den überholten Leseweg und lässt Tauri seine normalen Rückrufe abräumen. Kein Befehl wird wiederholt, kein zusätzlicher IPC-Zugang und keine andere Befehls-/Speicherquittung verändert. Native Fehler bleiben Fehler; alle bestehenden Grenzen bleiben erhalten. Die Kapsel berücksichtigt den im Cargo.lock gepinnten Tauri-2.13.1-Weg; SDK-Upgrades müssen die nativen Kanalprüfungen erneut bestehen.

## Nachweise desselben Programms

- [Gebauter Windows-Stand 50035997721](https://github.com/StromschlagProductions/Stromscript/actions/runs/50035997721): drei tatsächliche Schrift-/Bedien-/Dichte-/Startfälle, acht integrierte Story-Room-/Modell-/Hilfe-/Produktions-/UI-Fälle, zwölf unabhängige Bildschirm-/PDF-Fälle und elf Datei-/DPAPI-OAuth-/18-Projekt-Sitzungsfälle bestanden. Dazu Schreiben, Auswahl, Zwischenablage, Undo/Redo, Scrollen, Projektwechsel bei ausstehendem nativen Auftrag, richtiges Verbergen der GDI-Fläche und unveränderter Autorenzustand. Originalpixel erreichen den Compositor mit null abweichenden Pixeln, einschließlich DPR-Proben. Höchstens ein Runtime-Worker, keine Service-Worker-Registrierung/Controller in Tauri.
- [Gepinnte Paketprüfung 50039334925](https://github.com/StromschlagProductions/Stromscript/actions/runs/50039334925): unveränderte EXE nach VERSION-/SHA256-Prüfung, ohne Qt-Installation und mit bereinigtem App-PATH. Alle sechs langen Schreibmatrizen bestanden. Beide 320-fachen 20-ms-Löschfolgen vollständig, richtige 320 Änderungen, exakte Undo-/Auswahlwiederherstellung, keine Kanalfehler, maximal eine Quittung/ein eigener HTTP-Auftrag, danach null. Controllerabweichung 12/21 ms unter unverändert 30 ms. Produktionsausgaben tatsächlich geschrieben: Castingtext 373 Bytes, Sprecher-CSV 67 Bytes, Sprecher-PDF unabhängig ausgelesen. Bildaufnahmen zeigen die echte Anwendung.
- [Abschließende Fokusprüfung 50040747079](https://github.com/StromschlagProductions/Stromscript/actions/runs/50040747079): dieselbe EXE, ursprüngliche Takt-/Lösch- und PDF-Eingabegrenzen vollständig bestanden. Korrektes ursprüngliches PDF mit 224 Seiten, spätere Eingabe fehlt darin, Autorentext sowie Undo/Redo richtig. Die zusätzliche parallele Revisionsbeobachtung liefert dieselben Paintwerte; der ursprüngliche Messwert und die 120-ms-Grenze wurden nicht geändert.
- [Gemeinsamer PR-Lauf 50036006078](https://github.com/StromschlagProductions/Stromscript/actions/runs/50036006078) vollständig erfolgreich: **501 Browserfälle** in Chromium/WebKit, 157 ausdrücklich übersprungene native/optionale Fälle; keine Behauptung, diese 157 seien mitgetestet. Zusätzlich gebautes Offlinepaket, WebKit-Navigation, synthetische Kanalgegenproben, Ressourcen- und PDF-Eingabetests sowie bestehende Qt-Regressionsprüfungen. Web-Schreibmatrizen 125/150 % einschließlich gehaltenem synthetischem Drive-Upload bestanden. Gebaute Browserfassung mit sechs Arbeitsplatz-/Updatefällen und Integritätsprüfung ebenfalls bestanden; keine Veröffentlichung.
- Typprüfung, Produktionsbuild, 21 gezielte gemeinsame lokale Fälle und 54 Tests des Spielzeitkerns bestanden. Der Spielzeitkern ist bytegleich mit beiden Ausgangsständen (`e429bfe963f5a124b01b9c0e0c8d90dca5062cbe`). Lokale Gegenproben reproduzieren beide alten Kanalprobleme; 100 verzögerte Fetch-/Body-Antworten werden mit der neuen Kapsel ohne Rückstau oder Wiederholung abgearbeitet. Diese Simulation wird nicht als nativer Schriftbeleg ausgegeben.

| Windows-Messung am aktuellen Programm | 125 % | 150 % | Unveränderte Grenze |
|---|---:|---:|---:|
| Lange Matrix, P95 je Zeichen, je 32 Zeichen | 81 ms | 67 ms | 120 ms |
| Feste Tippfolge, P95 | 45,4 ms | 43,0 ms | 120 ms |
| Feste Tippfolge, größtes Zeichen | 101,0 ms | 58,3 ms | 200 ms |
| Warme Löschwiederholung | 113,6 ms | 106,8 ms | 300 ms |
| Kalte Löschwiederholung | 109,5 ms | 101,9 ms | 300 ms |
| Erweiterte 320-fache Löschwiederholung | 161,7 ms | 259,6 ms | 300 ms |

Alle übrigen Grenzen der sechs langen Matrizen ebenfalls bestanden. P95 bei **100/200/50/75 %: 63/67/72/67 ms**. Keine Stufe entfernt oder eingeschränkt. PDF während Eingabe: größter Zeichenwert **77,9 ms**, Eingabestau **299 ms**, Undo/Redo **70/52 ms**, alle ursprünglichen Grenzen bestanden.

Startzeit separat im gebauten Windows-Lauf: frisches Profil UI **6.767 ms**, gültige native Ausgabe **6.891 ms**; Wiederstart mit 224 Seiten einschließlich funktionaler Eingabe/Undo **3.841 ms**. CDP-Verbindung enthalten, OS-Fontcache nicht als kalt nachgewiesen. Die Werte sind keine Garantie für andere Geräte.

## Grenzen und erhaltene negative Befunde

Der erste Integrationsstand dce3b79 und Erstläufe des aktuellen Pakets überschritten Leistungsgrenzen. Die Kontrolle unveränderter 4d61233-/dce3b79-EXEs auf demselben Runner zeigte auch in der Referenz Überschreitungen. Die aktuellen positiven Nachweise ersetzen diese negativen Messungen nicht. Beispielsweise wurden am aktuellen Paket zunächst kaltes Löschen bis 772,1 ms und PDF-Eingabe bis 297,1 ms gemessen; eine weitere PDF-Probe hatte 244,4 ms. Taktfehler des Prüfcontrollers von 57/59/32 ms verletzten dessen unveränderte 30-ms-Grenze und wurden nicht als gültige Taktfreigabe verwendet. Alle Daten/Quellen im [historischen Arbeitsprotokoll](INTEGRATION_WORK_LOG.md). **Die Ursache sämtlicher Sitzungsschwankungen ist nicht bewiesen.** Keine pauschale Stabilitäts- oder Leistungsfreigabe für beliebige Rechner; für eine Produktfreigabe bleibt eine reproduzierbare Windows-Leistungsreferenz wichtig. Die erweiterte Prüfung hält die Schutzgrenze 64 und sämtliche Leistungsgrenzen ausdrücklich fest.

Die PDF-Revisionsbeobachtung bestätigt im positiven Fokuslauf identische Werte. Sie beweist nicht, dass die früheren Ausreißer reine Messfehler waren. Keine Messkorrektur als Programmbehebung behauptet.

Reale private Google-Anmeldung und ein persönlicher Gerätewechsel sind hier nicht nachgewiesen. Gemeinsamer Speichervorgang, Konflikt-/Wiederherstellungsfälle und native geschützte Desktop-Konfiguration wurden mit synthetischen Konten/Dateien geprüft; keine privaten Codes, Tokens oder Betreiberdateien im Paket. Die bestehende lokale Einrichtung ohne manuelle Umgebungsvariablen bleibt erhalten.

Unterstütztes natives Ziel: Windows 10 ab 1809 / Windows 11 mit WebView2; Qt und MSVC sind mitgeliefert. Der bekannte SetThreadDescription-Bürobefund bleibt gemäß main erhalten und ist laut Auftrag kein Integrationsblocker. Keine neue Legacy-Windows-Forschung oder Ersatzschrift. Persönliche Schrift-/Gestaltungsabnahme, fehlendes Original-Bohemian, fachliche Spielzeitkalibrierung und sonstige offene Backlog-Abnahmen bleiben offen. Virtuelle Windows-/emulierte DPR-Proben sind keine Abnahme jedes realen Monitors oder GPU-Schriftbilds.

## Unveränderte echte Windows-Aufnahmen

Synthetische Daten, 1600 × 1000, CALVARIA Classic, 150 %, Programm 3c5bbea. Dateien wurden unverändert aus dem tatsächlichen Windows-Lauf übernommen; Hashes und Herkunft in [capture.json](bilder/integration-current/capture.json).

![Navigation ausgeklappt](bilder/integration-current/01-expanded.png)

![Navigation eingeklappt](bilder/integration-current/02-collapsed.png)

![Story Room und Erzählmodell](bilder/integration-current/06-story-room.png)

![Rollen und Besetzung](bilder/integration-current/03-roles.png)

![Castingtext](bilder/integration-current/05-casting-text.png)
