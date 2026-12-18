# Audit #33 – gemeinsame Reparatur und Auslieferung

Stand vor Schlussqualifikation, 18.12.2026. **Noch keine neue veröffentlichte Lieferung behauptet.** Produktbasis: vollständiger aktueller Browser-/Tauri-Stand `af7db361`, einschließlich sämtlicher Prüfdeltas aus PR #32 (`feebf053`). Main-Anforderungen selektiv gelesen/übernommen, keine alten Gesamtdateien zurückgeschrieben. PR #33 bleibt ungemergt; seine bestätigten Reproduktionen sind gezielt verwendet, sein Reviewbranch ist keine Produktbasis.

## K1 – bestätigter Fehler, Ursache und begrenzte Reparatur

Die auf Hash/CRC geprüfte veröffentlichte ZIP `b995f90f` reproduziert in Windows/WebView2 vor dem ersten Klick Graustufenglättung, nach Klick auf den betroffenen Absatz LCD-Glättung. [Gegenprobe und zwei begrenzte Kandidaten, 50244962945](https://github.com/StromschlagProductions/Stromscript/actions/runs/50244962945): originale bestehende `STROM_SHARP_ASSERT`-Grenze schlägt für die Basis bei DPR 1/1,25 fehl; sowohl natives `will-change:auto` als auch CSS-zoom bestehen. Frühere Gegenprobe: 50242487839. Originales Produkt/ursprünglicher Auditlauf: 50237752384.

Ursache ist die erzwungene Compositing-Ebene der transformierten Papierfläche im nativen Windows-Renderer. Gewählt ist die kleinere Ausnahme `body.native-shell #paper { will-change: auto; }`, Fachpatch `5480bde`. Die bestehende Transform-Skalierung und Browserregel bleiben bestehen. Keine GDI-Rückkehr, keine neue Schrift, keine Form-/Größenkorrektur, keine geänderte PDF-Geometrie. Wegen früherer Browser-Leistungsbefunde wird die native Regel nicht pauschal auf den Browser übertragen.

Ausgewählte unveränderte synthetische [Kandidatenaufnahmen samt Herkunft](https://github.com/StromschlagProductions/Stromscript/tree/evidence/audit33-native/docs/audit33-media/candidates-50244962945): vor erstem Klick, minimale CSS-Ausnahme vor Klick und nach Absatzklick. Diese stammen ausdrücklich aus dem alten Originalpaket plus dokumentierter Diagnose-CSS, **nicht** aus dem neuen Endpaket. Unabhängiger schwarzer Glyphenausschnitt oberhalb der roten Rechtschreibunterstreichung: mittleres |R−B| 0,000 → 28,302 → 28,302. Der Messstreifen zeigt unveränderte schwarze Originalglyphen; farbige Unterstreichungen dürfen kein falsches LCD-Ergebnis erzeugen.

Verbindliche Paketabnahme ist nun in Qualifikations- und Veröffentlichungsworkflow aktiviert: `STROM_SHARP_ASSERT=1`, tatsächlich sichtbare Originalglyphen vor Klick, nach Cursor-/Absatz-/Tabwechsel und Rückkehr; Skriptzoom 125/150 %, Windows-Skalierung 100/125/150 %, Neuanlage und echter Dateiimport, sechs Kombinationen. Zusätzlich zur unveränderten ursprünglichen regionalen Farbkante werden schwarze Glyphenbänder ohne Unterstreichungen geprüft. Artefakte enthalten Original-PNG, tatsächlichen sichtbaren Ausschnitt, Schrift-/Transformregeln, DPR, Programmquelle und EXE-SHA256. Keine reine Log-Diagnose und keine abgeschwächte Grenze.

Zwischenpaket `ec5d3e3`, Lauf 50244961310: sämtliche sechs Windows-Schärfefälle plus K4 bestanden, ebenso unabhängige B17-Bildschirm-/PDF-Prüfung. Ein alter Vertrag in `common-renderer.spec.ts` verlangte noch `will-change:transform` auch nativ und scheiterte ausschließlich daran. Diese Implementierungserwartung ist auf die beauftragte native Ausnahme angepasst; Originalfont-Hash, vier echte Fonts, 16 CSS-px = 12 pt, Glyphen-/Auswahl-/PDF-Maße und Schreibgrenzen unverändert. Dieses Zwischenpaket ist keine gemeinsame Auslieferung und enthält noch nicht die abschließenden A-Deltas oder zusätzliche schwarze Glyphenband-Assertion.

## K2/K3 – getrennte bestätigte Fehler, integrierte Fachreparaturen

A/PR #35: `e82b797` K2, `059e6c8` K3, `0f056c0` gezielte Repros/Tests, `6411c0b` begrenztes Identitätsbuchhalten ohne Serialisierung beliebig großer unbekannter Absatznutzlasten; Dokumentation `039f5b4`. Alles zeilenbezogen integriert. [A-Bericht mit Ursachen, Speicherschutz, PDF-Nachweisen und Grenzen](RESULT_20261218_AUDIT33_A.md). A-Lauf 50245602759: 108 positive Prüfungen sowie sechs erwartete rote Original-Gegenproben, erfolgreich.

K2: mehrdeutiger Name→eine UUID wird durch Kandidatenmengen und beobachtete autoritative Absatzidentität ersetzt. Tippzeichen/Löschen, Sprechzusätze und ß→SS-Kollision dürfen bestehende Rollen-/Sprecherbindungen nicht umhängen. Keine mutmaßliche Bestandsreparatur anhand des Labels.

K3: `sourceImport` ist kein wiederkehrender Normalisierungsauftrag. Versionierter Abschlussbeleg, bekannte Originalbelege und kollisionssichere unbekannte Herkunftsfelder unterscheiden erledigte Übernahme von einmaligem Altbestand. Nachfolgende Autorenzeilen, Undo, Quittungen und Originalquelle bleiben erhalten. Ohne gültigen Abschlussbeleg oder echte Altimportquittung bleibt bei historischen Daten ein einmaliger undo-fähiger Übergang erforderlich; historische Autorenschaft lässt sich nicht nachträglich erfinden.

Gemeinsame echte Windows-Endprüfung ergänzt Browser/Drive-Verträge: tatsächliche lokale Datei, Namenskollision/Suffixbearbeitung, explizite Speicherquittung, zweimaliger Prozessneustart ohne erneutes Schreiben und echte getrennte Sprecher-PDFs mit unabhängiger MuPDF-Auswertung. Keine bloßen Browser-Native-Mocks als Windows-Dateinachweis ausgeben.

## K4 – begrenzte Härtung

Patch `8b36c00`: nur bei tatsächlich aktivem `STROMSCRIPT_TEST_DIALOGS` Fenstertitel **STROMSCRIPT · TESTMODUS (gesteuerte Dialoge)**. Normaltitel STROMSCRIPT, OAuth-/Dateiablage, Zugriffsrechte und CSP unverändert. Kein bestätigter externer Angriff. Tatsächlicher Titel am gestarteten Prozess geprüft. Zusätzlich normale portable EXE ohne Testdialogvariable/CDP über echte Windows-Dateidialoge bedienen; diese getrennte OS-Prüfung bestand bereits am Zwischenpaket. Gemeinsame Schlussqualifikation folgt.

## B25 – fertiges unabhängiges Delta

PR #34: vollständiger Produktpatch `af26a30`, Tests `d5ea85e`, Aufnahmefreigabe nach tatsächlichem Bewegungsende `6293d2c`, Dokumentation `2be16b6` integriert. Flache Tabflächen, aktiver Titel fett/goldbeige und eigenes X im selben Akzent. Hintergrundtab schließen mit Abbrechen/Verwerfen/Speichern erhält Vordergrundidentität und Auswahl. [B-Bericht und echte Web-/Windows-Aufnahmen](RESULT_20261218_TAB_ACCENT.md). Keine privaten Anwenderbilder veröffentlicht.

## Gemeinsamer Abschluss – noch laufend

Die neue gemeinsame Produktquelle wird vor Veröffentlichung eingefroren. Originale Leistungsbudgets, sämtliche angebotenen Zoomstufen mit Schwerpunkt 125/150 %, sichtbarer semantischer Zoomanker, reale PDFs, Datei-/Drive-/Export-/Story-Room-Funktionen und normale portable Starts müssen am gemeinsamen Produkt bestehen. Bestehende produktive Bereitstellungswege und Rückweg verwenden; keine parallele Webproduktlinie, kein Installer, kein Merge nach main oder PR #33.

Gültige Programmkennung, Qualifikations-/Veröffentlichungslauf, echte Endpaket-Aufnahmen, ZIP-/EXE-Hashes und öffentliche Download-/Web-Prüfung werden nach ihrem tatsächlichen Abschluss hier ergänzt. Die bisherigen öffentlich ausgelieferten Artefakte werden nicht überschrieben.

## Verbleibende Grenzen

V1–V4 getrennt offen: spezifische Web-/GPU-Unschärfe, Browserpersistenz unter Speicherdruck, präzise Kaltstartdauer, mehrtägiges Speicher-/Lebensdauerverhalten. Softwaregerenderte Windows-Runner beweisen keine universelle LCD-Darstellung auf beliebiger Hardware. Keine empirische Kalibrierung des optionalen statistischen Spielzeitmodells, keine echte Google-Kontoanmeldung in synthetischen Tests, kein Hardwaredrucknachweis. Separater B23/B24-/Font-/Ollama-Ausbau bleibt außerhalb dieser Reparatur.
