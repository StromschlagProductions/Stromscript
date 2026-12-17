# Gemeinsamer Windows-Stand aus PR #20, #21 und #22

## Umfang und genaue Herkunft

Eigener Folgebranch `integration/story-runtime-current`, Draft-[PR #23](https://github.com/StromschlagProductions/Stromscript/pull/23), unmittelbar auf PR #20 / `0d24e4a` aufgebaut. PR #21 / `10b6803` und PR #22 / `ae3e6f4` teilen den bereits enthaltenen PR-18-Vorfahren `ef4f9d9`. Nur ihre fehlenden Änderungen wurden je einmal zusammengeführt. #15–#18 wurden nicht erneut eingeführt; öffentliche Bereitstellung aus #19 bleibt getrennt.

Die zwei echten Zusammenführungskonflikte waren der Import in `main.ts` und die Tauri-Testauswahl: nativer GDI-Einstieg und stabiler Szenensprung sowie sämtliche vorhandenen Prüfungen sind gemeinsam erhalten. Genau eine Initialisierung des normalen Runtime-Dienstes und der nativen Zeichenfläche. Der Vergleich wird ausschließlich über **Werkzeuge → Spielzeitmodelle vergleichen …** dynamisch geladen.

Enthalten sind Szenenauswahl/-sprung, Figurenverteilung, überschneidungsbewusste Zeitanalyse und vollständige zweizeilige Modellphasen aus #21 sowie der probabilistische Modellvergleich, lokale Kalibrierungs-/Parameterdateien und Export aus #22. Keine zweite Qt-Fachanwendung, neue Netzwerk-/KI-Pflicht oder Änderung der Dokumentformate. Native Zeichenkomponente, Originalschrift/12 pt, Druck-/PDF-Geometrie, Speicher- und Drive-Implementierung und Leistungsgrenzen sind gegenüber #20 unverändert. Rechte Szenentitel bleiben 14,4 px × vorhandener UI-Skalierung und fett.

**Standard bleibt `runtime-analysis/1`.** Der bisherige Kern hat unverändert den Git-Blob `e429bfe963f5a124b01b9c0e0c8d90dca5062cbe`. Story Room, Fußwerte und Cursorzeit verwenden ihn weiter. Kandidatenquantile sind unkalibrierte Modellwerte, keine empirisch bestätigten Wahrscheinlichkeiten. Eine lokale Parameteranpassung ersetzt keine unabhängige Validierung und schaltet den Standard nicht um.

## Prüfungen des gemeinsamen Stands

75 Modultests, TypeScript-Verträge und Produktionsbuild bestanden. Gezielte Paketprüfungen verbinden beide Erweiterungen und prüfen zusätzlich tatsächlichen Projektwechsel bei verspätetem Kandidatenergebnis, unveränderte Auswahl/Scrollposition/Undo, wiederaufgenommene Eingabe und keinen zusätzlichen Simulationsauftrag beim Schreiben. Das nicht modale Vergleichsfenster bleibt über der nativen Textebene lesbar; nativer Export wird über den wirklichen Windows-Dateiweg statt als Browserdownload geprüft.

Ein erster lokaler Prüflauf hatte zwei Fehler im Prüfaufbau: Zugriff auf einen nur nativ vorhandenen Testalias und Entwicklermodul-Import aus einem fertigen Paket. Der gezielte weitere Wechseltest versuchte einen vom nicht modalen Fenster überdeckten Tab anzuklicken. Korrigiert wurden ausschließlich Tests: gemeinsamer Editorzugang, tatsächlicher Tastaturzugang zum Tab und getrennte Entwickler-/Paketprüfung. Die Modul-Injektionsprüfung wurde zusätzlich separat im Entwicklungsserver erfolgreich ausgeführt. Diese ersten Läufe sind kein negativer Anwendungsnachweis und werden nicht als bestandene Tests gezählt.

Das gemeinsame Windows-Paket wurde tatsächlich aus Programmcommit `0363e40df71c28ddf5b7551b4586b2df3a63d53d` gebaut. Nachfolgende Änderungen betreffen ausschließlich Prüfharness und Dokumentation; ein erneuter Build nur für diese Änderungen wäre eine andere EXE ohne fachlichen Grund. Der veröffentlichungsfreie Prüflauf lädt deshalb genau dieses Paket über einen festen Commit-/Artefaktbezug und prüft VERSION/EXE-Prüfsumme, bevor er startet. Echte Aufnahmen und Messwerte werden nach Abschluss ergänzt. Kein früheres #21/#22-Browserresultat oder #20-GDI-Resultat wird als neuer Windows-Integrationsnachweis ausgegeben.

### Gebautes Browserpaket

[Gemeinsamer Browserlauf 50052024045](https://github.com/StromschlagProductions/Stromscript/actions/runs/50052024045) vollständig erfolgreich: 75 Modulprüfungen, beide Typprüfungen und Build; **24 neue Integrationsfälle in Chromium/WebKit**, zwei ausdrücklich als Entwicklermodul-Injektion ungeeignete Paketfälle übersprungen (lokal separat bestanden); **sechs gebaute Arbeitsplatzfälle**, einschließlich Modell-/PDF-/Profilrunde, Offlinebetrieb, simuliertem Zwei-Profil-Drive-Abgleich samt Konfliktschutz und wartendem Update. Paketprüfung bestätigt 39 integritätsgeprüfte Dateien einschließlich des neuen Workers. Kein Zugriff auf produktive Google-Schreibwege, kein Deployment.

Die vier langen Schreibfälle je Zoom (224 Seiten, Mitte/Ende, Seiten/fortlaufend, bestehende Runtime an) halten bei **125/150 % alle unveränderten Grenzen**, P95 **29/30 ms** bei Grenze 120 ms. Die beiden neuen Vergleichsaufträge erzeugten genau zwei Kandidateninstanzen und zwei Posts, daneben einen regulären Runtime-Worker. Bloßes Schreiben nach dem Schließen erzeugte keinen zusätzlichen Simulationspost. Der Browser-Prüfcommit `bedbfa3` ändert gegenüber Programm `0363e40` nur Tests/Dokumentation; die produktiven Quelldateien sind identisch.

### Erster vollständiger Windowslauf des gemeinsamen Pakets

[Windowslauf 50052341810](https://github.com/StromschlagProductions/Stromscript/actions/runs/50052341810) prüft exakt EXE `0363e40`, SHA-256 `4AD686A96995C2C772486B62BEEA0C8B003EFCBCF2FB99F796921774C0DAC23E`, auf einem frischen Runner ohne Qt-Entwicklungsinstallation und mit bereinigtem Programm-PATH. Drei native Zeichen-/Dichte-/Startfälle bestehen. Der echte GDI-Compositor liefert in allen geprüften Glyphenrechtecken null unterschiedliche Pixel, einschließlich 125/150 %, 100/200/50/75 % und Windows-Dichten 1,25/1,5. Kaltstart bis Oberfläche/erster nativer Text **7,574/7,970 Sekunden**, einschließlich CDP-Verbindung; 224-Seiten-Wiederstart bis nutzbarer Eingabe/Undo **4,097 Sekunden**. Ein kalter OS-Schriftcache wird nicht behauptet.

Alle **zehn echten neuen Windows-Funktionsfälle** bestehen: Szenenwahl/-sprung, Figuren/Kategorien, alle Phasentitel, tatsächliches Weiterschreiben mit GDI, Vergleich/Export/Profilrückimport, Kalibrierdateien, ungültige Profile, alte Modellwerte und verspäteter Projektwechsel. Ein Entwickler-Injektionsfall wird absichtlich übersprungen. Der zusätzliche reine Browser-Offlinefall scheiterte **vor seinem Skip im Prüfaufbau**, weil sein `context`-Fixture einen nicht installierten Chromium-Browser starten wollte. Er wird korrigiert aus `page.context()` bezogen; die native Anwendung braucht keine Chromium-Zusatzinstallation. Die echte Browser-Offlineprüfung ist im grünen Browserlauf separat belegt.

Die acht bestehenden nativen Bedien-/Produktionsfälle, vier lange Schreibfälle je 125/150 % (**P95 107/114 ms**, Grenzen unverändert) und elf Datei-/DPAPI-/18-Projekt-Fälle bestehen. Die zwölf unabhängigen Bildschirm-/PDF-Vergleiche Classic/Compact bei 125/150 % melden keine Fehler: größte Start-X-Abweichung unter 0,019 pt, größte Grundlinienabweichung unter 0,103 pt bei unveränderter 0,4-pt-Grenze. Seitenzahlen stimmen in allen Referenzen überein; Farben, echte Schriftauszeichnungen und Nummerierung werden geprüft.

**Negative Messungen bleiben erhalten:** Feste 80-ms-Eingabe P95 77,1/68,7 ms, aber warme Löschfolgen bis 408,4/361,9 ms, kalte bis 794,3/788,7 ms und Eingabeverzögerungen bis 243,8/213,5 ms überschreiten die ursprünglichen Grenzen. Diese Überschreitungen werden nicht pauschal als Messfehler abgetan. PDF bei gleichzeitiger Eingabe verfehlt P95 (134,2 statt höchstens 120 ms) und Stau (731 statt höchstens 600 ms); Text, Undo/Redo und unabhängiger alter PDF-Snapshot bleiben korrekt. Die lange 320-Löschfolge ist wegen Controllerjitter **42 ms statt unter 30 ms** nicht als Leistungsqualifikation verwendbar; ihre beobachteten 816,8 ms werden trotzdem dokumentiert. Native Quittungen bleiben auf höchstens eins, HTTP-Auftrag höchstens eins, anschließend null; kein erneuter 64er-Quittungsstau. Eine fokussierte Wiederholung verwendet dasselbe Programm und dieselben Grenzen; kein weiterer Grundlagenvergleich und kein erneuter Build nur für Tests.

## Echte Aufnahmen der gemeinsamen Windows-Anwendung

Alle folgenden Bilder stammen vom tatsächlichen Tauri/WebView2-Prozess mit aktiver originaler GDI-Ausgabe, Programm `0363e40`, 1600 × 1000 Pixel. Synthetische Daten, keine nachgebaute Oberfläche, kein Bildumbau. [Herkunft/Prüfsummen](combined-story-runtime-checks/media-provenance.json).

| Ansicht | Windows-Aufnahme |
| --- | --- |
| Aktueller gemeinsamer Editor mit Navigation und neuer Szene | [Editor](combined-story-runtime-media/Editor-Windows.png) |
| Story Room mit Figurenverteilung und ausgewählter Szene | [Figuren](combined-story-runtime-media/Figuren-Windows.png) |
| Detaillierte überschneidungsbewusste Zeitanalyse | [Spielzeitdetails](combined-story-runtime-media/Spielzeitdetails-Windows.png) |
| Alle zwölf Heldenreisephasen bei 121 Minuten | [Phasentitel](combined-story-runtime-media/Heldenreise-121-Minuten-Breit-Windows.png) |
| Optionaler Spielzeitvergleich über der tatsächlichen nativen Schrift | [Modellvergleich](combined-story-runtime-media/Spielzeitvergleich-Windows.png) |

Dauerhaft abgelegte Prüfdaten: [Quellen/Identität](combined-story-runtime-checks/provenance.json), [Browserfälle/Messungen](combined-story-runtime-checks/browser-summary-50052024045.json), [erster Windowslauf einschließlich negativer Messungen](combined-story-runtime-checks/windows-records-50052341810.json), [unveränderte Schreibbudgets](combined-story-runtime-checks/windows-budget-50052341810.md). Die jeweiligen vollständigen Logs und zusätzlichen Medien liegen in den verlinkten CI-Läufen; Testartefakte haben eine begrenzte Aufbewahrung.

## Erhaltene Grenzen

Die früheren positiven und negativen #20-Messungen bleiben in [INTEGRATED_WINDOWS_RESULT.md](INTEGRATED_WINDOWS_RESULT.md) und [INTEGRATION_WORK_LOG.md](INTEGRATION_WORK_LOG.md) erhalten. Ihre Sitzungsschwankungen sind nicht vollständig erklärt. Das unveränderte Programm aus #20 bestand abschließend die sechs Zoommatrizen und fokussierten Prüfungen; daraus folgt keine pauschale Fehlerfreiheit dieser Erweiterung.

Keine empirische Kalibrierung, ACTORIST-Parität, persönliche Schriftfreigabe oder private Live-Google-/Gerätewechselabnahme beansprucht. Das fehlende Original-Bohemian bleibt separat offen. Synthetische CI-Fälle belegen keine universelle Hardwarelatenz. Keine privaten Skripte oder Zugangsdaten in Aufnahmen/Artefakten. Keine öffentliche Umschaltung, kein Release und kein Merge nach main.
