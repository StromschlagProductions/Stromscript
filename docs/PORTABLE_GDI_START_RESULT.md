# Portabler Windows-Schriftstart · B17

**Programm in abschließender Paketprüfung: `69899dd110cc5dee0f942fd69e8332e53009ac3b`.** Eigener Folge-[PR #27](https://github.com/StromschlagProductions/Stromscript/pull/27), Basis gemeinsamer Windowsstand `0363e40` / #23 plus bereits geprüfter Papier-Startfix #24. Kein Installer, main-Merge, Release oder Webdeployment.

## Befund und tatsächliche Reichweite

Der Anwender beobachtet beim Öffnen von CALVARIA Szenen und Wortzahl, aber keine Skriptschrift. Das ergänzende private Bild zeigt die bisherige kleine Fehlermeldung „GDI-Ausgabe unterbrochen · Eingabe geschützt“. Dieses Bild belegt eine erkannte Störung, nennt aber keinen konkreten nativen Fehler. Private Bilder und der private Skripttext wurden nicht in Repository oder CI übernommen.

Das unveränderte Originalpaket wurde aus Lauf 50050880709 vollständig archiviert und wieder entpackt. Der gültige [Windows-Gegenlauf](https://github.com/StromschlagProductions/Stromscript/actions/runs/50118009008), Job 154532713412, öffnet über den normalen Öffnen-Dialog und den echten Windows-Dateidialog einen synthetischen 224-Seiten-Text. **Ohne CDP, Entwicklerwerkzeuge, Skriptinjektion oder Test-Dateidialoge ist die Schrift dort sichtbar.** Windows Server 2022 / WebView2 131.0.2903.86, 1920 × 1080; normales Schreiben wird im echten Desktopbild sichtbar. Damit ist der konkrete Ausfall des Anwenders auf diesem Testsystem nicht natürlich reproduziert. Das widerlegt seine Beobachtung nicht und belegt keine allgemeine Produktfreigabe.

[Originalaufnahme ohne Entwicklerwerkzeuge](portable-gdi-media/Original-0363e40-ohne-Entwicklerwerkzeuge.png). Die zwei vorherigen Harnessversuche hatten noch kein Dokument geöffnet und werden nicht als Schriftbeleg gewertet: einmal fehlte die richtige Groß-/Kleinschreibung des Windows-Umgebungsnamens; anschließend wurde zunächst nur der gemeinsame Auswahldialog bedient. Erst der genannte gültige Lauf öffnet tatsächlich den langen Text. Zwei veraltete eigene Zwischenbuildläufe wurden nach Ersetzen ihrer Quelle abgebrochen, keine fremden Messungen.

## Bestätigter Startprotokollfehler

Aufrufweg: `initializeGdiSurface` → `handshake` → `nativePaint` → `nativeCall` → `native_gdi_shared_init` → WebView2 `PostSharedBufferToScript` → Registrierung in `surface.2`. Im Altstand wertet JavaScript schon `sharedbufferreceived` als erfolgreiche Initialisierung. Die native Registrierung und ihr Befehlsresultat können zu diesem Zeitpunkt noch ausstehen. Ein sofortiger erster `native_gdi_render` mit Pufferkennung kann deshalb vor der Registrierung beginnen oder trotz später abgewiesener Registrierung auf den ungültigen gemeinsamen Kanal gehen.

Die unabhängige [negative Gegenprobe mit Originalcode](portable-gdi-checks/start-order-original-negative.log) liefert **einen tatsächlich gesendeten Zeichenauftrag statt null**, während die native Registrierung noch nicht bestätigt ist. Sie erzwingt die Ereignisreihenfolge an der Protokollgrenze; sie ist kein natürlicher Windows-Nachweis des konkreten Anwenderausfalls.

Jetzt müssen sowohl das Pufferereignis als auch der erfolgreiche native Initialisierungsabschluss vorliegen. Eine abgewiesene Registrierung verwendet den bereits vorhandenen normalen nativen Antwortweg, keine andere Schrift. Generation, Auftragskennung, Publikationssequenz, Größen- und Quittungsgrenzen bleiben erhalten. Die zusätzliche Bestätigung betrifft den einmaligen Start, nicht jeden Tastendruck.

## Fehler werden sichtbar und Daten bleiben geschützt

- Erste native Engine-Antwort und eine tatsächlich vollständig dargestellte aktuelle Projektion werden getrennt behandelt. Bis zum vollständigen Bild sind Änderungen am Skriptinhalt geschützt; keine unsichtbaren Tastatur- oder direkten Bearbeitungsbefehle.
- Ein Fehler oder ausbleibender Start zeigt im Skriptarbeitsbereich eine deutliche Meldung mit Wiederholungsaktion, Erhalt des Projekts und Hinweis auf weiter erreichbares Speichern/Export. Konkrete begrenzte native Ursachen einschließlich verfügbarer Windows-Start-/Exitcodes werden durch die asynchrone Fertigmeldung weitergereicht. Kein Skripttext, Pfad, Token oder Anmeldecode wird dafür protokolliert.
- Vorhandene native 5-s-Antwortgrenze bleibt erhalten; Schrift-/Engine-Start ist je Stufe auf 7,5 s begrenzt, der sichtbare erste Skriptabschluss hat eine 10-s-Überwachung im aktiven Skriptbereich. Das ist Fehlerschutz, keine beschleunigte Pagination oder eine gelockerte Schreibgrenze. Fehler werden nicht durch automatische Wiederholungen kurz verdeckt.
- Die Anzeige blockiert keine anderen Projektbereiche. Story Room und sichtbare Verwaltungsdaten bleiben erreichbar; reine Projektmetadaten dürfen weiterhin geändert werden. Auswahltransaktionen bleiben erlaubt. Schreiben/Undo werden nach tatsächlicher Wiederherstellung freigegeben, ohne den vom Controller gewünschten Nur-Lesezustand zu überschreiben.

Eine [negative Zwischenprobe](portable-gdi-checks/intermediate-shield-negative.log) hat die zunächst zu breite Schutzfläche über dem Story Room erkannt; diese eigene Zwischenregression wurde vor dem abschließenden Programm behoben. Der neue Vertrag prüft Bereichswechsel und sichtbare Metadatenänderungen zusätzlich zum Schreibschutz.

## Originale Schriftausgabe und Lieferkontrolle

Der GDI-Dienst stammt bytegleich aus `0363e40`, SHA-256 **`6dd32944d2d286c49384464fda52e15950335bc56e5d62f5186c6e4893dc28ab`**. Qt-Zeichenalgorithmus, Original-Courier-Prime-Ressourcen, echte 12 pt, Layout-/Glyphenberechnung und physische Anzeigeebene bleiben unverändert. Keine Ersatzschrift, künstliche Verdickung, Kontur, Größenkorrektur oder neue Textskalierung. Fachfunktionen, Standard-Spielzeitmodell, optionale Prognose, Speicherung/Drive und PDF-Worker wurden nicht geändert.

Die Prüf-ZIP wird vollständig in einen neuen Ordner entpackt. Normaler Start erfolgt aus einem anderen Arbeitsverzeichnis mit System-PATH und ohne Qt-Entwicklungspfade. Ein isoliertes WebView2-Profil schützt vorhandene Daten; es aktiviert keine Entwicklerwerkzeuge. Bildschirmaufnahmen kommen per Windows/PIL vom tatsächlichen Desktop. Die Prozessargumente werden auf fehlende Debugging-Verbindungen kontrolliert. OCR prüft sichtbare Skriptwörter, die tatsächlich getippte Testfolge und ihr Entfernen durch Undo. Zoomwechsel und Neustart erfolgen über die normale Oberfläche/Tastatur. Ein absichtlich fehlender Zeichendienst ist eine getrennte Fehlergegenprobe; dies wird nicht als natürliche Reproduktion ausgegeben.

Die gesamte entpackte Dateiliste einschließlich EXE, GDI-Dienst und DLLs wird vor/nach den Prüfungen gehasht. Die endgültige Download-ZIP enthält direkt diese getesteten Dateien, keine zweite zu entpackende ZIP und keine Testprofile oder Skripte. `STROMSCRIPT.exe` ist der Startpunkt; alle Unterordner bleiben zusammen.

## Prüfstatus

- [16 lokale Kanal-/Guard-/Projektionsverträge](portable-gdi-checks/local-contracts.json) bestanden. Protokollsimulation unter Chromium ist kein nativer Windows-Rasternachweis. Typprüfung bestanden; gemeinsamer Produktionsbuild ebenfalls erfolgreich. Vorhandene Vite-Warnungen zu öffentlichen Font-URLs/Chunkgrößen sind keine fehlenden Fontdateien: die vier echten TTFs liegen im gebauten `fonts`-Ordner.
- Abschließender tatsächlicher Windowslauf: **läuft noch; kein fertiges ZIP-Ergebnis behauptet.** Normale portable Bedienung ohne Entwicklerwerkzeuge, fehlender Dienst, GDI-Pixel-/Bedienprüfungen, unabhängige PDF-Geometrie und unveränderte Schreibbudgets bei 125/150 % werden am selben Paket geprüft. Exakte Ergebnisse, Medien und Lieferlink werden nach Abschluss ergänzt.

## Weiterhin offen

Die direkte Ursache des konkreten Ausfalls am Anwenderrechner ist ohne dortige konkrete native Fehlermeldung noch nicht bewiesen. Eine erfolgreiche synthetische Paketprüfung ist keine Abnahme jedes CALVARIA-Bestands, jeder Windows-/WebView2-Version oder GPU. Windows 10 ab 1809 beziehungsweise Windows 11 mit WebView2 bleiben das vorhandene native Ziel; keine erneute Legacy-Windows- oder CSS-Schriftforschung in diesem Fix.

Vorherige offene parallele PDF-/Eingabe- und Dauerlösch-Leistungsnachweise aus #23, persönliche Schriftbeurteilung, fehlendes Original-Bohemian, empirische Spielzeitkalibrierung und echte private Google-Gerätesynchronisation bleiben getrennt. Keine dieser Abnahmen wird durch den Startfix als erledigt markiert. Dieser Auftrag schaltet keine öffentliche Webfassung um.
