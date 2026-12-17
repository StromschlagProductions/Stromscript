# B17 – isolierter Integrationsversuch in der gemeinsamen Anwendung

> **Aktueller benutzbarer Windows-Vergleichsstand:** [B17_CURRENT_RESULT.md](B17_CURRENT_RESULT.md) mit Programmcommit, Paket und tatsächlichen Messwerten.

> **Fortsetzung:** Dieser Bericht dokumentiert den historischen Ganzbildversuch und dessen damalige negative Endquittung. Der aktuelle, fortgesetzte Zeilen-/RGBA-Weg mit seinen tatsächlichen Prüfungen und offenen Punkten steht in [B17_LINE_PIPELINE.md](B17_LINE_PIPELINE.md). Die damalige Zweistundengrenze gilt für die ausdrücklich beauftragte Fortsetzung nicht.

Basis: Menüprogramm `b826f3423af5e89c81411ecba05211f7acd30b11`, eigener Branch `feature/b17-native-surface`, Draft-PR #15. Die bestehende Arbeitsversion/PR #13 bleibt erhalten. Kein Merge, Release oder produktives Deployment.

## Referenz und tatsächlich übernommene Teile

Claudes Referenz ist `fix/b17-qt-gdi`, `0e06526e6cbb2558628dbe1d35520d1785e37c18`, erfolgreicher Lauf 49891779903. Seine 284-Seiten-Messungen und die persönliche Zustimmung zur Schriftprobe sind Referenznachweise; sie qualifizieren die neue Integration nicht.

Übernommen werden derselbe Qt-6.8.3-Windows-Plattformweg `windows:fontengine=gdi`, die unveränderten vier Courier-Prime-Ressourcen und der tatsächliche Engine-Nachweis über Qt-FontPrivate. Der Fallback-Verbund wird wie in Claudes Nachweis bis zur ersten wirklichen Font-Engine aufgelöst. Kein nachgebauter Qt-Produkteditor: Ein kleiner Qt-Gui-Dienst besitzt ausschließlich die Zeichenausgabe, weder Dokumentmodell noch Undo, Speicherung, Drive oder Spielzeit.

## Ausgeführter Versuch

Eingabe, Cursor, Auswahl, Zwischenablage, Undo, Pagination und Dateiinhalte bleiben beim aktuellen ProseMirror-Editor. Der Adapter ermittelt sichtbare Textläufe aus dessen tatsächlichem Layout. Ein fest gebündelter Dienst verarbeitet sie über private Pipes; Rust wartet darauf außerhalb des UI-Threads. Qt zeichnet echte Courier Prime in der vorhandenen Punktgröße (normaler Skripttext 12 pt) in ein Bild. Die Anwendung zeigt die bestätigte native Ausgabe über dem unveränderten Editor. Keine Ersatzschrift, künstliche Verdickung, Kontur, Schatten oder veränderte Dokumentgröße.

Die Browsergeometrie bleibt maßgeblich; Qt-Layout/Zeilenumbruch des alten Produkts wird nicht parallel eingeführt. Das erhält die bestehende Semantik, beweist aber noch keine ausreichende Übereinstimmung von Glyphenraster, Grundlinien, Auswahl und PDF. Die transparente Bild-Zielfläche entspricht nicht automatisch dem bereits persönlich betrachteten Qt-Fenster. Genau dieser Unterschied muss praktisch verglichen werden.

Antworten werden an Dokumentobjekt und Aktualisierungsnummer gebunden und bei veraltetem Stand verworfen. Der Adapter schreibt keine Projektdateien und hat keine eigene Undo-Historie. Es gibt kein neues pauschales Shell-/Dateisystem-Plugin und keinen frei wählbaren Programmpfad.

## Bisherige Ausführungen

- `4e1c0f9`: erster Windows-Lauf 49897718242 scheiterte an der CMake-Anforderung eines nicht separat vorhandenen Qt6GuiPrivate-Pakets. Der von QtGui exportierte private Target ist vorhanden; korrigiert.
- `12be07f`: Lauf 49898216759 baut Qt-Dienst, aktuelle Web-Oberfläche und Tauri-EXE und stellt ein Paket bereit. Der Funktionstest scheitert schon am Start (`status=failed` vor dem Dateiimport); die eigentliche Ursache war in diesem Lauf noch nicht ausgegeben. Keine erfolgreiche Schrift-/Schreibabnahme; Leistungsprüfung blieb übersprungen.
- `a5f0849`: leere/unsichtbare Arbeitsfläche wird nicht mehr als Zeichenauftrag verschickt. Pagination invalidiert die Projektion; andere lokal importierte Schriften werden ausdrücklich nicht durch Courier Prime ersetzt. Unterstreichungen bleiben in ihrer bestehenden Dekoration statt doppelt gezeichnet zu werden. Lauf 49900106139 prüft den gebündelten Dienst direkt vor der Anwendung: **Engine/Schrift/12 pt/Rasterantwort bestätigt**. Der integrierte Test scheitert anschließend mit dem konkreten Fehler **`Command native_gdi_render not allowed by ACL`**. Der neue Befehl fehlte in AppManifest und der expliziten Capability. Die vorherige Einordnung allein als leerer Startzustand war unvollständig; die zusätzliche Leerflächen-Abfrage behob diese Sperre nicht. Keine Leistungsprüfung ausgeführt. Die UI-Bereitschaft wurde in diesem Instrumentierungslauf nach **5.979 ms** erreicht; GDI war dabei noch nicht aktiv und diese Zeit ist keine erfolgreich integrierte Font-Startzeit.
- `b1ea4e9`: AppManifest/Capability erlauben jetzt ausschließlich zusätzlich `native_gdi_render`; keine pauschalen Rechte. Neuer Windows-Lauf 49901780317 prüft den tatsächlichen integrierten Weg. Endstatus unten ergänzen.
- Lokale Protokollprüfung mit ausdrücklich simulierten PNG-Antworten: sichtbarer synthetischer Text wird korrekt erfasst; Dokumentobjekt/Auswahl bleiben identisch, Schreiben und Undo funktionieren. Dies ist **kein GDI-Rasternachweis**. Typprüfung und vier lokale Adapter-/Menü-/Bewegungsfälle bestanden.

Der modifizierte Schreibtest misst im GDI-Versuch bis zum Eintreffen und Zeichnen der nativen Glyphengrafik einschließlich Pipe, Rasterisierung und PNG-Decodierung; ein früher Browserframe ersetzt diesen Nachweis nicht. Alle ursprünglichen Grenzen bleiben bestehen. Startup wird getrennt bis zur bedienbaren Oberfläche erfasst; die zusätzliche erste GDI-Bereitschaft nach synthetischem Dateiimport wird separat ausgewiesen. Die CDP-Verbindung bringt Messauflösung/Instrumentierungsaufwand mit sich.

## Ausdrücklich verbleibender Umfang

B17 ist noch nicht erledigt. Erzeugte Nummern, Klammern und weitere Dekorationen verwenden teilweise weiter WebView2. Der Versuch fällt beim Scrollen und während der Navigation zeitweise auf vorhandene Web-Schrift zurück; das ist keine fertige Schriftlösung. Die transparente Rasterfläche muss mit der akzeptierten Qt/GDI-Referenz verglichen werden. Zwischenablage, sichtbarer Cursor/Auswahl, schnelles Scrollen, Projektwechsel und späte Bilder werden erst durch die integrierten Prüfungen qualifiziert. Strikte Messungen 125/150 %, lange Dokumente, unabhängige PDF-Geometrie, Startzeit und längere Sitzungen dieser Integration bleiben ohne erfolgreiche neue Quittung offen. Ein harter Zeitabbruch des Zeichendienstes ist noch nicht ausgearbeitet.

Das aktuelle Paket darf die bewahrte Arbeitsversion nicht ersetzen. Ein kompiliertes oder gestartetes Programm allein ist keine erfolgreiche Schrifteinbindung. Endstatus und tatsächliche Artefakte werden unten ergänzt; die Zweistundengrenze dieses Arbeitslaufs wird nicht als neue, unbegrenzte Fertigstellungsfrist ausgelegt.

## Tatsächlicher Zwischenstand b1ea4e9

**Programm `b1ea4e9b98e1bb2c60ffea6afe58346ca3211100`**, [startbares Windows-Versuchspaket](https://github.com/StromschlagProductions/Stromscript/actions/runs/49901780317/artifacts/17048665413). Vollständig entpacken und STROMSCRIPT-B17-Experiment.exe starten; Qt-DLLs liegen im Unterordner gdi, VERSION/SHA256 und Lizenzdateien im Paket. Keine zusätzliche Qt-Installation oder manuelle Umgebungsvariable vorgesehen. Kein Ersatz der erhaltenen Arbeitsversion.

**Echter integrierter Funktionstest bestanden:** Schreiben bei 125/150 %, Auswahl, native Grafik nach jeder Eingabe, Clipboard-Kopieren/Einfügen, Undo/Redo, Scrollen und Wechsel auf ein zweites synthetisches Projekt. Bestätigte Ausgabe `class QWindowsFontEngine`, Courier Prime, 12 pt. [Tatsächliche Windows-App am Ende des Tests](reviews/b17-b1ea4e9/actual-app.png), [Zuordnung/Prüfgrenzen](reviews/b17-b1ea4e9/capture.json).

Start bis bedienbare Oberfläche **5.964 ms**, erste GDI-Bereitschaft nach Fenstervergrößerung und synthetischem Import **6.595 ms ab Prozessstart**. Das sind gemessene CDP-Abläufe mit Verbindungs-/Testaufwand und keine isolierte reine Font-Ladezeit. Direktes Qt-Dienst-Rastern der kurzen Probe 22,35 ms.

Die einzeln abgewarteten Eingaben lagen im Funktionstest zwischen **166 und 243 ms einschließlich Tasteneinfügung, Testpolling und nativer Antwort**. Diese Werte sind nicht das vereinbarte Acht-Zeichen-/80-ms-Prüfprotokoll und werden nicht als bestandene Schreibgrenzen ausgegeben. Die letzten Adapterantworten lagen bei 77–93 ms, die darin gemessene native Raster-/PNG-Arbeit bei 54–57 ms. Am Ende wurden **38 Antworten übernommen und 38 als veraltet verworfen**. Das belegt erheblichen verworfenen Aufwand in diesem Ablauf. Der konkrete Pfad über Editor-Update und anschließende Pagination ist vor einer Leistungsfreigabe zu untersuchen; nicht sämtliche Verwerfungen sind automatisch unnötig.

**Bestätigter Darstellungsfehler im Screenshot:** Die Szenenüberschrift verliert ihre Unterstreichung. Der Versuch zeichnet sie gegenwärtig nicht nativ; das Verlassen auf die verborgene Web-Textdekoration reicht sichtbar nicht. Dies ist offen, nicht als erhaltene vollständige Formatdarstellung abgenommen.

### Korrektur der Leistungsmessung

Die erste Leistungsmatrix in Lauf 49901780317 brach beim Versuch ab, den Web-OAuth-Mock als Desktop-Anmeldung zu verwenden. Zusätzlich entfernte `ready(page)` mit der Neunavigation den experimentellen B17-Queryschalter. Die dort zuvor ausgegebenen Browserframe-Zeiten sind **kein GDI-Leistungsnachweis und werden verworfen**. 150 % wurde in diesem abgebrochenen Schritt nicht ausgeführt.

Prüfstand **`2db7eed` ändert ausschließlich Testführung/Workflow, nicht das Programm `b1ea4e9`**: Der native Queryschalter bleibt über die Navigation erhalten; der Test verlangt ausdrücklich eine aktive GDI-Engine. Lauf **49903954756** verwendet das bereits gebaute Paket, ohne erneuten Rust-/Qt-Build und ohne installiertes Qt im Runner. Beide Zoomstufen werden auch nach einem Fehler weiter geprüft. Verwendet wird die bestehende native Matrix (224 Seiten, Seiten/fortlaufend × Mitte/Ende, Drive aus; je 32 Zeichen), nicht der hier ungeeignete Web-OAuth-Mock. Drive-Überlappung und reale Anmeldung bleiben dadurch unqualifiziert, nicht gestrichen. Alle Grenzen unverändert. Endstatus dieser Wiederholung unten.

### Konkrete nächste Schritte

1. Neue 125-/150-%-Messung auswerten; Glyphenausgabe bis zum sichtbaren Bild und verworfene Doppelarbeit gemeinsam betrachten.
2. Unterstreichung sowie erzeugte Nummern/Klammern/Besetzungsdekorationen konsistent im nativen Zeichenweg erhalten.
3. Native Ausgabe beim Scrollen und während der Navigation durchhalten; vorübergehende Web-Schrift ist keine fertige Lösung. Sichtbaren Cursor/Selektion, komplexere Textformatierung und Pixel-/Grundlinienpositionen praktisch vergleichen.
4. Mit akzeptierter Qt/GDI-Referenz und persönlicher Rückmeldung vergleichen; danach neue unabhängige PDF-/Umbruch-, Speicher-/Drive-, Start- und Ressourcenquittungen dieser Integration. B17 bleibt bis dahin offen.

## Abschließendes Ergebnis dieses Arbeitslaufs

**Die gültige aktive GDI-Integration verfehlt die unveränderten Schreibgrenzen erheblich.** Lauf 49903954756 / Prüfstand 2db7eed / unveränderte Programm-EXE b1ea4e9:

| Skriptzoom | Umfang | P95 bis zur nativen Ausgabe | Grenze | Ergebnis |
| --- | --- | --- | --- | --- |
| 125 % | 224 Seiten, 4 Fälle / 32 Zeichen | **2.882 ms** | 120 ms | 17 Grenzverletzungen |
| 150 % | 224 Seiten, 4 Fälle / 32 Zeichen | **2.868 ms** | 120 ms | 15 Grenzverletzungen |

Längstes Zeichen 2.989/2.998 ms, Eingabestau bis 2.046/2.145 ms. Bei 150 % außerdem Hauptthread-Blockade bis 372 ms und Befehl bis 405 ms. Die funktionalen Dokument-/Undo-Proben können dabei bestehen, obwohl die Leistungsabnahme rot ist. Kein Absenken der Grenzen, kein Herausrechnen nativer Bildzeit. [Unveränderte Messartefakte beider Zoomstufen](https://github.com/StromschlagProductions/Stromscript/actions/runs/49903954756/artifacts/17049040780), [ausgegebene aktive Engine und Grenzverletzungen](reviews/b17-b1ea4e9/native-perf.log).

**Urteil:** Dieser konkrete Adapter ist als fertige B17-Lösung ungeeignet. Das ist keine Widerlegung des erfolgreichen direkten Qt-/GDI-Schreibwegs aus Claudes Referenz. Die jetzt ausgeführte Strecke über DOM-Geometrie, Ganzbild-Raster/PNG/Pipe und verworfene Antworten erzeugt einen neuen Aufwand zwischen Browsereditor und GDI. Die einzelnen Hauptanteile sind ohne weiteres Profiling noch nicht abschließend zugeordnet. Die aktuelle Ganzbild-Projektion darf so nicht in die bewahrte Arbeitsversion übernommen werden. Vor einer weiteren Vergleichsversion muss diese Projektions-/Transportstrecke strukturell geändert werden; danach erneut dieselben Grenzen, vollständige Formatdarstellung und unabhängige PDF-Geometrie prüfen. Keine weiteren pauschalen Schrift-CSS-Versuche als Ersatz.

Der kleine echte Funktionstest ist ein benutzbarer technischer Versuch, **keine alltagstaugliche Fertigstellung**. Geliefert sind isolierter Quellstand, startbares Versuchspaket, echte Aufnahme, positiver Engine-/Bediennachweis und negativer Leistungsnachweis. Offen bleiben die oben genannten Korrekturen, vollständige persönliche Schriftabnahme sowie die neue integrierte PDF-/Drive-/Ressourcenqualifikation. Fehlende Original-Bohemian-/WebP-Dateien bleiben separat wie im BACKLOG dokumentiert. Arbeit endet innerhalb der Zweistundengrenze; kein Merge, Release oder Produktdeployment.
