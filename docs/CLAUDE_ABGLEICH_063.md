# Abgleich der ergänzenden Patchprüfung

Prüfgrundlage: vom Anwender bereitgestellte Datei `Stromscript-Tipplatenz-Ergaenzung.patch`, SHA-256 `ce5dffc1eea0197b287a6dd39051c0d030cc1ecb10d3a044ff9942e84aa078b2`. Die Datei wurde gelesen und mit der laufenden Lösung verglichen, **nicht pauschal angewendet**. Sie enthält vier Quelldatei-Diffs, keine Messwerte oder eigenständigen Reproduktionsdaten.

| Ergänzung | Abgleich mit 0.6.3 |
| --- | --- |
| `Editor::paintEvent`: Snapshot/Analysis nach Dokumentrevision wiederverwenden | Bereits durch den gemeinsamen Snapshot-/Analyse-Cache für Paint und Oberflächenstatus umgesetzt. Metadaten und Sprecherzuordnung werden ebenfalls berücksichtigt. Kein zweiter paralleler Cache übernommen. |
| `wordCount`/`speechTime`: einmalig erzeugte Suchmuster | Bereits feste Muster und ein begrenzter, je Thread eigener Cache für unveränderte Textmetriken. Keine zweite Implementierung übernommen. |
| `paginate`: keine ungültige `QTextLine` bei noch nicht gesetzten Absätzen lesen | Der eigene synthetische Vorherlauf reproduzierte bereits einen Absturz in `QTextLine::y`. Die laufende Korrektur erzwingt vor Zeilenabfragen das aktuelle Blocklayout, prüft Layout/Zeilenzahl und gültige Handles. Claudes reiner Indexschutz wird deshalb nicht zusätzlich darübergelegt. |
| Web-Dekorationen je unverändertem ProseMirror-Dokument wiederverwenden | Bereits als Pluginzustand mit gemappten Dekorationen und gemeinsamem Knotenindex umgesetzt; reine Cursorbewegungen serialisieren/analysieren den Inhalt nicht. Kein zusätzlicher WeakMap-Dekorationscache übernommen. |

Zusätzlich teilen native Besetzungsaufbereitung, Neuzeichnen und Status dieselbe Analyse. Eine ausschließlich durch Umbruchgeometrie geänderte Qt-Revision verwirft den semantischen Cache nicht. Die kontinuierliche Seitenprojektion des Navigators läuft nach Eingaben auf einem getrennten Thread; ausschließlich fertige Seiten-/Zeilenwerte werden nach Prüfung von Editor, Generation, Dokumentrevision, Profil und Layout übernommen. Das workerinterne QTextDocument wird nicht zwischen Threads verschoben.

## Messabgleich des gemeldeten Rückschritts

Der Anwender hat anschließend Claudes Werte aus PR #3 übermittelt: `89f4fac`, 224 Seiten, Seitenansicht, GitHub etwa265ms/Zeichen und lokal430–570ms/Zeichen; Vergleich `a77ea24` etwa50ms, fortlaufend etwa35ms. Lokal sei zusätzlich Undo fehlgeschlagen. Ein weiteres eigenständiges Berichtsdokument liegt nicht vor; diese konkreten Messdaten sind jetzt berücksichtigt.

Der Rückschritt wurde auch im eigenen Kontrolllauf nach mehreren Dokument-/Ansichtswechseln reproduziert: etwa3s für acht Zeichen auf `89f4fac`. Die Bereitstellung dieses Stands wurde abgebrochen. Der vorherige CSS-zoom-Ansatz `a77ea24` war zwar schneller, veränderte im CI aber Seitenübergänge und wurde ebenfalls nicht veröffentlicht.

Geprüfter Anwendungscode ist **`ddbfaa842154eca4578e1414412cb675a7636c91`**. Das unveränderte PR-#3-Raster aus `6de92ee6ffe9f373d1110983d0032d4d99d22ae4` (Spec-SHA256 `15663266e7c4c5467814d9859f6969966999521636d1401561c6a4b3e02ae49d`) wurde lokal und auf GitHub wiederholt: 224 Seiten, Seiten/fortlaufend × Drive getrennt/gehaltener Upload × Mitte/Ende. Je Variante acht Fälle, acht echte Zeichen mit80ms Abstand. Der erste Aufruf entspricht exakt dem PR einschließlich Playwright `retain-on-failure`; die zweite Variante deaktiviert zusätzlich dieses Tracing.

| Variante | P95 lokal | P95 GitHub |
| --- | ---: | ---: |
| Identischer PR-Aufruf | 49ms | 29ms |
| Alle Aufzeichnungen aus | 41ms | 30ms |
| Bildschirm-/CPU-Aufzeichnung an | 44ms | 33ms |
| Aufzeichnung und Sicherung während des Wortes | 62ms | 55ms |

Die lokalen Werte werden aus den beigefügten Originaltabellen abgelesen; alle32 Fälle pro Umgebung bestanden die Grenzen und exakte Text-/Cursor-/Undo-Prüfungen. Kein Erfolg eines älteren Anwendungscodes wird dem endgültigen Build zugerechnet.

[Originaltabellen und lokale Rohdaten](performance063/pr3-ddbfaa8/) · [Mitteilung an Claude in PR #3](https://github.com/StromschlagProductions/Stromscript/pull/3#issuecomment-7737849981).

[Erster unabhängiger Runnerlauf](https://github.com/StromschlagProductions/Stromscript/actions/runs/49558913994): alle Messungen und Budgets erfolgreich, der nachgelagerte Videoexport scheiterte am fehlenden `ffmpeg` (ENOENT). Der rote Gesamtstatus wird nicht als vollständig grüner Build ausgegeben. Die Build-Abhängigkeit wird explizit installiert; der endgültige Release durchläuft anschließend sämtliche Prüfungen erneut. P95 und Bestehensgrenzen allein ersetzen die persönliche Schreibabnahme nicht.


## Integrierter Abschlussstand

PR #3 (`e7981e4`) ist mit `cd053aa` auf main zusammengeführt; Abschlussstand `0b707ca89137cbe9885f597dafa4a81d02dc6649` ergänzt die verbindliche Quellstandprüfung. Die numerischen Grenzen sind unverändert. Frische PR-Prüfungen: [49573812430](https://github.com/StromschlagProductions/Stromscript/actions/runs/49573812430), einschließlich188 Browserfällen,50 Qt-Tests und beiden Latenzrastern. Frischer32-Fälle-Vergleich: [49573819323](https://github.com/StromschlagProductions/Stromscript/actions/runs/49573819323). Diese aktuellen Nachweise ersetzen die historischen Vergleiche für die endgültige Bereitstellung. [Abschlussbericht mit einzelnem lokalen102ms-Warteausreißer](ERGEBNIS_063.md) · [Prüfung und Löschung des reinen Nachweis-Branches #4](PR3_INTEGRATION_063.md).
