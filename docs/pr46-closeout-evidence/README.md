# PR46 – begrenzte technische Nachweise

Programm unverändert `7af744ffa6c6e71c1293b42eb61a71a686d8c1f5`. Die bestätigte Berechnungsgrundlage wird nicht untersucht oder verändert.

- `original-failure.json`: exakt27 geänderte X-Koordinaten des ursprünglichen fehlgeschlagenen Chromium-Vergleichs, jede−55px. Quelle: Job155744067938/Lauf50474920590. Zugleich ausdrücklicher Nicht-Messstatus der danach übersprungenen Web-Schreibprüfung.
- `centering.json`: einmaliger kontrollierter lesender ResizeObserver-Trace am Originalprogramm. Stylesheet bleibt durchgehend aktiviert; Zoom150 meldet schon vor Zentrierung `ready`. Der vorhandene Zentrierungs-Callback setzt exakt55px horizontalen Scrollweg; Blattgröße bleibt gleich. `centered-150.png` zeigt das tatsächliche synthetische Dokument danach.
- `centering-probe.mjs`: reproduzierbarer lesender Ablauf. Nach installiertem `web/node_modules` den üblichen Devserver auf Port5194 starten (`cd web` und `npm run dev -- --host 127.0.0.1 --port 5194`); anschließend vom Projektwurzelverzeichnis `CHROMIUM_PATH=/usr/bin/chromium node docs/pr46-closeout-evidence/centering-probe.mjs`. Ausgabe im ignorierten `work/pr46-centering`. Der Probeaufruf prüft vorher unveränderte Produktdateien. Er ersetzt keine Schärfe-/Leistungsprüfung und verändert keine CSS-/Renderingregel.
- `native-provenance.json`, `real-clipboard.json`, `process-restart.json`: ausgewählte Originalmetadaten des tatsächlichen Windows-Pakets; Quelle/EXE-Hash gegen die verifizierte ZIP geprüft. Die native Originalaufnahme wurde tatsächlich angesehen. Fester Nachweiscommit: `a0c117b07bb6c017bc0fc7d802570263557c74bb`, Pfad `docs/audit33-media/package-50474920590`.
- `windows-writing/`: alle sechs Originalmessdateien und Budgetberichte des tatsächlich gebauten Windows-Pakets. Quelle/Abschlussstatus, vier Fälle pro Zoom, aktive Spielzeit und50 sichtbare Gedanken geprüft; unveränderten gemeinsamen Budgetauswerter unabhängig erneut erfolgreich angewandt. Kein Ersatz der ursprünglich fehlenden54-Fall-Webmessung.

Die ehemalige fehlgeschlagene Aufnahme wurde nicht hochgeladen; eine neu erzeugte Aufnahme wird nicht als nachträglich vorhandenes Original ausgegeben. Keine bloßen Wiederholungserfolge als Ursachenbeweis. Nur synthetische Dokumente.

- `original-writing-artifact.json`: altes134-Byte-Artefakt tatsächlich geöffnet; ausschließlich `budget.md` mit0Bytes, keine Messdatei.
- `browser-original-writing/`: neue tatsächliche vollständige54-Fall-/432-Zeichen-Messung, Lauf50480440689. Quellkennung7af744ff, Abschlussstatus, alle54Fälle, unveränderte8er-Tastaturfolge/80-ms-Abstände und Typ-/Undo-/Cursornachweise unabhängig kontrolliert; ursprünglichen Budgetauswerter erneut erfolgreich angewandt. Die neue Messung ersetzt keine Originaldatei des alten fehlgeschlagenen Laufs, sondern schließt dessen fehlenden Nachweis getrennt.

- `browser-built-writing/`: zusätzliche sechs tatsächliche gebaute Browserzooms,32Fälle/256Zeichen,224Seiten/50sichtbare Gedanken, Spielzeit aktiv; bei125/150 auch simulierter laufender Upload. Alle Originalmessdateien und Budgetberichte samt unabhängiger erneuter Auswertung erhalten.
- `unchanged-product-and-assertions.json`: Git-Objektgleichheit für Anwendung, gesamte gemeinsame Fachmodule einschließlich bestätigter Kalibrierung, Fonts, Webressourcen, Desktop und Leistungsinstrumente; Assertionstext des Shelltests vor/nach der reinen Synchronisierungskorrektur identisch.
- `native-k1-origin-summary.json`, `native-pdf-summary.json`: geprüfte ursprüngliche harte K1-Herkünfte und zwölf erfolgreiche unabhängige PDF-Vergleiche mit ursprünglicher0,4-pt-Grenze. Keine neuen Modell-/Kalibrierungsnachweise daraus abgeleitet.


## Positiver Abschluss

- `qualification-final.json`: erfolgreicher Gesamtlauf50485041009, alle tatsächlichen Job-/Schrittzustände und Artefaktdigests. Werkzeugeba3d568, unverändertes Programm7af744ff.
- `qualification-browser-final.json`: vollständigeMatrix657bestanden/139bedingt ausgenommen/0Fehler und alle zusätzlichen positiven Offline-/Rückfallgruppen.
- `original-assertions-and-timeouts.json`: sämtliche ursprünglichen Expect-Zeilen weiterhin in ursprünglicher Reihenfolge, Speicherrennen weiterhin120s, gesamtePagination-Testdatei bytegleich.
- `secondary-failures/` und `secondary-controlled/`: originale negativeWebKit-Kontexte getrennt von tatsächlichem kontrolliertem Import-/Ownerwechsel. Der einzelne30-s-Timeout ist in seiner Ursache ungeklärt; keine nachträgliche grüne Ursachenbehauptung.
- `public-web/`: tatsächlich nach Veröffentlichung abgerufeneHTTPS-Fassung7af744ff, JSON, synthetischeScreenshots/PDFs, öffentlichePapierstart-/Menübelege.
- `public-release/release-publication.json`: tatsächlicher anonymerZIP-Rückdownload, CRC, vollständigesManifest und frischeExtraktion, unveränderteZIP-/EXE-Hashes, tatsächlicheDownloadlinks.
- `provenance.json`: SHA-256-Ledger aller hier dauerhaft abgelegtenBelege außer demLedger selbst; getrennteQuell-/Werkzeugkennung und originaleArtefaktmetadaten.

Die ursprünglichen rotenLäufe50474920590/50480440689/50484847989 bleiben rot. Keine neueAnwendung gebaut, keine fachlicheGrundlage geändert, kein Main-Merge. Die Bytegleichheit erlaubt die explizit beauftragte Wiederverwendung des originalen tatsächlichWindows-geprüften Pakets.
