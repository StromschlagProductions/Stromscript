# Gemeinsame Browserdarstellung · Integration und Lieferung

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
