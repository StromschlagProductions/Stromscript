# Audit #33 – gemeinsame Reparatur und Auslieferung

18.12.2026. **Gemeinsame Reparatur veröffentlicht und öffentlich nachgeprüft.** Eingefrorene Programmquelle: **`b0d322ccfff87a0e165100b5cfa4740a43be0185`**, 0.6.4 DEV. Die ZIP und das Produktions-Webpaket stammen unverändert aus [Erzeugerlauf 50251962579](https://github.com/StromschlagProductions/Stromscript/actions/runs/50251962579). Spätere Änderungen betreffen ausschließlich Prüfhost, CI und Dokumentation; ein Quellenwächter prüft diese Trennung vor jeder Fortsetzung.

Die vollständige aktuelle Produktbasis `af7db361` einschließlich PR #32 (`feebf053`) bleibt erhalten. A/PR #35 (K2/K3) und B/PR #34 (B25) sind integriert. Kein Rückgriff auf eine alte Gesamtversion. [Integrations-PR #36](https://github.com/StromschlagProductions/Stromscript/pull/36); PR #33 bleibt ausdrücklich ungemergt, main wird nicht gemergt.

## K1 – bestätigter Windows-Glättungswechsel

**Fehler:** Am unveränderten veröffentlichten Originalpaket `b995f90f` starten schwarze Glyphen vor dem ersten Klick mit Graustufenglättung. Der angeklickte Absatz schaltet auf LCD-Glättung um. Die unveränderte ursprüngliche `STROM_SHARP_ASSERT`-Prüfung schlägt vor Klick fehl; der unabhängige schwarze Glyphenausschnitt oberhalb farbiger Rechtschreibunterstreichungen hat mittleres |R−B| = **0**.

**Ursache/Änderung:** Die erzwungene Compositing-Ebene der transformierten Papierfläche verursacht diesen reproduzierten Windows-Pfad. Zwei begrenzte Gegenproben bestanden: natives `will-change:auto` und CSS-zoom. Gewählt ist ausschließlich die kleinere Ausnahme **`body.native-shell #paper { will-change: auto; }`**, Patch `5480bde`. Die gemeinsame Transform-Skalierung und Browserregel bleiben bestehen. Keine GDI-Rückkehr, Ersatzschrift, Schriftgrößen-/Formänderung, Kontur oder künstliche Verdickung. Originale Courier Prime, 16 CSS-px = echte 12 pt und PDF-Geometrie bleiben erhalten. Frühere Browser-Leistungsbefunde rechtfertigen, die native Ausnahme nicht pauschal im Web anzuwenden.

**Negative/positive Gegenprobe:** [50244962945](https://github.com/StromschlagProductions/Stromscript/actions/runs/50244962945), zusätzlich 50242487839/50237752384. Originalbasis vor Klick negativ bei DPR 1/1,25; beide begrenzten Kandidaten positiv. [Unveränderte synthetische Kandidatenbilder mit Herkunft](https://github.com/StromschlagProductions/Stromscript/tree/evidence/audit33-native/docs/audit33-media/candidates-50244962945): schwarze Glyphen 0 → 28,302 → 28,302 vor/nach der Ausnahme und nach Absatzklick. Kandidatenbilder stammen ausdrücklich aus dem alten Originalpaket mit injizierter Diagnose-CSS, nicht aus der reparierten Auslieferung.

**Verbindliche Paketabnahme:** `STROM_SHARP_ASSERT=1`, unveränderte regionale Kriterien plus zusätzliche schwarze Glyphenbänder ohne Unterstreichungen. Echte Windows-Ausgabe vor Klick, nach Cursor-/Absatz-/Projektwechsel und Rückkehr; Neuanlage und tatsächlicher Dateiimport. Skriptzoom 125/150 %, Windows-Skalierung 100/125/150 %: sechs Kombinationen. Original-PNG, tatsächliche Ausschnitte, Schrift-/Transformregeln, DPR, Quellkennung und EXE-SHA256 werden gespeichert. Am tatsächlichen Paket b0d322cc bestanden sämtliche sechs Fälle ohne injizierte CSS in [50264654851](https://github.com/StromschlagProductions/Stromscript/actions/runs/50264654851), Job 155031554373; zusammen mit K4 sieben positive Tests. Dieser native Job bestand auch sämtliche Leistungs- und Ressourcengates; sein separater Browserjob wurde vor Schritten durch die bekannte Branchregel abgewiesen. Die erfolgreiche Browserqualifikation wird getrennt nachgewiesen.

Am tatsächlichen b0d322cc-Paket wurden die [Originalaufnahmen bf358525](https://github.com/StromschlagProductions/Stromscript/tree/bf3585258460f4c23bd1febd61f1139a39135198/docs/audit33-media/package-50264654851) tatsächlich angesehen: 125 % vor Klick/nach Tab-Rückkehr, 150 % vor Klick/nach Absatzklick sowie normaler OS-Start. Keine Bildbearbeitung/Designattrappe. Herkunftsmanifest und sämtliche exportierten Datei-SHA256 separat geprüft; EXE-SHA256 entspricht der Auslieferung, `cssInjection:false`. Schwarze Glyphenbanddaten bei DPR 1 sind über alle vier Aktivierungszustände exakt gleich: 125 % |R−B| je Probe 24,351 / 28,208 / 29,749 / 24,351 / 24,949; 150 % 23,408 / 23,408 / 23,194 / 23,408 / 24,534. Alle liegen über der unveränderten Grenze 3, auch vor der ersten Aktivierung. Diese konkrete Windows-Reproduktion ist damit geschlossen; keine universelle LCD-Garantie oder behauptete persönliche Anwenderfreigabe.

## K2 – Rollenidentität bei mehrdeutigen Namen

**Bestätigter Fehler:** Name→eine UUID konnte zwei getrennte Rollen gleichen sichtbaren Namens still zusammenlegen. Sprecher-/Castingbindungen der Takes gehörten danach zur falschen Rolle. A1/A1b reproduzieren auch Tippzeichen, Löschen, Sprechzusätze und ß→SS-Kollision.

**Ursache/Änderung:** Kandidatenmengen statt reihenfolgeabhängiger Einzelauswahl; autoritative Absatzidentität bleibt während beobachteter Bearbeitung erhalten. Versioniertes Identitätsbuchhalten bewahrt unbekannte Nutzlasten, ohne sie bei jedem Tastendruck vollständig zu serialisieren. Explizites Umbenennen bleibt ein eigener Vorgang. Keine automatische Bestandsrückmigration anhand eines mehrdeutigen Labels.

**Nachweis:** Alle A-Fachpatches einschließlich abschließender begrenzter Buchhaltungsverbesserung integriert: e82b797, 059e6c8, 0f056c0, 6411c0b, 039f5b4. [A-Bericht](RESULT_20261218_AUDIT33_A.md), Lauf 50245602759: 108 positive Prüfungen und sechs erwartete negative Originalgegenproben. Gemeinsamer Windows-Fall prüft echte lokale Datei, Namenskollision/Suffixänderung, Speicherquittung, zweimaligen Prozessneustart und getrennte tatsächliche Sprecher-PDFs mit unabhängiger MuPDF-Auswertung. Bestandteil der **55 bestandenen** Fachprüfungen im tatsächlichen b0d322cc-Paket, Lauf 50264654851. Browser-/Drive-Verträge separat bestanden. Keine Native-Mocks als echte Dateiprüfung ausgegeben.

**Grenze:** Bereits historisch falsch gespeicherte Rollen-UUIDs lassen sich ohne weitere Belege nicht sicher rekonstruieren.

## K3 – abgeschlossene Importnormalisierung

**Bestätigter Fehler:** Der Normalisierer behandelte vorhandene Importherkunft erneut als Arbeitsauftrag. Beim Wiederöffnen wurden später vom Autor neu geschriebene Szenen-/Rollentexte wieder umgeschrieben.

**Ursache/Änderung:** Vollständiger versionierter Abschlussbeleg `sourceImport.stromscriptImportUppercase` mit schema `stromscript/import-uppercase`, version 1 und state `complete`; gültige echte Altimportquittungen werden erkannt. Auch ursprünglich bereits großgeschriebene Imports erhalten den Beleg. Unbekannte gleichnamige Herkunftsfelder werden kollisionssicher bewahrt. Der Abschluss liegt außerhalb von Undo, die ursprüngliche Normalisierung bleibt einmal rückgängig machbar. Kein wiederholtes Umschreiben späterer Autorenzeilen.

**Nachweis:** A-Bericht/Originalgegenproben wie oben; gemeinsamer nativer Datei-/Neustart-/PDF-Fall erfolgreich. Echter gebaute-Paket-Rückweg b0d322cc → unveränderter kompatibler Reader `f5fcef77`: drei Fälle bestanden, einschließlich UUIDs, Rollenregister, Castingfinale, unbekannter Root-/Quellfelder und **exaktem vollständigem** Herkunftsobjekt samt neuem Abschlussbeleg. Lauf 50257046737; weitere erfolgreiche Zielprüfungen unten.

**Grenze:** Ein unmarkierter Altbestand ohne gültige echte Quittung erlaubt keine nachträgliche Datierung der Autorenzeilen. Dort bleibt ein einmaliger undo-fähiger Übergang erforderlich. Keine behauptete historische Reparatur.

## K4 – ausdrücklich begrenzte Härtung

Patch `8b36c00`: ausschließlich bei tatsächlich aktivem `STROMSCRIPT_TEST_DIALOGS` lautet der Fenstertitel **STROMSCRIPT · TESTMODUS (gesteuerte Dialoge)**. Reale Prozesstitel im Normal- und Testmodus geprüft. Normaler Titel STROMSCRIPT, OAuth-/Dateipfade, Berechtigungen und CSP unverändert. Kein belegter zusätzlicher externer Angriff.

Die frisch vollständig entpackte portable EXE wurde zusätzlich **ohne Entwickleranschluss, Skriptinjektion oder Testdialogvariable** über echte Windows-Dateidialoge gestartet und bedient. Sichtbare schwarze/farbige Schrift und Story Room mit Originalporträts vorhanden. Dieser normale OS-Nachweis ist von automatisierten Dialogprüfungen getrennt; erfolgreich am tatsächlichen b0d322cc-Paket, Lauf 50264654851.

## B25 – fertiges unabhängiges Tabdelta

PR #34 vollständig übernommen: Produkt af26a30, Tests d5ea85e, Aufnahmefreigabe nach Bewegungsende 6293d2c und Nachweis 2be16b6. Identische flache Tabflächen; aktiver Titel fett/goldbeige, eigenes X gleichfarbig. Hintergrundtab schließen mit Abbrechen/Verwerfen/Speichern erhält Vordergrundidentität und Auswahl. [B-Nachweis mit echten Web-/Windows-Bildern](RESULT_20261218_TAB_ACCENT.md). Keine privaten Anwenderbilder veröffentlicht. Bestandteil der gemeinsamen 55 nativen und gezielten Browserprüfungen.

## Gemeinsame Qualifikation und unveränderte Grenzen

| Prüfung | Erfolgreicher tatsächlicher Nachweis |
| --- | --- |
| Rust-Arbeitsbereich | 48 Tests, Erzeuger 50247836735; danach unveränderte Rustquellen |
| Vollständige Browsermatrix / Offlinepaket | 602 bestanden, 136 echte bedingte Ausnahmen; sechs kalte Paket-/Offlinefälle, Lauf 50247836735. Programmcode objektgleich zu b0d322cc |
| Allgemeiner PR-Lauf b0d322cc | 50251970127 vollständig erfolgreich |
| K2/K3/B25-Browserverträge | 40 bestanden, zwei bedingte Ausnahmen; weitere zehn WebKit-B25-Wiederholungen bestanden, Lauf 50257046737 |
| Echter kompatibler Paket-/Dateirückweg | drei Fälle bestanden, Lauf 50257046737 |
| Normale portable EXE / K1/K4 / unabhängige Schrift-/PDF-Prüfung | Lauf 50264654851, erfolgreicher Kern: OS-Nachweis, 7 Schärfe-/Modusfälle, 4 Schrift-/PDF-Fälle und eine bestehende plattformspezifische Ausnahme |
| Gesamte aktuelle Windows-Funktionen | 55 bestanden, zwei bestehende bedingte Ausnahmen; tatsächliche EXE b0d322cc, Lauf 50264654851 |
| Produktions-Web: alle sechs Zoomstufen | Lauf 50261905248, erfolgreicher Browserjob 155022439579; in 50267277379 unveränderte vollständige Messdateien nochmals gegen Originalbudgets ausgewertet |
| Windows: feste Kadenz, Dauerlöschen/PDF-Nebenläufigkeit, echte maximierte Löschprobe, Ressourcenfreigabe | 3 + 1 + 1 bestanden, Lauf 50264654851 |
| Windows: alle sechs angebotenen Zoomstufen / ursprüngliche gemeinsame Budgets | alle bestanden, Lauf 50264654851 |

Die unabhängige B17-Auswertung vergleicht Formatproben, 19/14-seitige Dokumente sowie Titelblatt in CALVARIA Classic/Compact bei 125/150 %. Maximaler Start-X-Fehler 0,01523 pt, maximaler Grundlinienfehler 0,10295 pt, beide unter unveränderten 0,4 pt; Originalfonts, 12 pt und Seitenzahlen erhalten. Separate DOM-Assertions verlangen vier geladene Originalfontfaces und Originaldatei-SHA256. Leere Font-Shorthand-Werte sind kein Schriftbeweis.

Produktions-Web-P95 je Zoom: **125 % 30 ms, 150 % 29 ms, 100 % 31 ms, 200 % 28 ms, 50 % 36 ms, 75 % 32 ms**. Die ursprünglichen gemeinsamen Grenzen bleiben unverändert: P95 ≤120 ms, einzelnes Zeichen ≤200 ms, Eingabestau ≤600 ms, Wartezeit ≤100 ms, einzelne Main-Thread-Blockade ≤250 ms, Befehl ≤300 ms. Keine Stufe entfernt und keine Budgetdatei geändert. Windows-P95 bei allen sechs Zoomstufen: **125 % 57 ms, 150 % 59 ms, 100 % 55 ms, 200 % 60 ms, 50 % 55 ms, 75 % 59 ms**. Je vier Fälle am synthetischen 224-Seiten-Fall, 24 Fälle/192 Zeichen plus Befehle; tatsächlich gemeldeter WebView-Arbeitsbereich 1920×1080. Feste längere Eingabe bei 125/150 %: P95 **40,4/33 ms**, ursprüngliche Texte und Auswahl wiederhergestellt. Unabhängige 320-Tasten-Dauerlöschprobe: maximal **114,6/86,7 ms**; zusätzlich tatsächliches maximiertes Vordergrundfenster: **109,9/107,8 ms**. Alle ursprünglichen Assertions grün, keine stille Ersetzung durch Einzeltasten mit Wartepausen.

Ein einzelner normaler OS-Start des objektgleichen Vorgängers meldete 6531 ms bis zum beobachteten Bereitschaftszustand. Kein kontrollierter mehrmals wiederholter Kaltstartbenchmark: V3 bleibt offen.

## Negative Ergebnisse und Prüfhostkorrekturen

Negative Prüfungen werden nicht als Erfolg umgedeutet; erfolgreiche Teilgates gescheiterter Jobs sind ausdrücklich als Teilnachweise benannt.

1. **Veralteter Rückwegvertrag:** Lauf 50247836735 bestand die umfangreiche Browser-/Windowsqualifikation, scheiterte zuletzt an einer exakten `sourceImport`-Erwartung ohne den von K3 geforderten zusätzlichen Abschlussbeleg. Nur dieser Beleg unterschied sich; sämtliche unbekannten Felder/UUIDs waren erhalten. Testpatch b0d322cc verlangt weiterhin das **exakte** vollständige Objekt, nun einschließlich genau des gültigen Belegs. Drei tatsächliche Paket-/Rückwegfälle danach grün; kein Produktpatch oder gelockerter Schutz.
2. **WebKit-Tabfarbprobe:** Lauf 50251962579: 600 positive Browserfälle, zwei leere berechnete Farbwerte. `drawTabs` ersetzt Knoten; der Test hielt zuvor aufgelöste Referenzen. Aktuelle DOM-Abfrage und Stilauswertung erfolgen nun atomar im selben Hauptthread-Callback, zusätzlich verbundene Knoten und nichtleere Tabmenge. Sämtliche exakten Farben/Fettstärken/Identitätsassertions unverändert. Sechs lokale und zehn echte WebKit-Wiederholungen plus gezielte Vertragsmatrix bestanden.
3. **Prüfstart/Prozesslebensdauer:** Ein Fachfall in 50251962579 scheiterte vor seinem Testkörper am unveränderten 60-s-Entwickleranschluss. Konkrete Ursache dieses Einzelereignisses nicht belegt; normale OS-Starts bestanden. Der Host beendet nun seinen eigenen gesamten Prozessbaum auch nach gescheitertem Verbindungsaufbau. Kein stiller Retry oder höheres Zeitlimit.
4. **Dauerlöschlatenz:** Läufe 50256240990, 50260160406 und 50261905248 überschritten nach vollständigen Suiten die ursprüngliche 300-ms-Grenze: **353,3 / 367,1 / 424,5 ms**. Einzelproben desselben Pakets bestanden. Prozessbaum-Bereinigung und Vordergrundaktivierung allein beseitigten diese Überschreitung nicht. Ein Zustandsfehler im Controller ist konkret bestätigt: ein Worker hebt die Priorität des gesamten Node-Prozesses an, statt eines eigenen Prozesses; zuvor blieb sie nach Workerende erhöht. Der Host stellt jetzt beim letzten Controllerende exakt die ursprüngliche Priorität wieder her. App-Priorität, Takt, Jitter-, Render-, Warte- und Undo-Grenzen unverändert. Die früheren Spitzen sind damit noch nicht allein kausal erklärt. Die vollständige neue Windows-Suite 50264654851 besteht mit diesem Controller sämtliche ursprünglichen Assertions. Die kontrollierte Alt-/Neu-Probe 50266653293 bestätigt den Prioritätsübertrag in den nachfolgenden Prozess; beide Hälften bestehen ihre Zeitgrenzen. Damit ist der Zustandsfehler belegt, seine alleinige Kausalität für frühere Spitzen weiterhin nicht. Eine zusätzliche isolierte Probe 50266629679 bestand Dauerlöschen/PDF, scheiterte aber an **31,105 ms Controllerjitter >30 ms**; kein Renderingüberlauf und kein abgeschwächter Jittergrenzwert. Diese negative Zusatzprobe bleibt dokumentiert und wird nicht als erfolgreicher Gesamtlauf benutzt.
5. **Diagnosegrenzen:** Frühere als „groß“ bezeichnete Läufe setzten nur eine von dieser Fixture ignorierte Variable; die alte VM war 1024×768. Solche Größenangaben zählen nicht als 1920-Nachweis. Nun tatsächliche Client-/Desktopmaße, Vordergrund und vollständige Sichtbarkeit per Win32 beobachtet und mit Assertions geprüft. Die erste Alt-/Neuer-Controllerprobe 50264654904 lief wegen fehlender Git-Historie versehentlich zweimal mit neuem Controller; kein kausaler Alt-/Neu-Nachweis. Die Wiederholung prüft den bytegenauen Quellentausch ausdrücklich. Keine Behauptung, diese ungültige Vergleichshälfte beweise eine Ursache.
6. **Bereitstellungsregel:** github-pages erlaubt ausschließlich den bestehenden Veröffentlichungszweig. Integrationszweig-Versuche wurden vor Prüfschritten abgewiesen. Keine Schutzregel geändert. Fortsetzung auf dem bereits erlaubten `feature/web-workplace-publication`; CI-/Dokumentationsübernahme mit `[skip ci]` verhindert ein unbeabsichtigtes anderes Produktpaket.

## Herkunft und gemeinsame Auslieferung

[Abschlusslauf 50267277379](https://github.com/StromschlagProductions/Stromscript/actions/runs/50267277379) verwendet die unveränderten b0d322cc-Bytes aus Erzeuger 50251962579. Die **vollständig erfolgreiche native Qualifikation 50264654851** wird anhand des exakten Prüfhoststands ba54b1f, unveränderter Test-/Budgetdateien und sämtlicher Pflichtschritte einschließlich K1/K4, PDF, 55 Funktionen, fester Kadenz, normalem und maximiertem Dauerlöschen, Ressourcen und sechs Zoomstufen übernommen. Originalbilder sind im festen Beweiscommit bf358525 zugänglich. Negative Zeitmessungen anderer Läufe werden **nicht** übernommen. Browserquelle, gebaute Artefakte, vollständige gültige sechs Zoommessungen und Originalbudgets werden separat verifiziert. ZIP wird nicht umgepackt. Erzeugerlauf, Aufnahmelauf, Quellenstand und Qualifikation sind getrennt ausgewiesen.

[Windows-ZIP b0d322cc](https://github.com/StromschlagProductions/Stromscript/releases/download/v0.6.4-DEV-common-display-b0d322cc/STROMSCRIPT-DEV-Windows-x64-b0d322cc.zip) · [gemeinsame Webfassung](https://larseickstaedt.de/Stromscript/) · [unveränderliche Releasekennung](https://github.com/StromschlagProductions/Stromscript/releases/tag/v0.6.4-DEV-common-display-b0d322cc).

Abschlusslauf **50267277379 erfolgreich**, 18.12.2026 09:36 UTC. Öffentliches HTTPS liefert b0d322cc/production, 40 Dateien geprüft, normales und Offline-Schreiben/Speichern/Neuladen, fünf Story-Room-Modelle/Hilfe, echte Classic-/Compact-PDFs mit eingebetteten Fonts und stabile Blockidentität erfolgreich. Zusätzlich zwei Erstlade-Papierfälle und acht Menü-/Exportfälle in Chromium/WebKit bestanden. Originalporträts offline sichtbar. Echter anonymer ZIP-Neudownload, CRC, vollständiges Entpacken, sämtliche Manifestdateien und EXE-SHA256 geprüft.

- ZIP-SHA256: `2cc25184795e239e2a90c2f1b262fb47bc4ecb6da6749b0a6992f0e54f9aa77e`
- EXE-SHA256: `b19976c0043ad504a2a21d885b78b6005fb3047d8269ba53b58bac08df5c0785`
- Erzeuger 50251962579, vollständige native Qualifikation 50264654851, gemeinsame Qualifikation/Veröffentlichung 50267277379. Keine neue Quellkennung für reine CI-/Berichtsänderungen erfunden. Kein Installer. Bestehende alte Downloads bleiben unverändert. Kompatibler Rückwegreader f5fcef77 bleibt als vorhandenes Artefakt `STROMSCRIPT-compatible-rollback` aus Lauf 50156811482 verfügbar und wurde mit aktuellen Dateien geprüft; er enthält dadurch nicht nachträglich die neuen K1–K3-Reparaturen.

## Verbleibende Grenzen

**V1–V4 bleiben ausdrücklich offen:** spezifische Web-/GPU-Unschärfe; Browserpersistenz unter Speicherdruck; kontrollierte Kaltstartdauer; mehrtägiger Speicher-/Lebensdauerverlauf. Softwaregerenderte Windows-Runner beweisen keine universelle Hardwaredarstellung. Keine echte Google-Kontoanmeldung in synthetischen Drive-/OAuth-Tests, keine empirische Kalibrierung des optionalen statistischen Spielzeitmodells, kein Hardwaredrucknachweis. Historische K2-/K3-Grenzen siehe oben. B23/B24-/Font-/Ollama-Ausbau bleibt außerhalb dieser Reparatur.

## Inzwischen hinzugekommene Anforderung

main wurde vor Abschluss erneut gelesen: `02885993d7e98364c2d3eda3397b5594371da99e` ergänzt nach der Produkteinfrierung die [freigegebene Logo-/Ressourcenübergabe](https://github.com/StromschlagProductions/Stromscript/blob/02885993d7e98364c2d3eda3397b5594371da99e/docs/LOGO_EINBAU_20261218.md). Kein neuer Produktcode aus main übernommen. Das neue Produktlogo ist in dieser bereits qualifizierten b0d322cc-Reparaturlieferung **noch nicht eingebaut**; als ausdrücklich beauftragter nächster gemeinsamer Build übernommen; Auslieferung separat nachzuweisen. Dringende K1–K3-Reparaturen werden dafür nicht erneut eingefroren/gebaut. Historische Originalassets bleiben erhalten.
