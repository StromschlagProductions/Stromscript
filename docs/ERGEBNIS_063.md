# STROMSCRIPT 0.6.3 DEV · Schreibflusskorrektur

**Endgültiger Anwendungscode: `0b707ca89137cbe9885f597dafa4a81d02dc6649`.** Die unten als endgültig bezeichneten Browsermessungen und Builds wurden auf genau diesem Commit ausgeführt. Er enthält die geprüfte kanonische Skalierung aus `ddbfaa8`, den gemessenen Worker-Speicherpfad und die Integration von PR #3 (Merge `cd053aa`). Der Anwendungscode blieb bei dieser CI-Integration unverändert. Laufzeitintegration und neue Produktfunktionen bleiben zurückgestellt.

[Web](https://larseickstaedt.de/Stromscript/) · [Windows x64](https://github.com/StromschlagProductions/Stromscript/releases/download/v0.6.3-DEV/STROMSCRIPT-v0.6.3-DEV-Windows-x64.zip) · [Ursachen, Verfahren, Umgebung und Grenzen](PERFORMANCE_063.md).

## Lokaler Vorher-/Nachher-Vergleich

Alle Werte in Millisekunden. Acht echte Zeichen mit insgesamt640 ms absichtlichem Tastenabstand, jeweils Anfang/Mitte/Ende × Drive getrennt/verbunden/Upload gehalten. P95 wird nach derselben Nächster-Rang-Methode über die72 Zeichen jeder Tabellenzeile berechnet. Der Zwei-Frame-Indikator ist eine konservative Näherung der Darstellungsreaktion, keine physische Hardwaremessung.

| Dokument / Ansicht | Wort vorher | Wort endgültig | Darstellung P95 vorher → endgültig |
| --- | ---: | ---: | ---: |
| Kurz (2 Seiten) · Seitenansicht | 690–717 | 674–717 | 27 → 30 |
| Kurz (2 Seiten) · Fortlaufend | 690–785 | 673–736 | 30 → 31 |
| 131 Seiten · Seitenansicht | 3600–4665 | 737–821 | 623 → 36 |
| 131 Seiten · Fortlaufend | 1801–2018 | 724–952 | 288 → 32 |
| 224 Seiten · Seitenansicht | 8085–9432 | 795–1062 | 1349 → 56 |
| 224 Seiten · Fortlaufend | 3905–5352 | 785–963 | 731 → 40 |

**54/54 funktionale Abläufe bestanden:** Zeichen, sämtliche Absatzattribute/Markierungen/IDs und logische Cursorpositionen stimmen exakt, die Schreibstelle bleibt sichtbar und vollständiges Undo kehrt zum ursprünglichen Dokument und Cursor zurück. Über alle432 Zeichen beträgt P95 39 ms, das längste Zeichen118 ms.

**Ein lokaler Zeitfall überschreitet das dokumentierte GitHub-Runner-Budget:**224 Seiten, Seitenansicht, Drive verbunden, Mitte; Ereigniswartezeit102 ms gegenüber100 ms. Somit53/54 lokale Fälle innerhalb sämtlicher Zeitgrenzen. Dieser Ausreißer wird weder entfernt noch durch gelockerte Grenzen grün gerechnet. Der spezifische224-Seiten-Seitenwert steht separat in der Tabelle. Für die Veröffentlichung muss zusätzlich das vollständige Raster auf dem vorgesehenen GitHub-Runner bestehen; der kleinere PR-Vektor enthält den Zustand „verbunden ohne gehaltenen Upload“ nicht.

[Rohwerte vorher](performance063/browser-before.json) · [endgültig](performance063/browser-after.json) · [vollständige Grenzauswertung](performance063/browser-budget.md).

Zusätzlich neun224-Seiten-Fälle bei200% Skriptzoom und drei aufgezeichnete Maus-/Schreibabläufe bei25/50/75% des Dokuments, mit gehaltener Drive-Übertragung und realer lokaler Sicherung während des Wortes: alle funktionalen Prüfungen und Budgets bestanden. Für diese drei Abläufe beträgt P95 68 ms; die Sicherung muss nachweislich vor dem letzten Zeichen beendet sein. Gespeicherte IDs, Importmetadaten und aktuelle Drive-Datei werden nach Neustart wiederhergestellt. Die gezielten Langtests prüfen zusätzlich Löschen, Grenzen, Undo/Redo und exakte Dokumentpräfixe bei Unicode-/IME-Historienschritten.

[200%-Rohwerte](performance063/browser-zoom200.json) · [Maus-/Sicherungswerte](performance063/browser-mouse-workflow.json) · [zugehörige Grenzen](performance063/browser-mouse-budget.md).

Die aus echten Screencasts erzeugten Sequenzen wurden anhand ihrer Bildfolge geprüft. Im Vorhermaterial springt die Darstellung beim Wort von Seite113 zu92. Im endgültigen Material wachsen die Zeichen an derselben Schreibstelle. Die absichtliche Navigation vor der Cursorplatzierung und spätere Enter-/Tab-Befehle sind von der Worteingabe getrennt.

[224 Seiten vorher](bilder063/224-Seiten-vorher.mp4) · [endgültig](bilder063/224-Seiten-nachher.mp4) · [während Übertragung](bilder063/224-Seiten-Upload-nachher.mp4) · [Maus und Sicherung25%](bilder063/224-Seiten-Maus-Schreiben-25.mp4) · [50%](bilder063/224-Seiten-Maus-Schreiben-50.mp4) · [75%](bilder063/224-Seiten-Maus-Schreiben-75.mp4).

## Integrierter PR-#3-Abgleich

Der übernommene8-Fall-Vektor wurde mit dem integrierten Messprogramm auf dem endgültigen Commit erneut ausgeführt:224 Seiten, Seiten/fortlaufend × off/upload × Mitte/Ende. Je Variante acht Fälle. Die strengere Zustandsprüfung ergänzt den alten Harness; es wird kein unveränderter alter Spec-Hash behauptet. Der erste Aufruf enthält wie das PR `retain-on-failure`; die zweite Variante deaktiviert auch dieses Tracing.

| Variante | P95 lokal | P95 GitHub-Runner |
| --- | ---: | ---: |
| Identischer PR-Aufruf | 56 ms | 38 ms |
| Alle Aufzeichnungen aus | 38 ms | 35 ms |
| Bildschirm-/CPU-Aufzeichnung an | 44 ms | 38 ms |
| Aufzeichnung und Sicherung während des Wortes | 49 ms | 38 ms |

**32/32 Fälle je Umgebung, alle Grenzen bestanden.** [Originaltabellen und lokale Rohdaten](performance063/pr3-0b707ca/) · [unabhängiger Runner, ausdrücklich auf 0b707ca](https://github.com/StromschlagProductions/Stromscript/actions/runs/49573819323).

Der ausdrücklich angeforderte Vergleich auf `ddbfaa8` ist [separat dokumentiert](CLAUDE_ABGLEICH_063.md). Seine bestandenen Werte und ältere a77ea24-/89f4fac-Läufe gelten nicht als Nachweis für das endgültige Paket. Gefundene Zwischenfehler und Ausreißer sind im Ursachenbericht samt Rohdaten erhalten.

## Gemeinsame Grenzen und offener Undo-Fall

PR #3 ist übernommen. PR und Release verwenden ausschließlich `ci/performance/budgets.json`; seine numerischen Werte wurden nicht verändert. Messprogramme schreiben komplette Daten vor der separaten Bewertung. Die Auswertung weist unvollständige Dateien, fehlende exakte Funktionsnachweise und einen abweichenden Quell-Commit ab. Zwölf Node-Prüfungen sichern Konfiguration und Auswertung ab. Ein kontrollierter Gegentest mit einer temporär strengeren Testkopie löst einen Fehler aus, während die komplette54er-Messdatei bytegleich erhalten bleibt: [Nachweis](performance063/gate-retention-proof.json).

Die Vier-Schritt-Annahme des alten Web-Harness ist widerlegt: Die neue reale Tastaturprüfung erzeugt bei650 ms Abstand mehr als vier legitime Undo-Gruppen und prüft jeden Undo-/Redo-Zustand gegen exakte formatierte Dokumentpräfixe. Das Zeitraster darf ausschließlich strikt frühere aufgezeichnete Dokumentzustände erreichen; unbeteiligte Absätze, Markierungen und IDs müssen unverändert bleiben. Native Undo-Versuche sind durch die tatsächlich verfügbare Historie und deren Ausgangspunkt begrenzt. Es werden keine unbekannten Zustände durch großzügigere Versuchsanzahlen übergangen.

[Integrationsprüfung, kontrollierter Nachweis-Branch #4 und Abgrenzung zu #2](PR3_INTEGRATION_063.md) · [Unterschiede PR-/Release-Abdeckung](TESTING.md).

## Gebauter Client und Offline-Betrieb

Der lokal gebaute Client besteht die vollständige Produktionsprüfung, einschließlich weißer A4-Rechtecke und voller Zwischenräume in beiden Profilen bei100/125/150/200%, Fenster-/Navigatoränderungen, unveränderter PDF-Projektion und tatsächlicher Tastatur-/Mausbearbeitung an drei mittleren Stellen eines224-seitigen Dokuments. Branding, gebündelte Schriften und das helle Design bleiben unverändert. Die finale öffentliche Auslieferung wird zusätzlich anhand des erwarteten Asset-Hashes geprüft.

Der neue Worker wird regulär mitgebaut und von der bestehenden Offline-Vorhaltung erfasst. Nach Offline-Neuladen sind Schreiben, bestätigte lokale Sicherung und erneutes Offline-Neuladen erfolgreich; gültige Projekt-ID und mehr als1MiB synthetische Importmetadaten bleiben erhalten. [Protokoll](performance063/production-offline.json) · [Aufnahme](bilder063/Offline-Worker-Web.png).

## Windows und Bereitstellung

Veröffentlicht als [0.6.3 DEV](https://github.com/StromschlagProductions/Stromscript/releases/tag/v0.6.3-DEV), Tag und geprüfter Build zeigen exakt auf `0b707ca89137cbe9885f597dafa4a81d02dc6649`. Alle nachstehenden aktuellen Läufe verwenden diesen Quellstand:

| Lauf | Ergebnis |
| --- | --- |
| [Integrierte PR-Prüfungen49573812430](https://github.com/StromschlagProductions/Stromscript/actions/runs/49573812430) |188 Browserfälle,50 Qt-Tests,12 Node-Prüfungen,8 Web- und6 native Latenzfälle bestanden; rein prüfend ohne echte Secrets oder Deployment |
| [Aufzeichnungs-/Sicherungskontrollen49573819323](https://github.com/StromschlagProductions/Stromscript/actions/runs/49573819323) |32/32 Fälle und alle gemeinsamen Grenzen bestanden |
| [Web-Release49576435908](https://github.com/StromschlagProductions/Stromscript/actions/runs/49576435908) |188 Browserfälle,12 Node-Prüfungen,54/54 Runner-Latenzfälle, Deployment und öffentliche Prüfung bestanden |
| [Windows-Release49573826126](https://github.com/StromschlagProductions/Stromscript/actions/runs/49573826126) |50 Qt-Tests, Vergleich auf demselben Runner,6/6 aktuelle native Fälle, portabler Start und tatsächliche UI-/DPI-Aufnahmen bestanden |

Das vollständige Runner-Webraster erreicht P95 **31 ms**, längstes Zeichen **39 ms**; alle Fälle innerhalb der unveränderten Definition. Der einzelne lokale102-ms-Warteausreißer bleibt trotzdem oben dokumentiert. [Runner-Rohdaten](performance063/runner-browser-after.json) · [Grenzauswertung](performance063/runner-browser-budget.md).

Windows Server2022/Qt6.8.3/MSVC,284 kanonische Skriptseiten: fortlaufend vorher9612–10821 ms, aktuell779–881 ms; paginiert aktuell749–999 ms pro acht Zeichen einschließlich640 ms Tastenabstand und Fenster-Grabs. Aktueller P95 **39 ms**, längstes Zeichen **40 ms**. Alle sechs aktuellen Fälle bestätigen exakten Text, Original-JSON, Undo-Cursor, Fokus und sichtbare Schreibstelle. Der Vorherlauf ist eine historische Diagnose; seine Funktionsfelder werden nicht als aktueller Erfolgsnachweis ausgegeben. [Vorher](performance063/windows-native-before.json) · [aktuell](performance063/windows-native-after.json) · [Auswertung](performance063/windows-budget.md).

Die paketierte EXE wurde tatsächlich unter Windows-Hell-/Dunkelmodus sowie mit Qt-Geräteskalierung125/150/200% gestartet. Alle70 vergleichbaren Anwendungsbilder sind zwischen den Systemmodi pixelgleich; nur die Desktopaufnahme zeigt die erwarteten Systemunterschiede. Die Bildreihen und die Verwaltungsfenster wurden visuell kontrolliert. Auswahl des unveröffentlichten Zwischenstands oder Linux-Aufnahmen wurden nicht als Windows-Paketnachweis verwendet. [Editor im Dunkelmodus](bilder063/Windows-Dark-Editor.png) · [Rollen](bilder063/Windows-Light-Rollen.png) · [Titelblatt](bilder063/Windows-Dark-Titelblatt.png) · [Koordination](bilder063/Windows-Light-Koordination.png) · [Desktop](bilder063/Windows-Dark-Bildschirm.png) · [Bildpaarvergleich](performance063/windows-appearance-comparison.json). Alle461 synthetischen Nachweisdateien stehen am Release.

Die öffentliche Web-Prüfung bestätigte HTTP200, den erwarteten ausgelieferten Einstieg **`/Stromscript/assets/main-Be_aaqIU.js`**, beide Layoutprofile und alle vier Zoomstufen. Sie schreibt an25/50/75% eines224-seitigen Dokuments tatsächlich per Maus und Tastatur und prüft Undo sowie Fokus/Sichtbarkeit. [Öffentliches Protokoll](performance063/public-evidence.json) · [mittlere Schreibstelle](bilder063/Web-Live-Langskript-0.5.png) · [200%-Übergang](bilder063/Web-Live-Seiten-classic-Zoom200-Seite4.png).

Das veröffentlichte ZIP wurde nach Sichtkontrolle anonym erneut geladen: HTTP200, **14,260,207 Bytes**, bytegleich, alle CRCs korrekt, x64-EXE und37 Laufzeit-/Lizenzdateien bestätigt. SHA-256: `8e0003ebb73d8ad4419f7eea770f35d8dcad0eda13ae5b7e20586f2c4ae73944`. [Paketprüfung](performance063/windows-package-evidence.json) · [anonymer Download](performance063/anonymous-download-evidence.json).

## Ergänzende native Diagnose

Frischer Linux-Offscreen-Lauf auf dem Abschlussstand: fortlaufend783–815 ms, paginiert773–953 ms für acht Zeichen auf284 nativen Seiten; sämtliche Tasten/Befehle höchstens50 ms. Alle sechs Fälle und die gemeinsame Auswertung bestanden, einschließlich vollständigem Original-JSON und exaktem Undo-Cursor. Der historische fortlaufende Vorherlauf lag bei6975–7191 ms. Der alte paginierte Lauf brach durch den dokumentierten Qt-Zeilenfehler ab und liefert keinen gültigen Vorherwert. Linux-Werte werden nicht als Windows-Paketnachweis ausgegeben.

[Linux vorher](performance063/linux-native-before.json) · [nachher](performance063/linux-native-after.json) · [Abgleich des ergänzenden Patches](CLAUDE_ABGLEICH_063.md).

## Persönliche Abnahme und Grenzen

In den geprüften Bildfolgen und Messfällen ist kein Buchstabenstau sichtbar. Einzelne konservative Darstellungswerte bis118 ms bleiben dokumentiert. Der einzelne lokale102 ms-Wartewert bleibt als Grenze offen und ist oben samt Rohdaten ausgewiesen. Die CI-Grenzen verhindern schwere Rückschritte; sie garantieren kein subjektiv verzögerungsfreies Schreiben auf jeder Hardware. Browser-/GPU-Konfigurationen, sehr große Grafiken oder Importdaten deutlich oberhalb1MiB und individuelle Eingabegeräte können andere Ergebnisse liefern. Erstes Öffnen, Schriftwechsel und PDF-/Vollumbruch bleiben umfangreiche Operationen.

Private Google-Anmeldung, das private CALVARIA-Original, iPad, physische Windows-Monitor-/DPI-Wechsel und das tatsächliche Schreibgefühl am persönlichen Arbeitsplatz bleiben persönliche Abnahme. Simulierte Dienste werden nicht als private Google-Abnahme ausgegeben. Kein privater Text oder Zugangstoken ist Bestandteil der Nachweise. Nach dieser Korrektur keine weiteren Funktionen bis zur persönlichen Schreibabnahme.
