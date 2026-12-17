# Portabler Windows-Schriftstart · B17

**Ausgelieferter portabler Programmstand: `69899dd110cc5dee0f942fd69e8332e53009ac3b`.** Eigener Folge-[PR #27](https://github.com/StromschlagProductions/Stromscript/pull/27), Basis gemeinsamer Windowsstand `0363e40` / #23 plus bereits geprüfter Papier-Startfix #24. Kein Installer, main-Merge, Release oder Webdeployment.

## Lieferung

[Windows-ZIP herunterladen](https://github.com/StromschlagProductions/Stromscript/actions/runs/50127145689/artifacts/17151336464) · 19.650.734 Bytes · 30-Tage-Artefakt. Vollständig entpacken und **`STROMSCRIPT.exe`** starten; alle Unterordner bleiben zusammen. Ein einzelnes Archiv mit direkt startbaren Dateien, kein Installer und keine weitere innenliegende ZIP. Die vorhandene Benutzerablage wird nicht gelöscht.

| Identität | SHA-256 |
| --- | --- |
| Download-ZIP | `caa28ff898885a5ea34f89afdf8fb42a879f593e4d6dc8fadb4b1e31b5a8665f` |
| `STROMSCRIPT.exe` | `9a92348f44491b081f72e2664ea0afe13f69467cfb9f9e0efd98616f17319d01` |
| Unverändert übernommener GDI-Dienst | `6dd32944d2d286c49384464fda52e15950335bc56e5d62f5186c6e4893dc28ab` |

## Befund und tatsächliche Reichweite

Der Anwender beobachtet beim Öffnen von CALVARIA Szenen und Wortzahl, aber keine Skriptschrift. Das ergänzende private Bild zeigt die bisherige kleine Fehlermeldung „GDI-Ausgabe unterbrochen · Eingabe geschützt“. Dieses Bild belegt eine erkannte Störung, nennt aber keinen konkreten nativen Fehler. Private Bilder und der private Skripttext wurden nicht in Repository oder CI übernommen.

Das unveränderte Originalpaket wurde aus Lauf 50050880709 vollständig archiviert und wieder entpackt. Der gültige [Windows-Gegenlauf](https://github.com/StromschlagProductions/Stromscript/actions/runs/50118009008), Job 154532713412, öffnet über den normalen Öffnen-Dialog und den echten Windows-Dateidialog einen synthetischen 224-Seiten-Text. **Ohne CDP, Entwicklerwerkzeuge, Skriptinjektion oder Test-Dateidialoge ist die Schrift dort sichtbar.** Windows Server 2022 / WebView2 131.0.2903.86, 1920 × 1080; normales Schreiben wird im echten Desktopbild sichtbar. Damit ist der konkrete Ausfall des Anwenders auf diesem Testsystem nicht natürlich reproduziert. Das widerlegt seine Beobachtung nicht und belegt keine allgemeine Produktfreigabe.

[Originalaufnahme ohne Entwicklerwerkzeuge](portable-gdi-media/Original-0363e40-ohne-Entwicklerwerkzeuge.png). Die zwei vorherigen Harnessversuche hatten noch kein Dokument geöffnet und werden nicht als Schriftbeleg gewertet: einmal fehlte die richtige Groß-/Kleinschreibung des Windows-Umgebungsnamens; anschließend wurde zunächst nur der gemeinsame Auswahldialog bedient. Erst der genannte gültige Lauf öffnet tatsächlich den langen Text. Überholte eigene Zwischenläufe wurden nach Ersetzen von Quelle oder Prüfharness abgebrochen, keine fremden Messungen.

## Bestätigter Startprotokollfehler

Aufrufweg: `initializeGdiSurface` → `handshake` → `nativePaint` → `nativeCall` → `native_gdi_shared_init` → WebView2 `PostSharedBufferToScript` → Registrierung in `surface.2`. Im Altstand wertet JavaScript schon `sharedbufferreceived` als erfolgreiche Initialisierung. Die native Registrierung und ihr Befehlsresultat können zu diesem Zeitpunkt noch ausstehen. Ein sofortiger erster `native_gdi_render` mit Pufferkennung kann deshalb vor der Registrierung beginnen oder trotz später abgewiesener Registrierung auf den ungültigen gemeinsamen Kanal gehen.

Die unabhängige [negative Gegenprobe mit Originalcode](portable-gdi-checks/start-order-original-negative.txt) liefert **einen tatsächlich gesendeten Zeichenauftrag statt null**, während die native Registrierung noch nicht bestätigt ist. Sie erzwingt die Ereignisreihenfolge an der Protokollgrenze; sie ist kein natürlicher Windows-Nachweis des konkreten Anwenderausfalls.

Jetzt müssen sowohl das Pufferereignis als auch der erfolgreiche native Initialisierungsabschluss vorliegen. Eine abgewiesene Registrierung verwendet den bereits vorhandenen normalen nativen Antwortweg, keine andere Schrift. Generation, Auftragskennung, Publikationssequenz, Größen- und Quittungsgrenzen bleiben erhalten. Die zusätzliche Bestätigung betrifft den einmaligen Start, nicht jeden Tastendruck.

## Fehler werden sichtbar und Daten bleiben geschützt

- Erste native Engine-Antwort und eine tatsächlich vollständig dargestellte aktuelle Projektion werden getrennt behandelt. Bis zum vollständigen Bild sind Änderungen am Skriptinhalt geschützt; keine unsichtbaren Tastatur- oder direkten Bearbeitungsbefehle.
- Ein Fehler oder ausbleibender Start zeigt im Skriptarbeitsbereich eine deutliche Meldung mit Wiederholungsaktion, Erhalt des Projekts und Hinweis auf weiter erreichbares Speichern/Export. Konkrete begrenzte native Ursachen einschließlich verfügbarer Windows-Start-/Exitcodes werden durch die asynchrone Fertigmeldung weitergereicht. Kein Skripttext, Pfad, Token oder Anmeldecode wird dafür protokolliert.
- Vorhandene native 5-s-Antwortgrenze bleibt erhalten; Schrift-/Engine-Start ist je Stufe auf 7,5 s begrenzt, der sichtbare erste Skriptabschluss hat eine 10-s-Überwachung im aktiven Skriptbereich. Das ist Fehlerschutz, keine beschleunigte Pagination oder eine gelockerte Schreibgrenze. Fehler werden nicht durch automatische Wiederholungen kurz verdeckt.
- Die Anzeige blockiert keine anderen Projektbereiche. Story Room und sichtbare Verwaltungsdaten bleiben erreichbar; reine Projektmetadaten dürfen weiterhin geändert werden. Auswahltransaktionen bleiben erlaubt. Schreiben/Undo werden nach tatsächlicher Wiederherstellung freigegeben, ohne den vom Controller gewünschten Nur-Lesezustand zu überschreiben.

Eine [negative Zwischenprobe](portable-gdi-checks/intermediate-shield-negative.txt) hat die zunächst zu breite Schutzfläche über dem Story Room erkannt; diese eigene Zwischenregression wurde vor dem abschließenden Programm behoben. Der neue Vertrag prüft Bereichswechsel und sichtbare Metadatenänderungen zusätzlich zum Schreibschutz.

## Originale Schriftausgabe und Lieferkontrolle

Der GDI-Dienst stammt bytegleich aus `0363e40`, SHA-256 **`6dd32944d2d286c49384464fda52e15950335bc56e5d62f5186c6e4893dc28ab`**. Qt-Zeichenalgorithmus, Original-Courier-Prime-Ressourcen, echte 12 pt, Layout-/Glyphenberechnung und physische Anzeigeebene bleiben unverändert. Keine Ersatzschrift, künstliche Verdickung, Kontur, Größenkorrektur oder neue Textskalierung. Fachfunktionen, Standard-Spielzeitmodell, optionale Prognose, Speicherung/Drive und PDF-Worker wurden nicht geändert.

Die Prüf-ZIP wird vollständig in einen neuen Ordner entpackt. Normaler Start erfolgt aus einem anderen Arbeitsverzeichnis mit System-PATH und ohne Qt-Entwicklungspfade. Ein isoliertes WebView2-Profil schützt vorhandene Daten; es aktiviert keine Entwicklerwerkzeuge. Bildschirmaufnahmen kommen per Windows/PIL vom tatsächlichen Desktop. Die Prozessargumente werden auf fehlende Debugging-Verbindungen kontrolliert. OCR prüft sichtbare Skriptwörter, die tatsächlich getippte Testfolge und ihr Entfernen durch Undo. Zoomwechsel und Neustart erfolgen über die normale Oberfläche/Tastatur. Ein absichtlich fehlender Zeichendienst ist eine getrennte Fehlergegenprobe; dies wird nicht als natürliche Reproduktion ausgegeben.

Die gesamte entpackte Dateiliste einschließlich EXE, GDI-Dienst und DLLs wird vor/nach den Prüfungen gehasht. Die endgültige Download-ZIP enthält direkt diese getesteten Dateien, keine zweite zu entpackende ZIP und keine Testprofile oder Skripte. `STROMSCRIPT.exe` ist der Startpunkt; alle Unterordner bleiben zusammen.

## Echte neue Windows-Aufnahmen und normale Paketbedienung

[Normale Paketprüfung 50124633391](https://github.com/StromschlagProductions/Stromscript/actions/runs/50124633391), Job 154555623918: **normaler Start und Fehlergegenprobe bestanden** am unveränderten Programm `69899dd`, EXE SHA-256 `9a92348f44491b081f72e2664ea0afe13f69467cfb9f9e0efd98616f17319d01`. Der überholte vollständige Lauf wurde danach wegen einer korrigierten Teststeuerung abgebrochen; er wird nicht als insgesamt grün ausgegeben.

| Tatsächlicher Zustand ohne Entwicklerwerkzeuge | Aufnahme |
| --- | --- |
| Originale native Schrift, 125 % | [125 %](portable-gdi-media/Windows-125.png) |
| Originale native Schrift, 150 % | [150 %](portable-gdi-media/Windows-150.png) |
| Normale Tastatureingabe sichtbar am Ende der 224 Seiten | [Schreiben](portable-gdi-media/Windows-Schreiben.png) |
| Normaler Neustart mit wiederhergestelltem Projekt | [Neustart](portable-gdi-media/Windows-Neustart.png) |
| Absichtlich fehlender GDI-Dienst, verständliche geschützte Fehleransicht | [Fehlergegenprobe](portable-gdi-media/Windows-Fehlergeschuetzt.png) |

Die echten Bildpunkte und OCR bestätigen Skripttext, sichtbare Eingabe und Undo; 125/150 % und Neustart zeigen weiter native Schrift. Bei der Fehlergegenprobe bleiben **sämtliche ursprünglichen JSON-Felder einschließlich aller Absätze, IDs, Textläufe, Formatierungen und Importquelle unverändert**, keine zusätzlichen Wurzelfelder. Die Dateibytes ändern sich bei erneutem Speichern durch die Serialisierung; daher war der erste reine Bytevergleich negativ. Dies wurde nicht durch Akzeptieren unbekannter Datenänderungen behoben: Die getrennt aufbewahrten Vorher-/Nachherdateien werden vollständig als JSON-Werte verglichen. [Messwerte/Prozessargumente](portable-gdi-checks/ordinary-69899dd.json), [Medienherkunft/Prüfsummen](portable-gdi-checks/media-provenance.json).

Der erste Lauf am gebauten `69899dd` war negativ, weil die Automation vor dem tatsächlich geöffneten Windows-Dateidialog eingab; das tatsächliche Bild zeigte den noch leeren Dateidialog, kein geladenes Skript. Der Harness wartet jetzt auf das echte sichtbare native Dialogfenster und dessen Schließen. Die Weiß-/Text-/Undo-Behauptungen und sämtliche Schreibgrenzen wurden nicht gelockert. Die Anwendung wurde für diese Wiederholung nicht geändert. Die weitere native Wiederstartprobe prüft nun ausdrücklich den tatsächlich fokussierten DOM-Cursor, bevor sie Eingabe sendet, und wartet begrenzt auf deren echte GDI-Publikation; ein unaufgelöstes Prüf-Promise gilt nicht als fertig.

## Prüfstatus

- [16 lokale Kanal-/Guard-/Projektionsverträge](portable-gdi-checks/local-contracts.json) bestanden. Protokollsimulation unter Chromium ist kein nativer Windows-Rasternachweis. Typprüfung bestanden; gemeinsamer Produktionsbuild ebenfalls erfolgreich. Vorhandene Vite-Warnungen zu öffentlichen Font-URLs/Chunkgrößen sind keine fehlenden Fontdateien: die vier echten TTFs liegen im gebauten `fonts`-Ordner.
- [Abschließender Windowslauf 50127145689](https://github.com/StromschlagProductions/Stromscript/actions/runs/50127145689), Job **154564385829: vollständig erfolgreich**. Prüfharness `e6bf821`, unverändertes gebautes Programm `69899dd`; kein neuer Programmcode zwischen den Paketnachprüfungen.
- Normale Bedienung ohne CDP/Entwicklerwerkzeuge bestanden: echter Dateidialog, 224 Seiten, sichtbare Glyphen und getippte Folge, Undo, Scrollen, Zoom 125/150 % sowie echter Neustart. Die getrennte Gegenprobe mit absichtlich fehlendem GDI-Dienst besteht einschließlich unveränderter vollständiger ursprünglicher JSON-Felder nach normalen Tastatur-/Speicherversuchen.
- **Vier native Fälle bestanden**: aktuelle editierbare GDI-Ausgabe einschließlich Auswahl, Zwischenablage, Undo/Redo, Scrollen und Projektwechsel; physische Glyphendichte bei 125/150 % Geräteskalierung; Wiederstart mit langem Dokument und funktionaler Eingabe/Undo; Story Room, Modelle, Hilfe und verspätete Projektbilder. Die Wiederstartprobe quittiert tatsächliche neue native Pixel statt nur ein fertig geladenes Fenster.
- **Zwölf unabhängige Bildschirm-/PDF-Vergleiche innerhalb eines bestandenen Tests**: Formatierungen/Farben, mehrseitiges Skript und Titelblatt, jeweils Classic/Compact und 125/150 %. Tatsächliche durchsuchbare PDFs, eingebettete Originalfonts, Baselines, Nummern und Umbrüche geprüft.
- **Beide regulären Schreibmatrizen bei 125/150 % bestanden**: 224 Seiten, Mitte/Ende, beide Ansichten, unveränderte Budgets aus `ci/performance/budgets.json`. Keine Grenze gelockert, keine Zoomstufe entfernt. Die rohe Timingauswertung liegt im vollständigen Artefakt; es werden keine älteren Millisekundenwerte als neue Messung ausgegeben.
- Vollständige Paketintegrität **vor/nach allen Prüfungen identisch: 48 Dateien**. EXE, ursprünglicher GDI-Dienst, DLLs und Lizenzen bleiben bytegleich; keine Prüfprofile oder Skripte wurden dem auszuliefernden Ordner hinzugefügt.

[Abschließende Rohdaten, PDFs, Bilder und Budgetberichte](https://github.com/StromschlagProductions/Stromscript/actions/runs/50127145689/artifacts/17151231652). Die direkte Abholung des großen Joblogs über den GitHub-Connector brach technisch ab; der alternative lokale Redirect wurde durch die bestehende Netzwerkregel gesperrt. Die GitHub-API bestätigt den abgeschlossenen erfolgreichen Job und sämtliche genannten Prüfschritte; vollständige Rohdaten bleiben im verlinkten Artefakt. Dafür wurden keine weiteren Messungen wiederholt und keine neuen Zahlen erfunden.

## Weiterhin offen

Ein zusätzlicher früher Gesamtfenster-Start blieb in einer sofort maximierten CI-Instanz ohne gezeichnete Oberfläche. Der genaue Auslöser ist ungeklärt; dies war kein geladenes CALVARIA-Skript mit ausgefallenen Glyphen und wird nicht als behoben ausgegeben. Der normale Prüfharness wartet nun innerhalb der vorhandenen 60-s-Startgrenze auf die tatsächlich sichtbare Anwendung, bevor er sie bedient. Das ist eine Präzisierung der Teststeuerung und keine Programmreparatur dieses zusätzlichen Befunds. Der abschließende Lauf besteht auch damit.

Die direkte Ursache des konkreten Ausfalls am Anwenderrechner ist ohne dortige konkrete native Fehlermeldung noch nicht bewiesen. Eine erfolgreiche synthetische Paketprüfung ist keine Abnahme jedes CALVARIA-Bestands, jeder Windows-/WebView2-Version oder GPU. Windows 10 ab 1809 beziehungsweise Windows 11 mit WebView2 bleiben das vorhandene native Ziel; keine erneute Legacy-Windows- oder CSS-Schriftforschung in diesem Fix.

Vorherige offene parallele PDF-/Eingabe- und Dauerlösch-Leistungsnachweise aus #23, persönliche Schriftbeurteilung, fehlendes Original-Bohemian, empirische Spielzeitkalibrierung und echte private Google-Gerätesynchronisation bleiben getrennt. Keine dieser Abnahmen wird durch den Startfix als erledigt markiert. Dieser Auftrag schaltet keine öffentliche Webfassung um.
