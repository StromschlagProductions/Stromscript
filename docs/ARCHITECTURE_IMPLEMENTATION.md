# Umsetzung I21 · laufender Arbeitsstand

Dieser Branch ist eine unveröffentlichte Testentwicklung, keine Produktfreigabe. Der vollständige Implementierungsauftrag läuft weiter. main, Qt und produktive Auslieferung bleiben unberührt.

## Herkunft

- main: b76a215c2b844fea7a05ed007607b53a372fd9e1.
- Tauri PR #7: 1c2b177cfc4630cd7eca0bd84bd5a09782eeba82, in diesen isolierten Branch übernommen. Beim Katalogkonflikt aktuelle vollständige main-Ideen und neuer B08-Messstand erhalten; aktuelle Arbeitsregeln nicht durch historische Branchregeln ersetzt.
- Review PR #8: fefa2cfde784660182d0f2322689949976f18dc7.
- PR #2: Web-Fountainparser, Austauschfixture/-tests, Rollen-Zusatzhelfer und zugehörige Web-Folgefunktionen aus 7418c6bb5f6c8d603f58f57ec93e9bd2bbc3ac61 übernommen. Qt unverändert. Identitätsvergabe und Rename an den neuen Transaktionskern angepasst; kein fremder PR geschlossen oder nach main gemergt.

## Testzwischenstand 1 · Dokument- und Auftragskern

- Native Metadaten liegen zusammen mit dem Text im ProseMirror-Dokumentzustand. Die bestehenden synchronen Verwaltungsoberflächen verwenden explizit zu commit­tende Metadatenentwürfe. Ausgabe/Speichersnapshots sind reine Projektionen; Identitäten entstehen in Änderungen, nicht beim Serialisieren.
- Eine Rollen-Umbenennung ändert Register, Text und Rollenattribute in einem Historieneintrag. Sessionidentität und Inhaltsrevision koordinieren asynchrone Absichten; Clipboard berücksichtigt zusätzlich Aktivierung und ursprüngliche Auswahl.
- Nach einer lokalen Sicherung wird vor Drive-Übernahme erneut geprüft. Bei zwischenzeitlicher Änderung bleibt lokaler Text erhalten und die Übernahme wird abgebrochen.
- Native Speicherquittung bezieht sich auf den versandten Snapshot. Neuerer Text bleibt ungesichert. Erfolgreicher Dateiersatz und fehlgeschlagene zusätzliche Wiederherstellung erhalten unterschiedliche Meldungen.
- PDF-Auftrag friert seine Ausgabeparameter vor asynchronem Modulladen ein.

Gezielt geprüft unter Linux/Chromium: zuerst vier Kern-/Renameprüfungen, danach 15 Fälle einschließlich aller vier Architekturregressionen, bisherigem Tastatur-/Geometrie-/Kontovertrag und PR-#2-Fountainfällen bestanden. TypeScript erfolgreich. Das ist noch kein vollständiger Mehrdokument-/Lebensdauer-/Windows-/Google-Nachweis.

## Noch in Arbeit

- Persistenzmigration zu einzelnen Dokumentdatensätzen, begrenzte Warteschlange, maximale Dirty-Dauer und Freigabe geschlossenen aktiven Bestands.
- Dateizielidentität, Konkurrenzstrategie, CSP und konkrete Rechte; Desktop-OAuth/Drive.
- Änderungs-/Layoutkoordination und lineare Gruppenplanung; B07, B09–B12.
- B08-Reproduktion und strukturelle Untersuchung; Schärfe und Schreiblatenz gemeinsam, keine Abnahme durch bloß gleiche Pixel oder gleich weich gezeichnete Absätze.
- Runtimeadapter aus 97578b9 integrieren, unveränderte Kern-/Kalibrierungsbaseline; weitere große Module nur anschlussfähig erhalten.
- Veraltete Diagnose-Workflows auf fixe Quellen bringen oder entfernen, Messhelfer erhalten, keine fremden laufenden Messungen abbrechen.
- Windows-Testpaket, getrennte Web-Vorschau, Gesamtprüfungen, kanonischen BACKLOG mit tatsächlichem Ergebnis aktualisieren.

## Zusätzlicher Reproduktionsvektor B08/B09

Neuer Anwenderbefund: Nach Strg+F5 ist „Unbenannt“ zuerst aktiv; LOTTE, „erklärt“ und blaue Besetzung ändern sich beim Cursorwechsel weich/scharf. Wechsel zum langen importierten Dokument: erst grau, dann scharf. Rückkehr zum unveränderten „Unbenannt“: dauerhaft scharf. Der Test muss den Anfangszustand VOR jedem vorbereitenden Tabwechsel erfassen und Erstaktivierung mit erneuter Aktivierung vergleichen. Zusammenhang mit B09 ist zu untersuchen, nicht vorausgesetzt. Tabwechsel/Neuladen ist keine Benutzerlösung. Fehlende Arbeitsplatz-/GPU-Angaben blockieren unabhängige Umsetzung nicht. B08 bleibt ohne geeigneten Nachweis und persönliche Bestätigung offen.
