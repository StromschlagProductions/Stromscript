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

## Gemeinsame Windows-Abnahme am eingefrorenen Endprodukt

Programmquelle **`3595b2dc3cbbbb20bb5938c7cea0f0fbdb953d4d`**. [Gemeinsamer Auslieferlauf 50247836735](https://github.com/StromschlagProductions/Stromscript/actions/runs/50247836735), Windows-Job 154975659092 erfolgreich. Nicht mit dem negativen Originalprodukt oder Zwischenpaket verwechseln. Build und sämtliche Programmdateien bleiben während der weiteren Qualifikation unverändert.

| Windows-Gate | Tatsächliches Ergebnis |
| --- | --- |
| Rust-Arbeitsbereich | 48 Tests bestanden, keine Fehler |
| Frisch entpackter portabler Normalstart | bestanden, ohne Testdialogvariable/CDP, echte OS-Dateidialoge, sichtbare schwarze und farbige Schrift, Normal-Fenstertitel STROMSCRIPT |
| K1/K4: sechs Skalierungs-/Zoomkombinationen plus echter Testmodus-Fenstertitel | 7 bestanden; originale Farbkriterien und zusätzliche schwarze Glyphenbänder aktiv, keine injizierte CSS |
| Erstaktivierung, Original-DOM/Fonts, unabhängige Bildschirm-/PDF-Ausgabe | 4 bestanden, 1 bestehende plattformspezifische Ausnahme (Browser-Netzausfallinjektion) |
| Aktuelle Fach-/Bedienfunktionen einschließlich tatsächlichem K2/K3-Datei-/Neustart-/Sprecher-PDF-Fall und B25 | 55 bestanden, 2 bestehende plattformspezifische Ausnahmen |
| Fester Eingabetakt bei PDF-Ausgabe und unabhängiges anhaltendes Löschen | 3 bestanden |
| Wiederholte große Projektsitzungen / Ressourcenfreigabe | 1 bestanden |

Die unabhängige B17-Auswertung vergleicht Formatproben, 19/14-seitige Dokumente sowie Titelblatt in CALVARIA Classic/Compact bei 125/150 %. Maximaler Start-X-Fehler **0,01523 pt**, maximaler Grundlinienfehler **0,10295 pt**, jeweils unter unveränderten **0,4 pt**; originale 12-pt-Schriften und Seitenzahlen erhalten. Die leere Font-Shorthand-Zeichenfolge eines WebView2-Messfelds ist kein Schriftbeweis: die separaten DOM-Assertions verlangen vier geladene Originalfontfaces, Originaldatei-SHA256 und 16 CSS-px = 12 pt.

[Originale Endpaket-PNGs und JSON/Herkunftsmanifest, festes Beweiscommit d76c823](https://github.com/StromschlagProductions/Stromscript/tree/d76c82377fd4d8769d6524e3f69f480dea740a19/docs/audit33-media/package-50247836735) wurden tatsächlich angesehen: 125 % vor erstem Klick und nach Tab-Rückkehr, 150 % vor erstem Klick und nach erneutem Absatzklick sowie normaler OS-Start. Kein abschließender Textaustausch, keine Bildbearbeitung oder Designattrappe. Manifest-SHA256 jeder exportierten Datei separat nachgerechnet. Das Manifest nennt Quelle `3595b2dc`, Lauf 50247836735 und **cssInjection:false**. [Vollständiges Windows-Artefakt](https://github.com/StromschlagProductions/Stromscript/actions/runs/50247836735/artifacts/17205476883) enthält auch alle sechs Herkunfts-JSONs mit tatsächlichem EXE-SHA256, alle DPI-Fälle, neue/erneut geöffnete Dokumente, weitere PNGs und die PDF-/Funktionsbelege.

Bei DPR 1 sind die vollständigen schwarzen Glyphenband-Messdatensätze einschließlich Ausschnittposition, Tintenzahl und Farbkante vor Klick, nach Absatzklick, nach Tab-Rückkehr und nach erneutem Klick **exakt gleich**: 125 % |R−B| je Probe 24,351 / 28,208 / 29,749 / 24,351 / 24,949; 150 % 23,408 / 23,408 / 23,194 / 23,408 / 24,534. Alle liegen über der unveränderten Schwelle 3, auch vor der ersten Aktivierung durch Klick. Farbige Unterstreichungen sind aus diesen zusätzlichen schwarzen Glyphenproben ausgeschlossen. Die alte Basis dagegen startet mit 0. Das schließt den konkret reproduzierten Windows-Glättungswechsel; keine universelle LCD-Garantie für beliebige Geräte und keine behauptete persönliche Anwenderfreigabe.

K1, K2, K3 und K4 sind damit einzeln am gemeinsamen Windows-Produkt nachgewiesen; B25 ist fachlich und visuell integriert. Finale Windows-Schreibmessungen aller Zoomstufen sind ebenfalls bestanden; vollständige Browserqualifikation und öffentliche Auslieferprüfung laufen noch. Vor deren Erfolg wird keine neue gemeinsame Lieferung als abgeschlossen bezeichnet.

## Unveränderte Schreibbudgets

Windows-Job 154982976618 prüft exakt dieselbe frisch heruntergeladene und unabhängig entpackte ZIP, einschließlich Quellkennung, CRC, Dateiliste und SHA256. Alle sechs angebotenen Zoomstufen bestanden: je vier Fälle (Seiten/fortlaufend × Mitte/Ende) am synthetischen 224-Seiten-Fall, insgesamt 24 Fälle und 192 Tippzeichen plus Bedienbefehle. P95 je Zoom: **125 % 46 ms, 150 % 52 ms, 100 % 50 ms, 200 % 62 ms, 50 % 51 ms, 75 % 61 ms**. Keine Stufe entfernt und keine Sonderfreigabe für kleine Stufen nötig.

Die ursprünglichen gemeinsamen Grenzen bleiben unverändert: P95 ≤120 ms, einzelnes Zeichen ≤200 ms, Eingabestau ≤600 ms, Wartezeit ≤100 ms, einzelne Main-Thread-Blockade ≤250 ms, Befehl ≤300 ms. Der aktuelle gemeinsame Windows-Editor hält ausdrücklich die strengere gemeinsame 600-ms-Staugrenze ein; keine Rückkehr zur historischen Qt-900-ms-Auswertung. Keine Budgetdatei geändert.

Zusätzlicher allgemeiner PR-Lauf [50247842386](https://github.com/StromschlagProductions/Stromscript/actions/runs/50247842386): Browser-Schreibteilmenge bei 125 % P95 37 ms, bei 150 % 45 ms über je 64 Zeichen, jeweils alle Grenzen eingehalten. Diese Entwicklungsläufe ersetzen nicht die noch ausstehende Leistungsprüfung des tatsächlich veröffentlichten Browserpakets.

Ein einzelner normaler Windows-Start im OS-Prüflauf meldet 6531 ms bis zum dort beobachteten Bereitschaftszustand. Das ist kein kontrollierter mehrmals wiederholter Kaltstartbenchmark; V3 bleibt deshalb offen.

## Auslieferprüfung: bestätigter Testvertragsfehler, gezielt korrigiert

Der erste gemeinsame Lauf 50247836735 bestand **602 Browserfälle**, **136 bestehende/neu echte plattformbedingte Ausnahmen**, **6 kalte Paket-/Offlinefälle**, **54 Langskript-Schreibfälle** mit insgesamt 432 Tippzeichen und P95 **32 ms** bei sämtlichen unveränderten Grenzen. Er scheiterte danach ausschließlich an `workplace-packaged.spec.ts:180` im kompatiblen Rückwegtest. Die öffentliche Anwendung und DEV-Downloads wurden deshalb nicht umgeschaltet.

Konkrete Ursache: Der alte Test verlangte `copied.sourceImport` exakt gleich zur Eingabefassung **ohne** den durch K3 ausdrücklich verlangten zusätzlichen Abschlussbeleg. Der tatsächliche Unterschied bestand allein aus der gültigen Kennung `{schema:"stromscript/import-uppercase",version:1,state:"complete",format:"fadein",basis:"legacy"}`. UUIDs, Rollenregister, Castingfinale und unbekannte Root-/Quellfelder bestanden bereits. Kein belegter Datenverlust oder Programmfehler dieses Übergangs.

Prüfpatch **`b0d322ccfff87a0e165100b5cfa4740a43be0185`** verlangt nun weiterhin das **exakte** vollständige Herkunftsobjekt, einschließlich sämtlicher Original-/unbekannter Felder **und** genau dieses gültigen Abschlussbelegs. Keine Teilmengenassertion, kein gelöschter Schutz, kein geänderter Grenzwert. Die drei bestehenden echten gebauten Paket-/Rückwegfälle bestanden anschließend lokal (22,6 s) gegen den unveränderten kompatiblen Reader `f5fcef77`. Kein neuer Produktpatch: `web/src`, Desktop-Rustquellen, gemeinsame Vorgaben und Originalfonts sind zwischen `3595b2dc` und `b0d322cc` objektgleich.

Die abschließende reguläre gemeinsame Auslieferqualifikation läuft erneut auf **`b0d322cc`**, [50251962579](https://github.com/StromschlagProductions/Stromscript/actions/runs/50251962579); zusätzlicher PR-Lauf [50251970127](https://github.com/StromschlagProductions/Stromscript/actions/runs/50251970127). Keine neue Grundlagenuntersuchung oder alternative Veröffentlichungsschiene; die bestehenden Gates bleiben vor der Umschaltung. Der frühere allgemeine PR-Lauf 50247842386 wurde durch den neuen eigenen PR-Kopf automatisch abgelöst, sein Browserjob ist abgebrochen und kein abgeschlossener allgemeiner PR-Nachweis.

## Weitere Prüfhostbefunde und begrenzte Fortsetzung

Im zweiten Lauf 50251962579 bestanden native Schärfe und PDF erneut. Einer von 57 Fachfällen scheiterte **vor seinem Testkörper** beim Aufbau des lokalen WebView-Debuganschlusses nach unveränderten 60 Sekunden (`native-app.ts:81`); 54 Fälle bestanden, 2 waren bedingt ausgenommen. Normale OS-Starts ohne Entwicklerwerkzeuge bestanden unabhängig davon. Die konkrete Ursache dieses einzelnen Anschlussausfalls ist nicht als Programmfehler nachgewiesen. Der Prüfhost beendet nun seinen eigenen noch laufenden Prozess auch bei gescheitertem Verbindungsaufbau und nennt dessen Exit-Zustand; keine höhere Frist und kein stiller Retry.

Die zweite Browsermatrix bestand 600 Fälle, scheiterte aber in zwei WebKit-B25-Farbproben nach Enter am **leeren** berechneten Farbwert, nicht an einem nachgewiesenen neuen Farbwert der sichtbaren Oberfläche. Der zusätzliche allgemeine PR-Lauf 50251970127 bestand dagegen vollständig. `workspace.ts/drawTabs` ersetzt die Tabknoten; `locator.evaluateAll` kann bereits aufgelöste Referenzen halten, während ein weiterer Tabaufbau erfolgt. Die Messung wurde deshalb auf ein einziges `page.evaluate` mit **aktueller DOM-Abfrage und Stilauswertung im selben Hauptthread-Callback** umgestellt. Verbundene Titel-/X-Knoten und eine nichtleere Tabmenge werden zusätzlich verlangt. Sämtliche exakten Farben, Flächen, Fettstärken und Dokument-/Auswahlassertions bleiben bestehen. Keine neue CSS oder Wartefrist. Sechs lokale Wiederholungen mit exklusivem eigenem Prüfserver bestanden. Kontrollierte WebKit-Wiederholungen folgen im Abschlusslauf; diese Interpretation ersetzt keinen erfolgreichen tatsächlichen Nachweis.

Fortsetzung nach dem vorhandenen Muster für unveränderliche Pakete: `qualify-audit33.yml` lädt ausschließlich die vorhandene b0d322cc-ZIP und das vorhandene Produktions-Webpaket aus Erzeugerlauf 50251962579. Eine feste Quellen-/Pfad-/Jobprüfung und Git-Objektvergleich verhindern einen neuen Programm- oder Budgetstand unter alter Kennung. Vollständige erfolgreiche 602 Browserfälle/Offline-/54 Schreibfälle aus 50247836735 werden mit explizitem objektgleichem Programmcode wiederverwendet; betroffene B25-/K2/K3-/Rückwegfälle, native Fachfunktionen, Schärfe/PDF und sämtliche Zoom-/Ressourcengates werden am unveränderten Paket zusätzlich qualifiziert. Keine negative Gegenprobe entfernt.

Der Start dieses Fortsetzungslaufs auf dem Integrationszweig wurde beim Browserjob durch die bestehende github-pages-Branchregel abgewiesen, noch **vor einem Prüfschritt**. Die Regel wird nicht geändert. Die gemeinsame Fortsetzung wird über den bereits erlaubten `feature/web-workplace-publication`-Zweig manuell gestartet; eine reine Prüf-/Dokumentationsübernahme mit `[skip ci]` verhindert daneben einen unnötigen neuen Produktbau. Der unabhängig laufende native Qualifikationsjob 50256240990 wird nur nach vollständig grünen Pflichtgates, identischem Prüfhost und tatsächlich gesicherten Bildern übernommen. Erzeugerlauf, native Qualifikation, gemeinsame Qualifikation und Veröffentlichung sind im äußeren Manifest getrennt; die ZIP selbst wird nicht umgepackt.

## Gemeinsame Veröffentlichung – noch laufend

Die neue gemeinsame Produktquelle ist eingefroren. Originale Leistungsbudgets, sämtliche angebotenen Zoomstufen mit Schwerpunkt 125/150 %, sichtbarer semantischer Zoomanker, reale PDFs, Datei-/Drive-/Export-/Story-Room-Funktionen und normale portable Starts müssen am gemeinsamen Produkt bestehen. Bestehende produktive Bereitstellungswege und Rückweg verwenden; keine parallele Webproduktlinie, kein Installer, kein Merge nach main oder PR #33.

Gültige Programmkennung, Qualifikations-/Veröffentlichungslauf, ZIP-/EXE-Hashes und öffentliche Download-/Web-Prüfung werden nach ihrem tatsächlichen Abschluss hier ergänzt. Die bisherigen öffentlich ausgelieferten Artefakte werden nicht überschrieben.

## Verbleibende Grenzen

V1–V4 getrennt offen: spezifische Web-/GPU-Unschärfe, Browserpersistenz unter Speicherdruck, präzise Kaltstartdauer, mehrtägiges Speicher-/Lebensdauerverhalten. Softwaregerenderte Windows-Runner beweisen keine universelle LCD-Darstellung auf beliebiger Hardware. Keine empirische Kalibrierung des optionalen statistischen Spielzeitmodells, keine echte Google-Kontoanmeldung in synthetischen Tests, kein Hardwaredrucknachweis. Separater B23/B24-/Font-/Ollama-Ausbau bleibt außerhalb dieser Reparatur.
