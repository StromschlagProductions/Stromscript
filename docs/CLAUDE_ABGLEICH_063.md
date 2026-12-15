# Abgleich der ergänzenden Patchprüfung

Prüfgrundlage: vom Anwender bereitgestellte Datei `Stromscript-Tipplatenz-Ergaenzung.patch`, SHA-256 `ce5dffc1eea0197b287a6dd39051c0d030cc1ecb10d3a044ff9942e84aa078b2`. Die Datei wurde gelesen und mit der laufenden Lösung verglichen, **nicht pauschal angewendet**. Sie enthält vier Quelldatei-Diffs, keine Messwerte oder eigenständigen Reproduktionsdaten.

| Ergänzung | Abgleich mit 0.6.3 |
| --- | --- |
| `Editor::paintEvent`: Snapshot/Analysis nach Dokumentrevision wiederverwenden | Bereits durch den gemeinsamen Snapshot-/Analyse-Cache für Paint und Oberflächenstatus umgesetzt. Metadaten und Sprecherzuordnung werden ebenfalls berücksichtigt. Kein zweiter paralleler Cache übernommen. |
| `wordCount`/`speechTime`: einmalig erzeugte Suchmuster | Bereits feste Muster und ein begrenzter, je Thread eigener Cache für unveränderte Textmetriken. Keine zweite Implementierung übernommen. |
| `paginate`: keine ungültige `QTextLine` bei noch nicht gesetzten Absätzen lesen | Der eigene synthetische Vorherlauf reproduzierte bereits einen Absturz in `QTextLine::y`. Die laufende Korrektur erzwingt vor Zeilenabfragen das aktuelle Blocklayout, prüft Layout/Zeilenzahl und gültige Handles. Claudes reiner Indexschutz wird deshalb nicht zusätzlich darübergelegt. |
| Web-Dekorationen je unverändertem ProseMirror-Dokument wiederverwenden | Bereits als Pluginzustand mit gemappten Dekorationen und gemeinsamem Knotenindex umgesetzt; reine Cursorbewegungen serialisieren/analysieren den Inhalt nicht. Kein zusätzlicher WeakMap-Dekorationscache übernommen. |

Zusätzlich teilen native Besetzungsaufbereitung, Neuzeichnen und Status dieselbe Analyse. Eine ausschließlich durch Umbruchgeometrie geänderte Qt-Revision verwirft den semantischen Cache nicht. Die kontinuierliche Seitenprojektion des Navigators läuft nach Eingaben auf einem getrennten Thread; ausschließlich fertige Seiten-/Zeilenwerte werden nach Prüfung von Editor, Generation, Dokumentrevision, Profil und Layout übernommen. Das workerinterne QTextDocument wird nicht zwischen Threads verschoben.

Ein **separater Messbericht von Claude liegt bisher nicht vor**. Seine konkreten Messzahlen und gegebenenfalls davon abweichende Absturzreproduktion konnten deshalb nicht unabhängig abgeglichen werden. Diese Grenze bleibt ausdrücklich offen; die eigenen Messungen und Regressionen sind in [PERFORMANCE_063.md](PERFORMANCE_063.md) und [ERGEBNIS_063.md](ERGEBNIS_063.md) dokumentiert.
