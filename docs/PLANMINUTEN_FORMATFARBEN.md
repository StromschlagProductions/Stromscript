# Geplante Ideen in Minuten und Formatfarben-Presets

Die geplante Position eines Gedankens wird bei vorhandener Planungszielzeit als „Geplant bei ca. 17:00 min (Planungszielzeit)“ gezeigt. Ohne Zielzeit verwendet die Anzeige die gültige positive aktuelle Skriptschätzung und nennt ausdrücklich „nach aktueller Skriptschätzung“. Fehlt diese Zeitbasis, bleibt die relative Prozentangabe. Rückmeldung beim Ziehen, nach dem Ablegen, am Punkt und im Ideenpool verwendet dieselbe Darstellung.

Gespeichert bleibt der bestehende Anteil zwischen Anfang und Ende (`plan.at`). Eine geänderte Zielzeit oder Skriptschätzung rechnet nur die Anzeige neu; sie macht aus dem Punkt keine feste Zeitmarke und verändert keine Gedanken, IDs oder Skriptspielzeit. Die bestehende Prozent-Direkteingabe ohne Zielzeit und die bisherigen Tastaturschritte bleiben erhalten. Die Minutenberechnung verwendet dieselbe revisionsgebundene Analyse wie die vorhandene Zeitleiste, keinen zweiten Rechenkern. Eine unsichtbare Ideenliste hält dafür keinen zusätzlichen Bedarf am optionalen Laufzeitworker offen.

## Ansicht → Formatfarben

Es gibt genau vier Farbsätze: **Standard**, **Monochrom**, **Custom 1** und **Custom 2**. Monochrom trägt den Tooltip „Alle Skriptelemente schwarz darstellen.“ Standard nutzt die bisherigen konkreten Standardwerte. Zum Anpassen einen Custom-Satz wählen; Änderungen werden automatisch gespeichert. Standard und Monochrom sind feste Sätze, die beide eigenen Sätze erhalten.

**Die Farbsätze gehören zum jeweiligen Projekt.** Dies setzt den bereits vorhandenen projektbezogenen Farbweg fort: Die aktive Palette liegt weiterhin in `project.layout.colors` und wirkt unverändert auf Editor, PDF und Druck. Die zwei Custom-Sätze reisen mit der Projektdatei, lokaler Sicherung und den bestehenden Drive-/Wiederöffnungswegen. Es gibt keine zusätzliche globale Gerätepalette und keinen Preset-Dateiverwaltungsdialog. Ein anderes Projekt erhält seine eigenen Farben und Custom-Sätze.

Solange noch kein Presetbestand existiert, wird Custom 1 aus allen vorhandenen individuellen Farbwerten abgeleitet. Erst die erste bewusste Auswahl oder Bearbeitung sichert diesen Bestand, bevor die aktive Palette ersetzt wird; bloßes Öffnen des Dialogs ändert das Projekt nicht. Auch zusätzliche unbekannte Farbeinträge bleiben in dieser Sicherung erhalten. Die Sicherung enthält auch die aktuell wirksamen Standardwerte der übrigen Elemente, damit ein Custom-Satz eine vollständige Palette ist. Custom 2 beginnt mit Standard. Anschließend bleiben beide Sätze beim Umschalten unabhängig erhalten.

Monochrom umfasst auch die automatisch erzeugte Szenenbesetzung. Deren bisheriger Standardblauton bleibt in Standard und bisherigen Projektfarben erhalten. Der zusätzliche Farbkanal `cast` wird im bestehenden Farbwörterbuch geführt, ohne Schrift, Geometrie, Pagination oder Berichtsinhalte zu ändern. Individuelle Rollenfarben und die Hintergrundmarkierungen der Übersicht/Sprecher-PDFs bleiben eigenständige Funktionen; die normale gelbe Sprecher-PDF-Markierung wird nicht ersetzt.

## Begrenzte Laufzeituntersuchung B29

Synthetische Umordnungen prüfen unveränderte Block-/Rollen-IDs, Inhalte, Szenenzuordnung, explizite Zeitangaben/Pausen/Überlappungen, Analysezuordnung, Undo/Redo und Wiederöffnen. In allen sechs Reihenfolgen dreier vollständiger Szenen bleibt die normale Gesamtdauer 285 s, im unveränderten Basiskern 324,85 s. Die drei normalen Szenenbeiträge bleiben 85/55/145 s. Die expliziten 20-s-/30-s-/5-s-Angaben und ihre sequenzielle/überlappende Zuordnung bleiben erhalten.

Eine Ende-Markierung schneidet weiterhin die späteren Szenen als Nachspann ab. Im synthetischen Beispiel zählt die Ausgangsreihenfolge 140 s; mit der Ende-Szene zuerst werden 55 s gezählt, mit ihr zuletzt 285 s. Inhalte und einzelne Szenendauern sind dabei dieselben, die berücksichtigte Szenenmenge ist eine andere. Dies ist ein belegter Mechanismus, **kein Nachweis der Ursache des ursprünglichen Anwenderfalls**.

Der Basiskern erzeugt zwischen Szenen Übergangszeiten; die erste Szene hat keinen vorangehenden Szenenabstand. Dadurch können sich abgeleitete implizite Atmo-Spannen und die anschließende Skalierung einzelner Ereignisse beim Wechsel der ersten Szene unterscheiden. Diese abgeleiteten Einzelspannen sind von den expliziten Autorenangaben und der stabilen normalen Gesamtdauer zu unterscheiden. Die Untersuchung änderte weder diese Regel noch den bestätigten Rechenkern, `hoerspieltempo/1`, Modellparameter oder Ende-/Nachspannregel.

Die ursprüngliche Datei/Reihenfolge und gesicherten Vorher-/Nachherwerte fehlen. 114 Minuten wurden weder als Sollwert noch als Fehlerwert verwendet. Bisher ist kein begrenzt behebbarer Gesamtzeitfehler reproduziert; eine spätere fachliche Untersuchung weiterer Zeitbeziehungen bleibt getrennt. Dies hält die Lieferung von Minutenanzeige und Farb-Presets nicht auf.

Aktueller Qualifikations-/Lieferstatus: [Lieferbericht](RESULT_20261220_B30_I28_B29_WEB.md).
