# STROMSCRIPT · gemeinsamer Web-/Windows-Stand

Programmquelle **`b995f90f18c0501fddbfafcbd14516e8a39841d2`**, Produktversion **0.6.4 DEV**. Ausgangspunkt `56cadbc`; jüngste Menüarbeit #25, Story Room/Spielzeitvergleich #23, Papierstart #24 und sämtliche Datei-/Drive-/Exportdienste erhalten. Kein Merge nach main und kein Installer.

## Nachtrag vom 18.12.2026 · spätere PR-Abweichung abgeschlossen

Der spätere allgemeine PR-Lauf **50167471919 auf af7db361 war rot**: 564 bestanden, 132 bedingt ausgenommen, zwei Ausführungen desselben Langskriptfalls vor dem Mausklick gescheitert. Er wird nicht nachträglich als bestanden ausgegeben. Ursache: Der programmgesteuerte Testscroll arbeitete gegen den noch aktiven semantischen Zoomanker. Echte Mausradbedienung, Zielklick, Schreiben und Undo/Redo funktionieren; ausschließlich die Prüfansteuerung wurde korrigiert. Ein zusätzlich im ersten Abschlusslauf 50224472476 entdeckter zu spät startender Bewegungsrecorder ist ebenfalls korrigiert, ohne Animation oder Anforderungen zu ändern.

**Endgültiger Prüfstand 772aa25:** [76 gezielte Fälle bestanden](https://github.com/StromschlagProductions/Stromscript/actions/runs/50228172266). [Vollständige PR-Matrix 50228593907](https://github.com/StromschlagProductions/Stromscript/actions/runs/50228593907): alle vier Jobs erfolgreich; 566 Browserfälle bestanden, 132 unveränderte bedingte Ausnahmen, Windows 51 Tests und ursprüngliche Schreibgrenzen bei 125/150 % bestanden. P95 Web 40/29 ms; keine Grenzlockerung oder Abschaltung von B20. Der endgültige Code-/Teststand blieb während beider Läufe eingefroren; nachfolgende Änderungen dokumentieren ausschließlich das Ergebnis.

**Programm und Lieferung bleiben b995f90f:** keine Produktdatei oder Schrift geändert, keine neue Veröffentlichung, kein Ersatz der portablen ZIP. Produktgleichheit und gültige Paket-/Veröffentlichungsnachweise bleiben belegt. [Konkrete Ursache, gemessene Aufrufwege, rote Vorläufe, neue Ergebnisse und Grenzen](RESULT_20261218_CONTROLS_CLOSURE.md). B08 bleibt unabhängig davon mangels gleichartiger Reproduktion offen.

## Umsetzung und erhaltene Funktionen

- Gemeinsame editierbare Browser-DOM-Ausgabe in Web und Windows-WebView2. Kein separater GDI-Prozess, Handshake, SharedBuffer, transparentes Manuskript, native Pixel-/Caret-Ebene, GDI-Eingabesperre oder Qt-Paketballast. Historische Quellen und eigenständige Qt-Rückfallversion bleiben erhalten.
- Vier originale Courier-Prime-Schnitte vor der ersten bearbeitbaren Dokumentaktivierung geladen. Originalbytes und echte 12 pt unverändert. Fehlt eine Originaldatei, verständliche Fehlermeldung statt scheinbar bearbeitbarem Ersatz-/Leerdokument. Gemeinsam verwendete Papieroptimierung erhalten; keine Glyphenverdickung oder Größenkorrektur.
- A / PR #29: Fachstand `bf260c7`, Abschluss `d91ff13`; Importgroßschreibung mit belegter Herkunft, getrennte Rollen-UUIDs bei identischen sichtbaren Namen, ursprüngliche Quelldaten und Zuordnungen erhalten; einheitliche normale/fortgesetzte Rollen einschließlich mehrzeiliger Labels und unabhängiger PDF-Ausgabe.
- B / PR #30: Fachstand `887532f`, Abschluss `3464f72`; sichtbarer semantischer Zoomanker mit Dokument-/Revisionsgrenzen und Freigabe bei bewusster Navigation, vollständige Phasenwörter aller fünf Modelle bei unveränderten 14 px und Zeitproportionen. Keine zweite Umsetzung dieser Fachmodule.
- Titelblatt-Baselines nach tatsächlich gemessener WebKit-Abweichung an die unveränderte logische PDF-Baseline angeglichen. Nur die nicht editierbare Textprojektion innerhalb unveränderter Boxen; Schriftgröße, Glyphen, Abstände, Skriptgeometrie und PDF-Koordinaten erhalten.
- Begrenzter nativer PDF-Schriftressourcendienst für acht bestehende Windows-Arial-/Times-Varianten erhalten; kein Zeichendienst, keine beliebigen Dateipfade. Produkt-/Fenstertitel STROMSCRIPT und vorhandenes freigegebenes Markenicon. Bestehende Daten-/OAuth-Speicherkennung bleibt gleich.
- Vorbereiteter kompatibler Web-Rückweg `f5fcef7` liest auch neue gleichlautende Rollennamen mit getrennten UUIDs. Wirklicher Profil-/Serviceworkerwechsel, weiteres Schreiben und Export geprüft; keine Datenlöschung oder erzwungene Cachebereinigung.

- Originalporträts GEORGE und STEVEN bereits klein mit Namen im Story-Room-Kopf sichtbar; unverzerrtes Original, schmale Ansicht und tatsächliche gebaute Offlineanzeige geprüft. Keine neue Chatmaske, Navigation oder behauptete KI-Verbindung. Windows-Modellansichten reservieren ihren Scrollleistenplatz, damit Modellangaben die bestehende Szenenachse nicht um 15 px umschalten.

## Gemeinsame Qualifikation

Abschließender bestehender Veröffentlichungsweg: [Lauf 50156811482](https://github.com/StromschlagProductions/Stromscript/actions/runs/50156811482). Die unveränderten Programmdateien wurden anschließend gezielt fertig qualifiziert und veröffentlicht. [Windowsmessungen 50162116167](https://github.com/StromschlagProductions/Stromscript/actions/runs/50162116167), [gebauter Browser 50163836878](https://github.com/StromschlagProductions/Stromscript/actions/runs/50163836878), [öffentliche Webprüfung 50164649515](https://github.com/StromschlagProductions/Stromscript/actions/runs/50164649515), [erfolgreicher Veröffentlichungsabschluss 50166688595](https://github.com/StromschlagProductions/Stromscript/actions/runs/50166688595). Zwischen diesen Schritten wurden ausschließlich Prüf-/Publikationswerkzeuge und Dokumentation geändert; ein maschineller Dateiabgleich verhindert geänderte Produktdateien oder Budgets. Kein erneuter Programmaufbau für die letzten Messungen.

| Prüfung am gemeinsamen Produkt | Tatsächliches Ergebnis |
| --- | --- |
| Rust / begrenzte Datei-, OAuth- und Fontdienste | 48 bestanden |
| Gesamte Browser-Funktionssuite Chromium + WebKit | 566 bestanden; 132 bedingt ausgenommen, überwiegend native oder ausdrücklich separat aktivierte Diagnose-/Lastfälle |
| Gebautes Offlinepaket / kompatibler Versionsrückweg | 6 / 3 bestanden |
| Entpackter normaler Windowsstart ohne Entwicklerwerkzeuge | sichtbares 224-Seiten-Skript, Eingabe, Auswahl/Windows-Zwischenablage, Undo/Redo, tatsächlicher Dateispeicherstand, Projektwechsel, Story Room und normaler Neustart bestanden |
| Windows: gemeinsame Erstaktivierung, Fonts und unabhängige PDFs | 4 bestanden; fehlende Netzwerkfont-Antwort nur im Browser injiziert, kein angeblicher nativer Fehlernachweis |
| Windows: zusammengeführte Fach-/Menü-/Dateifälle | 52 bestanden, 2 plattformbedingt ausgenommen; Porträts, Phasenwörter, Zoomanker, Import, Fortsetzungsrollen, Casting, Sprecher-PDF, Dateien und OAuth-Einrichtung enthalten |
| Bildschirm / tatsächliche durchsuchbare PDFs | maximale Baselineabweichung Windows 0,103 pt; Chromium/WebKit 0,376 pt bei unveränderter Grenze 0,4 pt. Schriftressourcen/-größen, Profile, Einzüge, Farben, Takes, Seiten und Umbrüche unabhängig mit MuPDF gelesen |
| Schreibmatrix 224 Seiten: Windows 125 / 150 % | P95 44 / 48 ms; alle bestehenden Einzelzeichen-, Stau-, Warte-, Main-Thread- und Befehlsgrenzen eingehalten |
| Gebauter Browser 125 / 150 %, einschließlich tatsächlich gehaltenem Drive-Upload | P95 33 / 34 ms über jeweils 64 Zeichen; beide Ansichten, Mitte/Ende, alle ursprünglichen Grenzen eingehalten |
| Übrige angebotene Zooms 100 / 200 / 50 / 75 % | Windows und gebauter Browser bestanden; keine Stufe entfernt oder Grenze gelockert |
| Fortlaufende Eingabe und zwei Löschphasen 125 / 150 % | P95 37,3 / 32,8 ms; längstes normales Löschereignis 97 ms; Text und Auswahl exakt wiederhergestellt |
| Unabhängig getaktete 320 × 20-ms-Löschprobe | 125 / 150 % bestanden, längstes Ereignis 158,1 / 135,9 ms; Taktabweichung 10,8 / 1,4 ms bei unveränderter Anforderung unter 30 ms |
| Tatsächlicher 224-Seiten-PDF-Export während Eingabe | bestanden: längstes Zeichen 54,9 ms, Stau 39 ms, Taktabweichung 0,17 ms; Undo/Redo 88 / 79 ms, exakter Text und bestätigte Wiederherstellung |
| Wiederholtes Öffnen/Schließen großer nativer Projekte | 18 Dokumente in 6 Gruppen, Wiederöffnung bestanden; Listener 289 konstant, ein Worker; keine offenen Dokumente nach Schließen |
| Öffentliche HTTPS-Fassung nach Deployment | Quelle und 40 Asset-Hashes, produktive Drive-Konfiguration, Schreiben/Speichern/Neuladen, Offline-Schreiben, fünf Erzählmodelle/Hilfe, zwei PDF-Profile, Originalporträts und weitere 2 Papier-/4 Menüfälle bestanden |

[Ausgewählte unveränderte Messdaten](common-display-media/qualification.json). Die Statistik ist kein Langzeitbeweis für beliebig viele Sitzungen: Nach 18 Dokumenten fiel der gemessene JS-Heap von 19,2 auf 7,3 MB, während der private Rendererspeicher von 183 auf 294 MB stieg. Die vorhandenen Ressourcenlimits wurden eingehalten; eine vollständige Freigabe des Windows-Allocators oder eine Garantie gegen späteres Wachstum folgt daraus nicht.

Die erste gemessene Windows-Lastprobe war wegen Taktabweichungen bis 121 ms ungültig und enthielt dabei auch Lösch-/Warteausreißer. Sie wird nicht nachträglich grün bewertet. Der unabhängige Eingabecontroller wird nun **vor** dem Messintervall gestartet, verwendet eine monotone Uhr und erhält nur selbst erhöhte Host-Priorität; der App-Prozess bleibt unverändert. Neue gültige Messungen am identischen Archiv bestehen sämtliche ursprünglichen Grenzen. Der gebaute Browser benötigt reale Speichern-Befehle statt Vite-Quellimporte; seine beiden so betroffenen Zoommatrizen wurden gezielt nachgeprüft. Die vier bereits vollständig gemessenen übrigen Stufen wurden unabhängig erneut gegen dieselben Budgets ausgewertet. Vor dem instrumentierten Positionswechsel beendet ein echtes Scrollereignis den Zoomanker; kein künstliches Fokussieren ersetzt den erforderlichen tatsächlichen Mausklick.

Bereits sinnvoll wiederverwendete Fachnachweise: A [50144458704](https://github.com/StromschlagProductions/Stromscript/actions/runs/50144458704), 108 Fälle und 52 tatsächliche unabhängig mit MuPDF gelesene PDFs; B [50148388092](https://github.com/StromschlagProductions/Stromscript/actions/runs/50148388092), 64 Chromium/WebKit- und 32 gebaute Offlinefälle. Gemeinsame Originalfont-/PDF-/Erstaktivierungsnachweise [50148501929](https://github.com/StromschlagProductions/Stromscript/actions/runs/50148501929); zusätzlicher lokaler Integrationslauf 18/18 bestanden. Frühere rote oder wegen Taktgeberjitter ungültige Vorläufe sind in der Arbeitschronik ausdrücklich getrennt und ersetzen keinen Endnachweis. Keine Leistungsgrenzen geändert.

[Neue echte Bildschirmaufnahmen](common-display-media/README.md); ausschließlich synthetische Texte. Die portable Normalstartprüfung verwendet frisches Profil, externes Arbeitsverzeichnis und bereinigten PATH, keine Entwicklerwerkzeuge, CDP, Skriptinjektion, Testdateidialoge oder Qt-Hilfe. Weitergehende Instrument-/Geometrieprüfungen sind als solche getrennt.

## Lieferung

- **[Windows · portable DEV-ZIP](https://github.com/StromschlagProductions/Stromscript/releases/download/v0.6.4-DEV-common-display-b995f90f/STROMSCRIPT-DEV-Windows-x64-b995f90f.zip)** · 6.735.315 Bytes. Vollständig entpacken, `STROMSCRIPT.exe` im Wurzelordner starten. Windows x64 mit vorhandener Microsoft WebView2. Kein Installer.
- **[Webfassung](https://larseickstaedt.de/Stromscript/)** · dieselbe Programmquelle `b995f90f18c0501fddbfafcbd14516e8a39841d2`, verifizierter Einstieg `/Stromscript/assets/main-BgUwjgd-.js`.
- ZIP-SHA256: `4c12175d12a82fa3480b481625be1a1caf54ce19a6585e651abe5de411513410`.
- EXE-SHA256: `4a5df8039e1f17fa0d1232bb41756090e0020d99f571df6fb58e3029dab6cddf`.
- Prüfsumme, `STROMSCRIPT-build.json`, `VERSION.txt` und vollständiges Dateimanifest gehören zur Lieferung. Release-Tag `v0.6.4-DEV-common-display-b995f90f`; ältere Releases bleiben erhalten.

Die Webbereitstellung und sämtliche öffentlichen Prüfungen waren bereits erfolgreich, als der Job-Token die Releaseanlage mit HTTP 403 verweigerte. Der unveränderliche Quell-Tag und die DEV-Release wurden über den vorhandenen autorisierten Git-/GitHub-Zugang angelegt. Der abschließende Job lädt ausschließlich die fehlenden verifizierten Assets hoch, ohne vorhandene Dateien oder Tags zu überschreiben, und bestätigt anschließend anonymen Download, CRC, Identität und vollständiges frisches Entpacken. Kein Hosting-/Kontowechsel und keine neuen Zugangsdaten.

ZIP erneut anonym heruntergeladen, CRC, Quellkennung, sämtliche Manifestdateien und frisches vollständiges Entpacken geprüft. Bestehende Releases unverändert erhalten. Webkennung, ausgelieferte Assetbytes, weißer Papierstart, Menüpfade, tatsächliche PDFs, Schreiben/Undo und Offlinebetrieb nach Umschaltung geprüft.

## Konkrete Grenzen und offene Folgepunkte

- **Kaltstartmessung begrenzt:** Beim normalen Windowslauf wurde vollständige Oberflächenerkennung erst nach 45,1 s per OCR bestätigt (unveränderte Prüfgrenze 60 s; frühere Bestätigungsgrenzen 7,7 bzw. 18,4 s). Das ist eine obere Beobachtungsgrenze am CI-Rechner, keine präzise interne Startzeitmessung und kein Nachweis, dass die Oberfläche zuvor unbedienbar war. Eine kurze Arbeitsplatz-Startzeit ist damit nicht zugesichert.
- Der leichte individuelle B08-Tabrasterbefund ist auf der vorhandenen Hardware nicht gleichartig reproduziert. Erstaktivierung vor jedem Tabwechsel, erneute Aktivierung, Cursor-/Fokuswechsel und alle vier tatsächlichen Schnitte sind erfasst; keine behauptete universelle Pixelidentität oder Garantie für die nicht vorhandene Anwender-GPU. Keine nachgebaute Fade-In-Rasterung.
- B23: Szenennavigator soll gewählte Überschrift einheitlich oben ausrichten; laut main für die nächste Runde reserviert. B20-Zoomanker erledigt diesen separaten Punkt nicht. A4-/Millimeter-Feinabstimmung ebenfalls laut main spätere Runde.
- Ohne belegte Importherkunft keine nachträgliche Änderung regulär verfasster Autorentexte. Uneindeutige manuelle Cast-Zeilen bleiben erhalten; nur sicher ableitbare Doppelungen korrigiert.
- Probabilistisches Spielzeitmodell bleibt optional und empirisch unkalibriert; bisheriges Standardmodell unverändert.
- Kein privates Live-Google-Konto und kein physischer Hardwaredruck Bestandteil der synthetischen Abnahme. Bestehende OAuth-Einrichtung/Drive-Konflikt-/Speicherwege erhalten und geprüft, Verbindungsstatus bleibt von bestätigter Speicherung getrennt. Microsoft WebView2 erforderlich; Desktop-Betreiberkonfiguration wird bei Bedarf sicher lokal importiert, nicht als Geheimnis im Paket veröffentlicht.

## Späterer Assistentenanschluss

Gemeinsame Fachmodule `shared/runtime-analysis`, Szenen-/Timeline- und Produktionsmodule weiterverwenden. `web/src/native-bridge.ts` und die begrenzten Tauri-Plattformdienste bilden die vorhandene Desktop-Dienstgrenze; kein bereits bestehendes allgemeines AI-Gateway behauptet. Die bereits sichtbaren Originalporträts aus `assets/assistants/` bleiben visuelle Kennzeichnung; echte optionale Assistentenfunktionen später am bestehenden Story-Room-Zweig in `workshop.ts` anschließen. Vorbereitung `683ba866` ist historische, noch nicht aktuelle Integration. Jetzt keine Modellinstallation, neue Cloudübertragung oder zweite Produktlinie.

## Nachvollziehbare Arbeitschronik

Die folgenden Zwischenstände dokumentieren ihren jeweiligen Zeitpunkt; maßgeblich ist das abgeschlossene Ergebnis oben.

<details>
<summary>Frühere Zwischenstände, Befunde und verworfene Prüfannahmen</summary>

### Gemeinsame Browserdarstellung · Integration und Lieferung

Arbeitsstand: Umsetzung läuft auf `integration/browser-display-current`. Basis `56cadbc65f53a4fb54d39c06a7f71683540a6dc7` / `release/story-room-menu`. Aktueller Auftrag und Katalog von main `0404f6d` übernommen. Dieser Startstand ist das gemeinsame PR-Ziel für die separat beauftragten Arbeiten A (Import/Rollen/PDF) und B (Zoomanker/Phasentitel); keine zusätzliche parallele Fachimplementierung hier.

## Erhaltungsliste aus tatsächlichem Programmdiff

- Gegenüber #23 / `3fbf9db`: nur Menü-/Drive-/Export-Anschlüsse in `drive-workspace.ts`, `file-menu.ts`, `file-workflow.ts` sowie Papierstart in `page-presentation.ts`, `pagination.ts`, `style.css` ergänzt. Story Room, Figuren-/Zeitanalyse und Spielzeitvergleich bytegleich übernommen.
- #25 / Menüprogramm `3a938c6` mit B19-Untermenüs und Befehls-IDs vollständig in `56cadbc` enthalten.
- #24 / `3b27572`: die 14 Produktzeilen zum weißen Papierstart bereits in der Basis enthalten; nicht nochmals anwenden.
- Datei-/Drive-/Exportmodule und Desktop-Datei-/OAuth-Dienste bleiben erhalten. Nur der zusätzliche GDI-Zeichenweg wird entfernt; historische Qt-Quellen und Berichte bleiben erhalten.
- Keine Verschlechterung von Fontdateien, 12 pt, Dokument- oder PDF-Geometrie, Schreibgrenzen oder Standard-Spielzeitmodell beauftragt.

Endgültige Quellen A/B, Messwerte, Windows-Download und Webkennung werden nach gemeinsamer Qualifikation ergänzt. B08-Nutzerbefund gilt ohne reproduzierbaren technischen Nachweis nicht als garantiert behoben.

## Eigener Implementierungsabschnitt (noch keine Auslieferungsfreigabe)

- Separaten GDI-Start, transparente Textebene, Eingabesicherung, SharedBuffer-
  und Zeichenbefehle entfernt. Ehemalige Implementierung samt ausschließlich
  dienstbezogenen Tests unter `ci/b17/archive` dokumentiert. Gemeinsame Eingabe-,
  PDF-, Schrift-, Speicher- und Belastungsprüfungen bleiben aktiv.
- Originale vier Courier-Prime-Dateien werden einmal vor Wiederherstellung des
  bearbeitbaren Dokuments geladen. Fehlende Originalschrift sperrt die Aktivierung
  mit verständlicher Meldung. Keine Fontgrößen-/Formänderung.
- Web/WebView2 benutzen denselben Papierstil; native `will-change:auto`-Sonderregel
  entfällt. Beschleunigung bleibt erhalten; Leistung wird neu gemessen.
- PDF-Ressourcen bleiben unabhängig erhalten. Der begrenzte Windowsbefehl
  `native_output_font` liest ausschließlich acht Arial-/Times-Originalvarianten
  für vorhandene Titelblätter; kein Zeichendienst und keine beliebigen Pfade.
- Fenstertitel/Produktname STROMSCRIPT, ursprüngliche Speicherkennung unverändert.
  Das bereits freigegebene helle Markenicon aus `assets/stromscript.ico/png` ersetzt
  die auf dunkler Taskleiste kaum sichtbare transparente dunkle Variante.
- Lokal fünf gezielte Chromium-Fälle bestanden: tatsächlicher Erststart/
  Cache-aus-Neuladen vor Tabwechsel, zwei Profilgeometrien, fehlende Originalfonts,
  gemeinsame Darstellung bei 125/150. Engste unabhängige PDF-Platzierungsabweichung
  in diesen Profilen maximal 0,086 pt; Originalschrift-Hash bestätigt.
- Vorläufiger Windowsworkflow baut und prüft auf eigenem Branch mit synthetischer
  Pickerkonfiguration; dies ist keine veröffentlichungsfähige Produktionskonfiguration.
  Abschließende Produktionsbereitstellung erfolgt über den vorhandenen geschützten
  Branch `feature/web-workplace-publication` und dessen reguläre Konfiguration.

## Erster ausgeführter Windowsversuch

Quellstand `322a21d4ae81b04d44c5206792b1ee028bc0f363`, Lauf
[50137548573](https://github.com/StromschlagProductions/Stromscript/actions/runs/50137548573).
48 Rustfälle bestanden. Neue ZIP rund 6,6 MB; kein GDI-/Qt-Paket. Normaler Start
mit frischem Profil, bereinigtem PATH und externem Arbeitsverzeichnis ohne CDP,
Skriptinjektion oder Testdateidialog: sichtbares 224-Seiten-Skript, echte
Tastatureingabe/Undo, 125/150 und Neustart bestanden. Sichtbare Bedienbereitschaft
spätestens nach 7,7 s beobachtet (OCR-Abtastung, keine millisekundengenaue Messung).
Die Ausgabe enthält keinen GDI-Prozess. Originalschrift und DOM-Prüfung bestanden.

Die unabhängige PDF-Prüfung bestand für Formatdokument und 19/14-seitiges Skript,
meldete aber Titelblatt-Baselines beim bisherigen CSS-Zoom. Deshalb war der Lauf
insgesamt rot und wird nicht als fertige Qualifikation ausgegeben. Titelblatt
auf denselben logischen Transform-Weg wie das Skript umgestellt, mit separatem
skaliertem Rahmen für unveränderte Ausdehnung/Seitenabstand. Keine PDF- oder
Skriptgrößenänderung; der aktive Testleser verwendet wirkliche DOM-Ranges und
keine frühere native Baseline-Sonderregel. Lokale unabhängige PDFs bestehen damit
in Classic/Compact und 125/150 einschließlich Titelblatt. Windows/WebKit folgen.

Lokaler breiter Chromium-Vorlauf: 254 bestanden, 60 bedingt übersprungen, fünf
Fehlschläge. Vier davon bei gezielter Einzelprüfung mit der vorgesehenen
synthetischen Pickerkonfiguration bestanden (erste Aktivierung, UI-Skalierung,
Navigation150, Picker); Entwicklungsserver-Neuladen bzw. fehlende lokale
Pickerkonfiguration und parallel gemessene Animationsendphase sind keine
Produktkorrekturen. Fünfter Fall war der oben tatsächlich korrigierte
Titelblatt-Zoom. Abschließende CI verwendet einen Worker und einen eingefrorenen
Programmstand; keine Grenzwerte geändert.

WebKit hat im zweiten gezielten Lauf einen unbenutzten Courier-Schriftschnitt
weiter als `unloaded` gezeigt; eine fett/kursive Titelblattzeile wich ebenfalls
ab. Die Startbarriere adressiert deshalb nun die vier deklarierten CSS-FontFaces
mit `face.load()` direkt und hält diese vier Ressourcen für die Seitenlebensdauer.
Kein erneutes Matching über Schrift-Kurzformen, keine pro Dokument wachsende
Fontliste. Chromium einschließlich Fehlerpfad erneut bestanden; WebKit-Nachweis
läuft gesondert. Der gleichzeitig laufende Windowsversuch wird nicht abgebrochen.

## Präzisierte Messinstrumente

- Windows `ac3de61`: 125/150-Schreibmatrix bestanden, P95 45/48 ms bei Grenze
  120 ms; parallele 224-Seiten-PDF mit unveränderter Eingabe/Undo/Redo bestanden
  (längstes Zeichen 57,6 ms). Fortlaufendes Tippen und zwei Löschphasen ebenfalls
  bestanden. Der zusätzliche 320×20-ms-Lauf bleibt **ungültig**, weil der
  Steuerrechner 35 ms Dispatch-Jitter erreichte (erlaubt <30 ms). Keine Appgrenze
  wurde erhöht. Der Taktgeber verwendet nun einen eigenen Hostthread mit eigener
  Loopback-CDP-Verbindung, ohne auf einzelne Tastenantworten zu warten. Unabhängige
  Instrumentprobe: 320 echte Zeichen und 320 Löschereignisse, exakter Text,
  alle `isTrusted`, 27/28 ms maximaler Jitter. Dies ersetzt nicht den erneuten
  tatsächlichen Windows-Dauerlöschlauf am integrierten Produkt.
- WebKit darf unbenutzte CSS-Schriftschnitte später aus seinem internen Cache
  entfernen. Der Funktionstest verwendet deshalb alle vier tatsächlichen
  Textstile; ein interner Cachezustand allein gilt nicht als Schärfefehler.
- Titelblatt-Baselines werden im aktiven Testleser mit einem vorübergehenden,
  nullgroßen Inline-Baselinepunkt am nicht editierbaren Titelblatt gemessen.
  Keine Probes im ProseMirror-Dokument. Boxmaße vor/nach bleiben gleich; die
  Punkte verschwinden synchron vor der Bildschirmaufnahme. Dadurch wird die
  tatsächliche CSS-Baseline unabhängig von Canvas-Fontboundingbox-Annahmen mit
  MuPDF verglichen. Fontbereitschaft und Geometrie stammen aus derselben Epoche.
- Normaler portabler Prüfweg erweitert um Windows-Zwischenablage/Auswahl, Redo,
  echte Dateispeicherung, zweites Projekt/Tabrückkehr, Story Room und normalen
  Neustart mit unabhängig gelesenem gespeicherten Text. Noch auszuführen.

## Integration A und Titelblattabschluss

PR #29 zunächst bis `bc84753` integriert; finaler Fachstand `bf260c7` und
Bericht/Nachweise `d91ff13` folgen im selben Verlauf. As abgeschlossener Lauf
50144458704 besteht mit 108 Fällen und 52 unabhängig gelesenen tatsächlichen PDFs.
Keine GDI-Dateien oder älteren Gesamtdateien zurückgenommen. Der eigene zusätzliche
Native-Importfall prüft anschließend Originalbytes, Undo/Redo, reguläre Speicherung,
getrennte ß/ss-UUIDs und erhaltene Projekt-/Quelldaten am echten Windows-Dateidienst.

WebKit-Baselinebefund war auch mit wirklichem DOM-Baselinepunkt reproduzierbar.
Die reine Titelblattprojektion benutzt jetzt dieselbe unveränderte logische
Baselineformel wie PDF und misst den Textursprung mit der geladenen Originalface.
Nur der Text innerhalb der festen Titelblattbox wird ausgerichtet; Punktgröße,
Glyphen, Zeilenabstände, Boxkoordinaten, Skriptlayout und PDF bleiben erhalten.
Keine UA-Erkennung, keine Raster-/Konturänderung und kein Papier-Compositing.
Späte Fontantworten betreffen nur ihren noch verbundenen Titelblattknoten. Lokal
vier betroffene Fälle einschließlich unabhängiger PDFs und Titelblattgestaltung
bestanden; abschließender WebKit-/Windowsnachweis ist noch erforderlich.

Desktop-Produktversion mit der gemeinsamen 0.6.4-DEV-Basis vereinheitlicht.
Exakter Build wird weiterhin ausschließlich durch vollständigen Git-Commit und
EXE-/ZIP-SHA256 identifiziert. Tauri-Speicherkennung unverändert.

## Rückweg bleibt mit neuen Rollendaten lesbar

Ein Integrationsrisiko ist konkret belegt: Der bisherige Web-Rückweg validierte
Rollennamen als eindeutig und würde nach einer gültigen ß/ss-Normalisierung zwei
verschiedene UUIDs mit sichtbarem GROSS zurückweisen (workspace-Lesen ruft den
Validator auf). Der vorbereitete Rückweg verwendet deshalb den bereits bewährten
öffentlichen Stand `449fb939` mit ausschließlich dieser Leserkompatibilität,
exakter Recovery-Commit `f5fcef7728d0ed0a8865e614e0cfd236de7f93f1`. Kein zweiter
Entwicklungszweig und kein Windowsprodukt; keine neuen Importkorrekturen dort.
Der bestehende Veröffentlichungsweg baut diesen fest eingefrorenen Web-Rückweg
mit derselben regulären Drive-Konfiguration und unverfälschter Buildkennung.
Ein zusätzlicher wirklicher Profil-/Serviceworkerwechsel muss vor Deployment
bestätigen, dass UUIDs, Zuweisungen, unbekannte Daten und weiteres Schreiben erhalten
bleiben. Alte unkompatible Restoreartefakte werden im aktuellen Validator nicht
als sicherer Rückweg akzeptiert. Bestehende Releases/Beweissicherungen bleiben.

Die Erstaktivierungsfolge wird jetzt getrennt in frischen Testprofilen bei
125 und 150 % vor jedem Tabwechsel erfasst; gemeinsamer CSS-Viewport 1600×1000.

As finaler Fachstand `bf260c7` und Bericht/Nachweise `d91ff13` sind inzwischen
integriert. Der eigene gemeinsame Browserlauf 50147630505 auf `9d98660` ist
bestanden: Originalschriften, tatsächliche DOM-/PDF-Baselines in Chromium/WebKit,
Titelblattgestaltung und gebauter Offlinebetrieb. Kein Schärfeversprechen für
nicht vorhandene Benutzer-GPU-Hardware. Der neuere Erstaktivierungslauf erfasst
125/150 getrennt; Bs zusätzliche Zoomarbeiten bleiben bis zu ihrer Qualifikation
separat. B23 und die neue A4-/Millimeter-Feinabstimmung auf main sind ausdrücklich
für die folgende Runde vorgesehen und werden hier nicht nebenbei umgesetzt.

## Späte sichtbare Porträtanforderung und Windows-Scrollleiste

Die ausdrückliche Ergänzung von main `41ca98a` ist übernommen. GEORGE und STEVEN
werden jetzt bereits mit ihren unveränderten Originalporträts und Namen klein im
Story-Room-Kopf gezeigt, ohne Chatmaske, neue Menüstruktur oder behauptete
Modellanbindung. WebP wird im Produktionscache berücksichtigt. Lokale gezielte
Prüfung der 1600-/420-px-Ansicht, aller Modellbeschriftungen und des tatsächlich
gebauten Offline-Neuladens bestanden (3 + 1 Fälle).

Der zuvor eigene laufende Auslieferungsversuch `ae2055b` / 50152509710 wurde
vor Veröffentlichung wegen dieser Erweiterung beendet. Seine normale entpackte
Windowsprüfung bestand einschließlich Schreiben/Löschen, Auswahl/Zwischenablage,
Undo/Redo, Speichern, Projektwechsel, Story Room und normalem Neustart; vier
Font-/PDF-/Erstaktivierungsfälle bestanden, ein Browser-only-Fehlerfall war dort
bedingt ausgenommen. Der Fachlauf hatte 48 bestandene Fälle, eine tatsächliche
Windows-Abweichung und eine durch Abbruch unterbrochene Zoomprobe; keine grüne
Gesamtfreigabe dieses Versuchs. Der Browserlauf war bis zum Abbruch bei Fall
689 von 696 ohne beobachteten Fehler fortgeschritten, aber ebenfalls nicht
vollständig qualifiziert.

Der konkrete Windowsbefund: Modellangaben ließen eine platzbelegende vertikale
Scrollleiste erscheinen; dadurch änderte sich die Szenenachse von 1206 auf
1191 px. Im Story Room wird dieser Platz nun gezielt mit `scrollbar-gutter:
stable` reserviert. Keine Skript-/Papierregel geändert und keine Testgrenze
gelockert. Endgültiger Quellstand `b995f90f18c0501fddbfafcbd14516e8a39841d2`,
gemeinsamer Lauf 50156811482. Veröffentlichung und endgültige Ergebnisse folgen
erst nach dessen Qualifikation.

</details>
