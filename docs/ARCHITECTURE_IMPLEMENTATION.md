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

## Testzwischenstand 2 · inkrementelle Browserablage

- Schema 5 hält ein kleines Workspace-Manifest und einzeln adressierte Dokumentdatensätze. Manifest, geänderte Datensätze und CAS-Marke werden in derselben IndexedDB-Transaktion geschrieben. Schema 4 wird nach vollständiger Validierung atomar migriert; eine unveränderte vollständige Vor-Migrationskopie bleibt erhalten. Der Start einer bereits migrierten Ablage schreibt nicht ungefragt eine neue Commit-Marke und verdrängt dadurch kein bereits offenes Browserfenster.
- Nur geänderte geladene Dokumente werden geklont und an den Speicherworker übertragen. Geschlossene Dokumente behalten kleine Header in „Letzte Projekte“; Dokumentgraph, EditorState und Sessionreferenz werden freigegeben. Bewusstes Wiederöffnen lädt den einzelnen Datensatz. Acht geschlossene synthetische Projekte mit jeweils 1 MiB Importquelle blieben exakt wiederöffnbar; der folgende kleine Edit übertrug keine dieser Importquellen.
- Automatische Sicherungen haben höchstens einen laufenden und einen wartenden Auftrag. Alle lokalen Sicherungsbarrieren materialisieren den neuesten Zustand beim tatsächlichen Versand: Ein älterer expliziter Auftrag hinter einer automatisch zusammengefassten Sicherung kann neuere Eingabe nicht zurückschreiben. Datei-/Drive-Aufträge frieren ihren versandten Inhalt weiterhin gesondert ein.
- Die Eingabepause bleibt 400 ms; spätestens nach fünf Sekunden ununterbrochener Eingabe wird eine Sicherung angestoßen. Das ist keine Garantie für Stromausfall, eingefrorene Browserprozesse oder einen blockierten Datenträger. Ein fehlgeschlagener Worker-/CAS-Auftrag wird nicht als gespeichert quittiert.
- Der Start-/Wiederherstellungs-/Verwerfenpfad installiert den vollständigen ProseMirror-Wurzelknoten. Tiptaps `setContent` ersetzt nur den Inhaltsausschnitt und hatte damit die neuen autoritativen Wurzelmetadaten verloren. Casting und alte Layoutdaten sind nun ausdrücklich in den integrierten Prüfungen enthalten.

Prüfstand: TypeScript und Produktionsbuild erfolgreich; 36 gezielte Chromium-Fälle (Architekturkern, neue Ablage-/Lebensdauer-/Dauertipp-/Warteschlangenfälle, bisherige Workerprotokolle, vollständige Workflow-04- und Drive-05/062-Fälle, Erstaktivierungsdiagnose) bestanden. Die bisherigen Sicherungsarrays laufen noch auf dem Hauptthread; deren Migration und native Dateikonkurrenz bleiben Teil des folgenden Speicherabschnitts. Der Testzwischenstand ist keine vollständige R04/R07-Abnahme.

## Windows-Lauf zum Kernzwischenstand 440fd4e

Lauf 49648851566 baute die Windows-App und bestand die Rust-/echten Dateiabläufe. Das Testpaket ist ein auf diesen Stand begrenzter Kernzwischenstand. Die reguläre Schreiblatenzprüfung scheiterte beim Import von `/Stromscript/src/main.ts` in der gebauten App, bevor Messwerte entstanden. Das belegt einen Fehler der Messhilfe, keine Budgetüberschreitung. Einzelne Zoomläufe lieferten gültige Werte innerhalb der unveränderten Grenzen. Die Messhilfe verwendet künftig den bereits exponierten Editor der gebauten Anwendung und installiert die reine History-Beobachtung direkt; erneuter Windows-Nachweis steht aus.

## B08/B09 · Erstaktivierungsdiagnose und Prüfmittel

Der zusätzliche Reproduktionsvektor ist als eigener Chromium-Protokolltest und im direkt gestarteten Windows-Edge verankert. Vorbereitungsseite ohne Appcode; Kaltstart und Strg+F5-äquivalentes Neuladen; erste Aufnahmen vor Cursor-/Tabaktionen; später derselbe Text nach langer Dokumentaktivierung. Screenshots warten nicht implizit auf fertige Fonts und verändern die Caretdarstellung nicht. Die Diagnose erfasst GPU und Layoutphasen, keine B08-Abnahme.

Der lokale Software-GPU-Lauf zeigt neue Absätze mit altem Papierplan: beim langen Dokument 2.052 Absätze, zunächst eine Seitenfläche und 1.684,5 px Rahmenhöhe; erst nach ungefähr 2,6 Sekunden 224 Flächen und 384.525 px. Bei Rückkehr bleibt umgekehrt kurz der große Plan stehen. Das ist ein belegter generationsübergreifender Präsentationszustand. Raster-/Schärfeursache daraus noch nicht bewiesen. Trace vor Layoutkorrekturen: `docs/reviews/diagnostics/activation-i21-before-layout.json` (lokaler Arbeitsstand, Herkunftseinschränkung in der Datei).

Messhilfe für gebaute Tauri-App korrigiert, alte Artefaktvergleichsworkflows entfernt und durch Quellstand-identische Prüfungen ersetzt. Windows muss die Korrektur der Messhilfe noch bestätigen. Lokaler Kontrolllauf mit 224 Seiten, Mitte, Seiten-/fortlaufender Ansicht: vollständiger Undo-/Cursor-Nachweis und alle unveränderten Grenzen bestanden (16 Zeichen, P95 109 ms, maximales Zeichen 109 ms). Dies ist eine Teilmessung, kein Ersatz des gesamten Rasters.

### Nachprüfung des zweiten Zwischenstands

Breiter Chromium-Lauf bei 235c6e9: 113 bestanden, 43 explizit plattform-/opt-in-bedingt übersprungen, zwei echte Regressionen aufgedeckt. Projektweiter Szenenumbruch lag noch im UI-Entwurf statt in einer Metadatentransaktion; Übernahme nach bewusstem Drive-Verwerfen wurde von der neuen allgemeinen Übernahmesperre blockiert. Beides korrigiert: Seitenoption und Szenenattribut gemeinsam in einer History-Transaktion; das ausdrücklich gewählte Wiederöffnen erhält eine eng begrenzte Ausnahme, während zwischenzeitliche Änderung, Verwerfen oder Schließen die Übernahme weiterhin abbrechen. 17 betroffene bestehende Abläufe danach bestanden; zusätzlich alle fünf Kernfälle einschließlich Schließen während zurückgehaltener Übernahmesicherung bestanden. Dies ersetzt keinen späteren Gesamtcheck des fertigen Zweigs.

## Umbruchplanung · begrenzte Arbeit und Abbruch

`keepPlan` berechnet die semantischen Haltgruppen einmal linear für Bildschirm und PDF. PDF verwendet zusätzlich Präfixsummen der Zeilenhöhen statt wiederholter Bereichskopien und Summierungen. Die bestehenden Umbruch-/Nummern-/Zoom-/PDF-Fälle bleiben unverändert; gezielt neun Fälle bestanden. Ein deterministischer Vergleich von 10.000 Absatzfolgen gegen die vorherige Regel bestätigte gleiche Gruppen; zusätzliche unabhängige Erwartungen prüfen Kopf/Rolle/Regiekette/Dialoganfang/-ende und lange Absätze.

Instrumentiertes Einzelabsatzexperiment (kein Tippbenchmark): 1.000/2.000/4.000 Zeilen benötigten vorher 500.500/2.001.000/8.002.000 Arrayzugriffe; jetzt 3.998/7.998/15.998. Zahlen und ausdrücklich begrenzte Aussage in `docs/reviews/diagnostics/keep-plan-linear.json`.

Kalte Messungen geben auch innerhalb eines langen Absatzes nach etwa acht Millisekunden eigener Messarbeit an die Ereignisschleife zurück. Dokument-/Geometrie-/Fontgeneration wird danach erneut geprüft; abgebrochene Arbeit darf weder Cache noch gemeinsam verwendeten Messspiegel einer neueren Generation überschreiben. Ein integrierter Kaltabsatztest löst nach Beginn der tatsächlichen Range-Vermessung einen Dokumentwechsel aus: Er läuft noch im Pending-Zustand, neuer Text bleibt beschreibbar und alte Seitenzahlen gelangen nicht zurück in die Anzeige. Acht zusätzliche Fälle einschließlich Erstaktivierung und Seitenoptionen bestanden. Die interne Browser-Layoutoperation selbst ist dadurch nicht unterbrechbar; das ist keine Zusicherung einer festen Obergrenze für beliebig große einzelne Absätze. Die gesamte Layoutpräsentation und R05/B09 bleiben in Arbeit.

## Verfügbarer Windows-Testzwischenstand 235c6e9

[Windows-Artefakt](https://github.com/StromschlagProductions/Stromscript/actions/runs/49653554713/artifacts/16934695594), Lauf 49653554713, SHA-256 des ZIPs `e67285d7045599ba0092c806bc9736d2c612fe1ed960e5065a2d6b9ecbc68f69`. Enthält VERSION.txt und Prüfsumme der EXE. Rust, neun echte Datei-/Sicherungs-/Schließabläufe, vier Schreibfälle (224 Seiten, Seiten-/fortlaufend, Mitte/Ende), unveränderte Budgets, Tauri-Schärfediagnose sowie fünf zusätzliche Zoomläufe im 1920×1080-Fenster bestanden. P95 im regulären Raster 60 ms über 32 Zeichen; bei den zusätzlichen Zoomläufen 42–102 ms. Separater Windows-/Chromium-PDF-Vergleich bestanden.

Dies ist der zweite eigenständig testbare Kern-/Ablagezwischenstand, keine vollständige Produktfreigabe. Die zwei danach im breiten Browserlauf gefundenen Szenenoptions-/Drive-Wiederöffnungsfälle sind erst in 88be326 korrigiert, der lineare Umbruch in 95c3c3f. B08, B09 und die übrigen noch genannten Aufgaben bleiben offen. Die Web-Erstaktivierungsdiagnose erzeugte alle sechs Skalen-/Ebenen-Aufzeichnungen; die ältere anschließende Wortklickfolge scheiterte in zwei 125%-Fällen an ihrer Annahme eines direkten Textknotens (Dekorations-/Markknoten). Der Messhelfer sucht Text nun über Knoten hinweg und ignoriert abgeleitete Dekorationen; Windows-Nachprüfung steht aus. Keine Abnahme aus Pixelgleichheit abgeleitet.

## B10 · leerer Arbeitsbereich

Frischer Start und letztes Schließen erzeugen kein Ersatzdokument. `active=""` und `order=[]` sind reguläre persistierbare Zustände. Ein versteckter nicht editierbarer Schema-Platzhalter ist kein Workspace-Dokument und wird weder als Papier noch als Szene 1 angezeigt. Geräteansicht, geschlossener Bestand und unabhängige Sicherungen bleiben erhalten. Nur Neu, Öffnen/Import oder bewusstes Wiederöffnen aktivieren einen Editorzustand.

Die UI bindet ihre Befehlsverfügbarkeit an die aktive Sitzung. Laufende Dateioperationen dürfen einen inzwischen leeren Arbeitsbereich beim Abschluss nicht wieder schreibbar machen. Metadatenentwürfe werden beim Deaktivieren freigegeben. Normales Verwerfen behält den bisherigen Wiederherstellungsvertrag; ein nie regulär gespeicherter, bewusst geschlossener Stand bleibt wie bisher über die Ablage/Sicherungen erreichbar, ohne automatisch geöffnet zu werden.

Neue B10-Prüfung umfasst frischen Start, letztes Schließen, Neustart, Strg+N, Abbrechen, Verwerfen mit Sicherung und erneutes Öffnen. Bestehende Schreibtests legen ihr leeres Testdokument jetzt ausdrücklich per Neu an; die Erstaktivierungsdiagnose und die unabhängige B10-Prüfung benutzen diese Vorbereitung nicht. 39 weitere Kern-/Ablage-/Drive-/Workflow-/simulierte Native-Fälle bestanden im ersten Lauf; ein bestehender Archivvertrag deckte eine zu weit gehende Verwerfen-Änderung auf, die zurückgenommen wurde. Danach die betreffende Tab-/Archivprüfung, B10, native Snapshotquittung und beschädigte Ablage erneut bestanden. Echter Windows-Nachweis des B10-Standes steht aus; die Native-Fälle in diesem lokalen Abschnitt simulieren ausschließlich Dateidialoge/Dateibefehle.

## B07/B11 · gemeinsame Menüpräsentation und fester Ansichtsschalter

Kontext-Untermenüs registrieren sich beim vorhandenen gemeinsamen Popover-Platzierer; ihre Flächen verlassen den Clip des scrollbaren Elternmenüs. Entfernte Kontextmenüs werden aus der Registry freigegeben. Tastaturöffnung mit Umschalt+F10/ContextMenu, Pfeilnavigation und zweistufiges Escape erhalten Fokus/Auswahl. Der Ansichtsschalter behält ein festes Icon, Zustandsmarkierung, zugänglichen Namen und Tooltip statt wechselnder Breite. Zwölf neue/betroffene Menü-/Zoom-/Seitenprüfungen bestanden; zusätzlich vorher B10, Erstaktivierungsprotokoll und Icon-Nachbargeometrie bestanden. Produktionsbuild erfolgreich. Tatsächliche persönliche Design-/B08-Abnahme bleibt offen.

Remoteabgleich nach 611a939: main weiterhin b76a215; Claude-Branch inzwischen 8f66d8242dddd0fcb119c5a46a3efa9714c938fb mit zwei reinen Diagnose-/Dokumentationscommits nach 1c2b177. Deren zusätzliche Rasterbeobachtung ist getrennt im kanonischen Katalog erhalten. Kein Programmcode daraus nachträglich übernommen; keine fremden Messungen abgebrochen.

Noch nicht fertig: B12, konsistente generationsgebundene Seitenpräsentation einschließlich B09 und struktureller Papier-/Rasterkosten, vollständige R05-Invalidierungsgrenzen, Backup-Recordmigration, native Dateikonkurrenz/-berechtigungen/CSP, Tauri-OAuth/Drive, Runtimeadapter und getrennte Webvorschau. Der volle Implementierungsauftrag ist damit ausdrücklich nicht abgeschlossen.

## Gesamtprüfung und Paketvorbereitung bei 7720a3d

Breiter Chromium-Lauf: 121 bestanden, 43 plattform-/opt-in-bedingt übersprungen, ein Escape-Vertragsfehler erkannt. Der Korrekturfall unterscheidet nun die Tastatur innerhalb eines Kontext-Untermenüs von einem nur per Maus geöffneten Untermenü: Tastatur-Escape steigt zuerst eine Ebene auf, Maus-Escape schließt wie bisher das gesamte Kontextmenü. Anschließend alle 14 betroffenen Menü-/Zwischenablage-/Ansichtsprüfungen bestanden. TypeScript und Produktionsbuild erfolgreich. Kein vollständiger grüner Lauf aller 165 Fälle behauptet. Windows/WebKit zum bisherigen Quellstand laufen separat.

`ci/preview/package.mjs` verpackt den gebauten gemeinsamen Web-Editor mit VERSION.txt und einem rein lokalen Node-24-Server. Der Windows-Buildweg legt künftig dasselbe Webpaket zusätzlich zur EXE als Testartefakt ab. Der lokale Paketstart wurde mit leerem Start, bewusstem Neu, Eingabe, lokaler Sicherung und erneutem Laden im gebauten Editor geprüft. Der Server liefert nur den Stromscript-Buildpfad, keine Serverquelldateien. In der aktuellen Cloud-Umgebung ist kein HTTP-Vorschauport eingerichtet und kein SSH-Forwarding-Tool verfügbar; ein gehosteter persönlicher Vorschau-Link bleibt deshalb offen. Keine Cloud-Einstellung geändert, kein öffentlicher Dienst veröffentlicht. Die lokale Paketvorbereitung ist kein bereits herunterladbares neues CI-Artefakt.

Dieser Dokumentations-/Paketcheckpoint verwendet `[skip ci]`, damit die bereits laufenden Windows-Builds und Messungen bei 7720a3d nicht nur für die Paketverkabelung erneut begonnen werden. Die Escape-Korrektur ist lokal gezielt geprüft; die nächste reguläre Implementierungsprüfung muss den aktuellen Head einschließen. Der vollständige Gesamtauftrag bleibt offen, insbesondere B08/B09/B12, weitere R04–R07-Arbeiten und Modul-/Plattformanschlüsse.

## Fortsetzung · Sicherungsdatensätze und bestätigte Zwischenstände

Die spätere Auswertung von 7720a3d bestätigt einen vollständig erfolgreichen Windows-Lauf 49659099668 einschließlich echter Dateien, unveränderter Schreibbudgets, Zoom und PDF-Vergleich. Browser-CI: 241 bestanden, 87 ausdrücklich übersprungen; die zwei Fehler sind derselbe inzwischen lokal korrigierte Escape-Vertrag in Chromium/WebKit. Die Edge-Zusatzfolge verwendete bei 125 % teilweise noch Inhalt des langen Referenzdokuments (IRMGARD) statt ihres Schreibfixtures; daraus wird kein Schärfenachweis abgeleitet. Die Erstaktivierungsaufnahmen werden getrennt von dieser nachfolgenden Schreibfolge bewertet.

Die unabhängigen Browser-Sicherungen liegen nun als Einzelrecords mit kleinem Index vor. Erstmalige Migration, Append und Retention erfolgen atomar im Speicherworker; die ursprüngliche Arrayablage bleibt unverändert erhalten. Eine abgebrochene Migration hinterlässt weder Marker noch Teilrecords und lässt sich wiederholen. Die Liste überträgt ausschließlich kleine Header, eine Wiederherstellung nur das ausdrücklich gewählte Dokument. Gewöhnliche Sicherungen bleiben auf 20 je Dokument begrenzt; bewusst angeheftete Sicherungen bleiben wie bisher erhalten. Deren unbegrenzte Aufbewahrung kann weiterhin den Datenträger füllen; die neue Ablage beseitigt das Volltext-Mitladen auf dem Hauptthread, keine Speicherkapazitätsgrenze.

Die Übernahmeregressionen halten jetzt die tatsächliche Workerbestätigung nach dem Speichern zurück. Nach Tippen oder Schließen wird eine anschließend freigegebene alte Übernahme weiterhin abgebrochen. Ein verlorener bestätigter Sicherungsauftrag wird mit derselben ID wiederholt und erzeugt keine doppelte Wiederherstellungsfassung. Ein Quota-Fehler während der Migration rollt auch bereits angeforderte Recordwrites zurück. 33 gezielte Kern-/Sicherungs-/B10-/Worker-/Drive-/Speicherabläufe bestanden, davor zehn isolierte Fälle. Ein Wechsel zu Worker-Einzelrecords ist kein vollständiger Abschluss der nativen Konkurrenz-/Berechtigungs- und Lebensdaueraufgaben.


## B12 · Transaktion für Spielanweisung im Dialog

Strg/Cmd+Enter teilt einen Dialog in erhaltenen Kopf, neue Spielanweisung und erhaltenen Rest; eine Auswahl wird ausdrücklich ersetzt. Original-ID/Absatzdaten des Kopfes und alle Auszeichnungen bleiben erhalten, keine neue Rolle oder Take-Nummer. Enter führt am Anweisungsende in den bereits folgenden Restdialog; eine leere Anweisung wird mit ihm verbunden. Der Befehl ist auch über Bearbeiten und den Dialoghinweis erreichbar. Ein Absatzübergriff oder IME-Komposition aktiviert ihn nicht.

25 gezielte Fälle einschließlich beider Profile, Mitte/Anfang/Ende/leerer Dialog, Auswahl, dreistufigem exaktem Undo/Redo, bestehendem Enter/Tab/Konto-/Geometrievertrag und Zwischenablage bestanden. Der gemeldete unbestätigte Vorschlag wurde im geprüften Formatwechselpfad nicht als Text übernommen; der Test schützt diesen Pfad und erhält absichtlich eingegebenen Text. Eine Benutzerbeobachtung außerhalb dieses Pfads wird damit nicht pauschal widerlegt.

Die ältere zusätzliche Web-Wortklickfolge nach der Erstaktivierungsdiagnose wurde aus dem Windows-Weblauf entfernt: Sie konnte nach erneutem Laden einen anderen wiederhergestellten Reiterinhalt vermessen und entsprach nicht dem jetzt konkret geforderten Reproduktionsablauf. Der kanonische Ablauf mit echten Reiterwechseln bleibt vollständig und unverändert erhalten. Gemeinsame Rasterhelfer sowie ihre Tauri-Nutzung bleiben bestehen; Schreiblatenz wird weiter separat mit ihren unveränderten Budgets gemessen. Keine B08-Korrektur aus einer fehlerhaften Testvorbereitung abgeleitet.

## Bestätigter Paketstand eaa6acf und laufende Seitendarstellung

CI 49715623660: 263 Browserfälle in Chromium/WebKit bestanden, 87 ausdrücklich übersprungen; gemeinsamer Produktionsbuild und Web-Schreibbudgets erfolgreich. Windows 49715623701: Rust, echte Dateien, normale Schreibbudgets, Schärfediagnose und separater PDF-Vergleich erfolgreich. Der gesamte Windows-Lauf ist dennoch **fehlgeschlagen**: Ein zusätzlicher Zoomfall im großen Fenster überschreitet P95 mit 124 statt 120 ms. Die Grenze bleibt unverändert. Die erfolgreiche Web-Schärfediagnose ist eine erfolgreiche Protokollausführung, keine B08-Abnahme auf dem Arbeitsplatz des Anwenders.

Unveröffentlichte Pakete desselben Commits:

- [Windows-Testversion](https://github.com/StromschlagProductions/Stromscript/actions/runs/49715623701/artifacts/16962370483).
- [Getrennte lokale Web-Testversion](https://github.com/StromschlagProductions/Stromscript/actions/runs/49715623701/artifacts/16962050983), Node.js 24 und START.txt. Kein gehosteter Vorschau-Link, keine echte Drive-Konfiguration.

Der folgende Seitenumbau ist darin noch nicht enthalten. Ein vollständiger abgeleiteter Seitenplan liegt nun im jeweiligen ProseMirror-Pluginzustand: Umbruchdekorationen, Papierflächen, Nummern, Fortsetzungslabels und Rahmenausdehnung werden gemeinsam aktiviert. Ein neuer Zustand erhält vor seinem ersten Autoren-Paint eine echte erste Papierfläche. Ein unverändert wieder aktiviertes Dokument restauriert seinen fertigen Plan synchron; ein Ansichtswechsel kann denselben Plan verwenden. Dokumentinhalt, Undo und Datei enthalten keine Layoutdaten.

Der Absatz-Messcache gehört zur Lebensdauer desselben offenen Editorzustands und überlebt die Neuerzeugung seiner Pluginansicht. Er wird beim Schließen mit diesem Zustand freigegeben. Unterschiedliche Besetzungsfassungen eines lange lebenden Szenenkopfs sind auf vier Messvarianten begrenzt; veränderte Geometrie verwirft dessen Messcache. Schriftzustand und FontFace-Identität invalidieren die Geometrie. Nicht abbrechbare alte `document.fonts.ready`-Callbacks wurden durch entfernbare Font-Ereignisse und Auftragsprüfungen ersetzt. Bei warmer Aktivierung wird außerdem kein weggeworfenes vollständiges Editor-JSON mehr erzeugt.

Zehn gezielte Aktivierungs-, Kaltabsatz-, Leerzustands-, Umbruch-, Zoom-, Nummern- und PDF-Fälle bestanden. Danach zwei erweiterte Cache-/Abbruchfälle bestanden: keine Range-Messung bei warmer Rückkehr, beim ersten anschließenden Tastendruck genau ein geänderter Absatz, keine neue Messung beim Moduswechsel. Die eigenständige B08-Diagnose erfasst weiterhin den unveränderten Kaltstart ohne vorbereitenden Reiterwechsel. Der zuvor bestätigte Mischzustand aus neuem Dokument und alten Papierflächen/Rahmen wird strukturell beseitigt; die konkrete GPU-Schärfe und der gemeldete graue Erst-Paint bleiben persönlich/technisch offen. Die skalierte Papierfläche und ihre Plattformstrategie sind damit noch nicht vollständig abgelöst oder abgenommen.

Ein erster lokaler Leistungslauf des Seitenkandidaten (vor der zusätzlichen Cache-Lebensdauerkorrektur) erfüllte sechs von acht Fällen. Zwei Fälle mit gehaltenem Drive-Upload hatten Hauptthread-Blockaden von 375 und 254 ms bei einer Grenze von 250 ms. Die Diagnoseaufzeichnung zeigt unter anderem redundantes vollständiges Klonen vor der ohnehin kopierenden Worker-Übergabe. Diese zusätzliche Ablagearbeit wird als eigener nächster Abschnitt bearbeitet; weder fehlgeschlagene Messungen noch offene R04–R07-/Plattform-/Runtimeaufgaben werden durch den Seitenumbau als erledigt erklärt.

## R04 · isolierte Umschläge statt mehrfacher Dokumentkopien

Der saubere Seitencheckpoint e0e2e01 erfüllt im lokalen Acht-Fälle-Raster (224 Seiten, Seiten/fortlaufend, Drive aus/gehaltener Upload, Mitte/Ende) bereits alle unveränderten Grenzen: P95 58 ms, längstes Zeichen 86 ms, größte einzelne Hauptthread-Blockade 165 ms. Diese Verbesserung schließt die Cache-Lebensdaueränderung ein und darf nicht nachträglich allein einer späteren Speicheroptimierung zugeschrieben werden. Ein einzelner grüner lokaler Lauf beweist keine Plattformreserve.

Im anschließenden Ablageabschnitt werden die veränderlichen Entry-/Drive-/Auswahl-/Ansichtsumschläge getrennt eingefroren. Dokumentfassungen sind eigene Werte, die durch Bearbeitung ersetzt werden; die zwei verbliebenen direkten Drive-Identitätsmutationen ersetzen nun ebenfalls den Dokumentwert. Die ohnehin kopierende Worker-Übergabe erhält diese Fassungen direkt. Dadurch entfällt eine zusätzliche Vollkopie vor der Übergabe sowie eine weitere beim Merken derselben bestätigten lokalen Fassung. Unabhängige Sicherungen verwenden denselben Snapshotvertrag. Die Worker-Übertragung selbst kopiert weiterhin; große geänderte Records und kanonische Signaturen sind damit noch keine vollständig inkrementelle Textablage.

13 Kern-/Ablage-/Sicherungsfälle bestanden. Der neue Verlust-der-Quittung-Fall ändert nach bereits erfolgtem Commit Text, Namen, Dateiziel, Ansicht und Drive-Auftragsdaten: Der wiederholte Auftrag bleibt exakt identisch, quittiert den neueren Text nicht als gespeichert und sichert ihn anschließend separat. Bisherige Testfälle prüfen weiterhin geschlossene große Dokumente, fortlaufende Eingabe, gehaltene Warteschlangen, Quota-Rollback und atomare Sicherungsmigration.

## R05 · getrennte Aktualisierungsbereiche der Schreiboberfläche

Bei einer normalen Texteingabe emittiert Tiptap zuerst `selectionUpdate`, danach `update` für denselben fertigen EditorState. Der erste Aufruf aktualisiert die synchron benötigten Vorschläge; der zweite führt keine identische UI-Aktualisierung mehr aus. Tastaturbefehle lesen weiterhin sofort aktuelle Vorschläge, ohne zeitlichen Debounce oder verzögerten Undo-/Eingabevertrag.

Der Text-/Strukturindex verwendet den unveränderten Absatz-Fragmentwert statt der Metadatenwurzel als Cacheidentität. Eine reine Projekttransaktion erzeugt dadurch keinen neuen Textindex. Szene und vorheriger Take am Cursor sind direkte Indexzugriffe; Seitenpositionen verwenden binäre Suche. Szenen-Seitenbereiche werden bei geänderten Szenen/Umbrüchen/Navigator neu bestimmt, nicht bei jedem Cursorzeichen. Die bisherige Folge aus zwei vollständigen Umbruchfiltern je Szene entfällt. Unveränderte Attribute, Vorschlagsoptionen, Hinweise und Statistiktexte werden nicht erneut in den DOM geschrieben.

27 von 28 gezielten Fällen bestanden im ersten Lauf; die neue DOM-Beobachtungsprüfung enthielt einen veralteten Selektor für die bereits aufgelöste Toolbar und wurde korrigiert. Anschließend beide neuen Prüfungen erfolgreich: fünf echte Cursorbewegungen ohne Text-, Navigations-/Vorschlags-/Toolbar-DOM-Änderung oder identische Statistikereignisse; Szenenwechsel mit unmittelbar korrektem aktiven Knopf und Schreibfokus; reine Metadatenänderung ohne Textindex-Neubau und mit exaktem Undo. Bestehende Tastaturvorschläge, B12, Ansichts-/Seitengeometrie, Kontowechsel, Import und Zwischenablage blieben in den übrigen gezielten Fällen erfolgreich.

Der separate lokale Lauf bei f577c57 bleibt als fehlgeschlagener Nachweis erhalten: Ein Fall mit gehaltenem Upload überschreitet längstes Zeichen (223 ms), Eingabestau (791 ms) und Eingabewartezeit (129 ms). P95 des Gesamtrasters liegt bei 117 ms; die drei Einzelverletzungen werden dadurch nicht aufgehoben. Aus dem Entfernen redundanter Kopien wird deshalb keine alleinige, universelle Performancekorrektur abgeleitet. R05 ändert den Umfang tatsächlich ausgelöster Arbeit; Raster-/Layoutkosten und Plattformmessungen bleiben eigenständig zu bewerten.

Der saubere R05-Checkpoint a1b7b593c7e41880df5598b16282126499291f93 erfüllt anschließend alle acht lokalen Fälle: P95 76 ms, längstes Zeichen 113 ms, maximale Einzelblockade 200 ms, maximaler Eingabestau 389 ms. Rohmessungen zu e0e2e01, f577c57 und a1b7b59 liegen unter `docs/reviews/diagnostics/*-linux-writing.json`; mit `node ci/performance/budget.mjs web <Datei>` unabhängig gegen die unveränderten Budgets auswertbar. Gleicher lokaler Linux-/Chromium-156-/Software-GPU-Aufbau, kein Video oder CPU-Profil während dieser drei Budgetläufe. Diese Ergänzung ist kein identischer GitHub-Runner und kein Hardware-GPU-/Windows-Nachweis; Unterschiede einzelner Läufe begründen allein keine exakte Kausalitätsbehauptung.
