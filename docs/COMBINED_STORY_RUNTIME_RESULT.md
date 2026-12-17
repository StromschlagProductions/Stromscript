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

## Erhaltene Grenzen

Die früheren positiven und negativen #20-Messungen bleiben in [INTEGRATED_WINDOWS_RESULT.md](INTEGRATED_WINDOWS_RESULT.md) und [INTEGRATION_WORK_LOG.md](INTEGRATION_WORK_LOG.md) erhalten. Ihre Sitzungsschwankungen sind nicht vollständig erklärt. Das unveränderte Programm aus #20 bestand abschließend die sechs Zoommatrizen und fokussierten Prüfungen; daraus folgt keine pauschale Fehlerfreiheit dieser Erweiterung.

Keine empirische Kalibrierung, ACTORIST-Parität, persönliche Schriftfreigabe oder private Live-Google-/Gerätewechselabnahme beansprucht. Das fehlende Original-Bohemian bleibt separat offen. Synthetische CI-Fälle belegen keine universelle Hardwarelatenz. Keine privaten Skripte oder Zugangsdaten in Aufnahmen/Artefakten. Keine öffentliche Umschaltung, kein Release und kein Merge nach main.
