# Story Room · interaktive Szenen- und Figurenanalyse

Verbindlicher [Auftrag einschließlich Phasentitel-Nachtrag auf e7eee79](https://github.com/StromschlagProductions/Stromscript/blob/e7eee79f1aa90cc4f882bbacf645dd7f7685c15a/docs/STORY_ROOM_ANALYSE_AUFTRAG.md).
Eigener Checkout und Branch `feature/story-room-scene-analysis`,
[PR #21](https://github.com/StromschlagProductions/Stromscript/pull/21) gegen
`feature/web-workplace` (PR #18).
Grundlage verifiziert: Übergabe **ef4f9d977c8f08c05654942230946b4997a5aff8** enthält
Programm **055bb9c84b34908dea32e0c0dccc9b8f1d9e5e1b** einschließlich #16/#17.
**Aktueller Programm-/Prüfstand: f50f61fb2e5950093cfedd4ee38706063c630aea.**
Nachfolgende Berichts-/Bildcommits ändern diesen Anwendungscode nicht.

## Tatsächlich umgesetzt

- **Wählen:** Ein Klick auf Szenenbalken oder Tabellenzeile markiert beide und
  zeigt Details. Die Zeile wird ausschließlich innerhalb ihrer Tabelle sichtbar
  gemacht. Kontur und zugänglicher gedrückter Zustand ergänzen die Farbe.
  Der erste Klick wird sofort verarbeitet; sein Balken bleibt derselbe DOM-Knoten.
- **Schreiben:** Doppelklick auf Balken/Szenenbezeichnung und der tastatur- und
  touchbedienbare Button „Im Skript öffnen“ springen zur Überschrift. Der Vorspann
  führt zum ersten Absatz. Die Position wird anhand der ID im aktuellen Dokument
  aufgelöst. Die normale Rückkehr über Skript erhält Auswahl und Scrollposition.
  Generationenprüfung verhindert, dass eine ältere RAF-Wiederherstellung den
  bewussten Sprung zurücksetzt. Text und Undo werden durch die Übersicht nicht geändert.
- **Aktuelle Szene:** „✎ Schreibszene“ bezeichnet die Szene am aktiven Ende der
  Skriptauswahl. Sie bleibt von der in der Übersicht gewählten Szene unterscheidbar.
  Analyse, Auswahl und Sprung verwenden Dokumentidentität und Contentrevision.
  Auch alte, bereits abgelöste Bedienelemente können keine neue Fassung anspringen.
- **Kurzinfos:** Nummer, Titel, geschätzte Dauer, tatsächlich sprechende Rollen und
  Take-Anzahl bei Mauszeiger sowie Fokus. Lange Rollenlisten werden gekürzt;
  Szenendetails enthalten alle Namen. Nicht leere Rollenabsätze zählen als Takes,
  mehrere Dialogabsätze desselben Takes nicht erneut. Leere Takes belegen keinen
  Sprecheinsatz. Unzugeordneter Sprechtext bleibt ausdrücklich kenntlich.
- **Figuren:** Zunächst geschlossen. Nur gewählte Rollen erhalten beschriftete
  Spuren unter den Szenen auf derselben Achse und im selben Scrollbereich.
  Grundlage sind Dialogereignisse mit auswertbaren Wörtern und stabiler Rollen-ID.
  Regie, Besetzung und reine Namensnennung erzeugen keine Markierung. Erste/letzte
  Sprechszene und dazwischenliegende Szenen ohne Sprechereignis sind erkennbar.
  Ausklappbare Angaben bieten alle Einsätze, auch ohne messbare Szenendauer.
  Nullintervalle werden nicht künstlich verbreitert. Rollen ohne Einsatz,
  gleichlautende Namen, Umbenennen und Projektwechsel bleiben unterscheidbar.
- **Spielzeit aufschlüsseln:** Eigenes geschlossenes Werkzeug unter der Tabelle.
  Gesamtes Skript oder gewählte Szene; gemeinsame Sprechzeit, Musik, Geräusche,
  Atmo, Pausen und weitere/ungeklärte Ereignisse. Die Balken zeigen Zeitwerte,
  keine auf 100 Prozent gezwungene Aufteilung. Überschneidungen innerhalb einer
  Kategorie zählen einmal. Die Gesamtspielzeit bleibt unverändert der Kernwert.
- **Ruhiger Einstieg:** Szenen, Tabelle und Modellwahl bleiben im Mittelpunkt.
  Neue Auswahlfelder/Spuren/Auswertungen erscheinen erst auf Wunsch. Hilfe wurde
  um die tatsächliche Bedienung ergänzt und bleibt vollständig lokal gebündelt.
  Bestehende Modelle, Zielzeit, Zeitdetails, Nummerierung und Hilfe bleiben erhalten.

## Vollständige Phasentitel – Ergänzung des Auftrags

Die bisher absolut positionierten 36-px-Kästchen werden in einer gemeinsamen
Grid-Zeile angeordnet. Die vorhandenen prozentualen Zeitpositionen und Breiten
bleiben erhalten; die gemeinsame Zeile wächst nach dem längsten Titel.
Alle Kästchen sind gleich hoch, haben mindestens zwei volle Zeilen einschließlich
6 px Innenabstand und Rahmen, und zentrieren ihren Text in beiden Richtungen.
Die bestehende Schriftgröße **14 px** bleibt erhalten. Bei schmalen Breiten wächst
die Reihe für weitere Umbruchzeilen; darunter bleiben Marker und Achse im normalen
Dokumentfluss. Kein neuer Mess-Observer oder Hintergrundprozess erforderlich.

Der neue gemeinsame Plattformtest prüft alle fünf Modelle bei 1600 und 420 px:
Textrechtecke vollständig innerhalb der Innenabstände, gleich hohe Kästchen,
horizontale/vertikale Zentrierung, Schriftgröße, Abstand zu Markern und unveränderte
Zeitproportionen. Der gemeldete Fall **121 Minuten, zwölf Heldenreisephasen** wird
zusätzlich breit sowie an beiden Enden der schmalen horizontalen Grafik aufgenommen.
Die Prüfung in der gebauten Windows-App besteht ebenfalls. Die zwölf Phasen bei
121 Minuten wurden breit und schmal visuell kontrolliert: vollständige Titel,
gleiche Höhe und freie Markerzeile. Auch Chromium und WebKit bestehen. Die tatsächlichen Browser-/Windowsbilder sind
unten verlinkt; Geometriewerte liegen unter `story-room-analysis-checks/Phasentitel-*`.

## Zeitwerte und fachliche Grenzen

Das bestehende Projektformat enthält kein belastbares Typmerkmal für Erzählertext.
Eine Rolle allein wegen ihres Namens als Erzähler zu deuten wäre eine zusätzliche
Interpretation. Daher **Dialog und Erzähler gemeinsam als Sprechzeit**. Ein späteres
explizites Typmerkmal kann über dieselbe Projektion ergänzt werden; keine neue
Pflichtangabe oder Formatmigration in dieser Lieferung.

Die belegte Zeit je Kategorie ist die Vereinigung ihrer vorhandenen geplanten
Ereignisintervalle. Gleichzeitige Stimme und Atmo dürfen beide zehn Sekunden
belegen; der Abschnitt bleibt insgesamt zehn Sekunden lang. Einzelkategorien
lassen sich deshalb nicht zur Gesamtdauer addieren. Satzpausen bleiben im
Sprechmodell; zusätzlich ausgewiesene Pausen und die bisherigen kurzen Rollen-/
Szenenwechsel stehen unter Pausen. Ungeklärte Ereignisse bleiben separat.

„Nicht ausgewiesen“, fehlende Zeit, ausdrücklich null Sekunden und vorläufige/offene
Werte werden unterschieden. Ein ungeklärter Null-Schätzwert erscheint als
„Dauer offen“, nicht als bestätigte Null. Rechenspannen bleiben in den bestehenden
Details abrufbar. Die Analyse ist eine Orientierung zum geschriebenen Material,
keine kalibrierte Prognosegüte, Inhaltsbewertung oder automatische Spannungskurve.

## Datenweg und Aufwand

`runtime-host.ts` liefert zur passenden Kernantwort die Rollennamen und die
Schreibszene aus dem vorhandenen Cursorindex. Rollennamen werden nur bei Bedarf
für einen Timelineverbraucher abgeleitet und mit dem bestehenden Ergebnis gecacht.
Kein zusätzlicher Worker, kein zweiter Zeitkern, keine neuen Projektfelder.

`timeline/analysis.ts` enthält ausschließlich Projektionen. Figuren-Auswahlfelder
und Spuren entstehen erst beim Öffnen, Zeitkategorien erst auf Wunsch. Die
geöffnete Zeitübersicht verwendet die berechneten Werte weiter, solange Fassung
und Auswertungsscope gleich bleiben. Ein Cursorwechsel verändert nur die
Hervorhebung; keine Neuerstellung von Szenen- oder Modellgrafik. Schließen gibt
weiter den vorhandenen Verbrauchsbezug frei. Keine Hintergrundprozesse oder
Übertragung von Skriptdaten für diese Werkzeuge.

`SceneRequest` trägt Dokument, Revision und Szenen-ID aus der dargestellten
Fassung. Ansicht und Werkstatt prüfen sie erneut; die Navigation löst die aktuelle
Position über `script-index.ts` auf. Die rechte Szenenliste verwendet denselben
Sprungbefehl. Veraltete oder gelöschte Ziele sind kein Index in einer fremden Szene.

## Eigenständig geprüft

Nur synthetische Fixtures. Kein Prüfauftrag an den Autor.

| Prüfung | Nachweis |
| --- | --- |
| Lokaler TypeScript-/Vite-Build | bestanden |
| Bestehender Zeitkern | 54/54 bestanden; Modul und Deklarationen unverändert |
| Gezielte gemeinsame Chromiumfälle | 40 bestanden, zwei bestehende opt-in Aufnahmen übersprungen |
| Zusätzlicher Revisions-/Lebensdauerfall und aktueller Runtimehost | 11 bestanden |
| Gebautes Offlinepaket lokal | 3/3 bestanden auf f50f61f, einschließlich erstmaliger Figuren-/Zeit-/Sprungnutzung bei getrenntem Netzwerk |
| Vollständige Chromiumprüfung lokal | 245 bestanden, 56 bestehende Plattform-/opt-in Fälle übersprungen (301 gesamt) |
| Vollständige Chromium-/WebKit-Prüfung | 483 bestanden, 119 bestehende Plattform-/opt-in Fälle übersprungen (602 gesamt), keine Fehler; [Abschlusslauf 50034420750](https://github.com/StromschlagProductions/Stromscript/actions/runs/50034420750) |
| Gebautes Offlinepaket im Abschlusslauf | 6/6 in Chromium und WebKit bestanden; neue Werkzeuge erstmals nach Netztrennung geöffnet |
| 224 Seiten, 125/150 %, unveränderte Grenzen | Chromium P95 25/26 ms (je 64 Zeichen), Windows 34/39 ms (je 32 Zeichen); alle Grenzen bestanden, Rohdaten und Budgetauswertung unten |
| Echte Windows-B-App | 11 bestanden, ein reiner Browser-Injektionsfall übersprungen; darunter alle fünf Modelle und Heldenreise mit zwölf Phasen breit/schmal |
| Native Dateisicherheit, Anmeldung und PDF | 10 bestanden; Rust-Dateisystem/-Dienste 24 + 22 bestanden |
| Gleichzeitige Windows-PDF-Ausgabe, Eingabe und Undo/Redo | bestanden, 225 Seiten, 446 ms Eingabestau (Grenze 600 ms), funktional nachgeprüft |

Die Hauptsuite überspringt vorhandene native sowie optionale Schrift-/Vergleichs-/
Messfälle. Neue Funktionen, native Dateiwege, Offlinepaket und die beauftragten
Leistungsmessungen liefen in den oben benannten eigenen Prüfungen. Die opt-in
Schrift-Vergleichsreihen und der tatsächliche B17-/GDI-Zusammenschluss gehören
nicht zu dieser Lieferung. [Abschlussnachweis](story-room-analysis-checks/ci-final-f50f61f.json).

Die neuen Szenarien prüfen den gesamten Weg Schreiben → Wählen → Figurenvergleich
→ Springen → Weiterschreiben, normale Rückkehr, tatsächliche Textauswahl,
Vorwärtsauswahl über mehrere Szenen, Undo/Redo, Tastaturaktion und explizite
Touchalternative, Vorspann, Szene 100 und interne Tabellenposition, schmale Fenster,
Projektwechsel sowie parallele Zehn-Sekunden-Atmo. Ein injizierter Schnittstellenfall
prüft zusätzlich unverbreiterte Nullintervalle, Umbenennen bei erhaltener Rollen-ID,
gleichlautende Namen, gelöschte Szenen, alte Bedienelemente und Freigabe/Dispose.
Bestehende Fälle prüfen den Projektwechsel bei laufender Berechnung und verspätete
Workerantworten. Reine Schnittstellenfälle sind von der echten Appbedienung getrennt.

## Aufnahmen und B-Vergleichsversion

**[Windows-Vergleichsversion als ZIP herunterladen](https://github.com/StromschlagProductions/Stromscript/actions/runs/50034420750/artifacts/17106072896)**

Enthält **STROMSCRIPT-B-Story-Room.exe**, Startbeschreibung, Versionskennung und
SHA256-Datei. Gebaut und in genau dieser Form unter Windows geprüft auf
**f50f61fb2e5950093cfedd4ee38706063c630aea**. ZIP-CRC für alle Einträge nach Download
bestanden. EXE-SHA256:
`56b88a2e5a39318af24e0cb53e0dae9c238bcbffb2b98f6be64c01bcf39edabd`.
[Prüfsummen und Paketnachweis](story-room-analysis-checks/windows-package-f50f61f.json).
Eigenständige B-Vergleichsversion auf PR #18, **ohne B17-/GDI-Zusammenschluss**;
keine gemeinsame Produktfreigabe. Actions-Downloads erfordern GitHub-Anmeldung
und werden 30 Tage vorgehalten. Standardvoraussetzung ist WebView2.

Die PNGs zeigen echte App-/Browserzustände, keine Entwürfe. CALVARIA Classic,
Skriptzoom 150 %, gemeinsamer Startfall aus `shared/fixtures/studio-v1.json`.
Die übrigen Analysen nutzen das dokumentierte synthetische Vier-Szenen-Beispiel
mit tatsächlichen Sprechereignissen, Namensnennung ohne Einsatz und paralleler
Atmo. Der separate Phasentitelfall setzt genau 121 Minuten. Die schmalen
Heldenreisebilder zeigen beide Enden desselben horizontalen Scrollbereichs.

| Echte Aufnahme | Chromium | WebKit | Windows |
| --- | --- | --- | --- |
| Gemeinsamer Ausgangsfall | [PNG](story-room-analysis-media/Studio-Ausgangsansicht-chromium.png) | [PNG](story-room-analysis-media/Studio-Ausgangsansicht-webkit.png) | [PNG](story-room-analysis-media/Studio-Ausgangsansicht-Windows.png) |
| Ruhiger Story-Room-Einstieg | [PNG](story-room-analysis-media/Ausgangsansicht-chromium.png) | [PNG](story-room-analysis-media/Ausgangsansicht-webkit.png) | [PNG](story-room-analysis-media/Ausgangsansicht-Windows.png) |
| Mehrere Figuren auf gemeinsamer Achse | [PNG](story-room-analysis-media/Figuren-chromium.png) | [PNG](story-room-analysis-media/Figuren-webkit.png) | [PNG](story-room-analysis-media/Figuren-Windows.png) |
| Ausgewählte Szene und parallele Kategorien | [PNG](story-room-analysis-media/Spielzeitdetails-chromium.png) | [PNG](story-room-analysis-media/Spielzeitdetails-webkit.png) | [PNG](story-room-analysis-media/Spielzeitdetails-Windows.png) |
| Schmales Fenster | [PNG](story-room-analysis-media/Schmales-Fenster-chromium.png) | [PNG](story-room-analysis-media/Schmales-Fenster-webkit.png) | [PNG](story-room-analysis-media/Schmales-Fenster-Windows.png) |
| Heldenreise, alle zwölf Phasen | [PNG](story-room-analysis-media/Heldenreise-121-Minuten-Breit-chromium.png) | [PNG](story-room-analysis-media/Heldenreise-121-Minuten-Breit-webkit.png) | [PNG](story-room-analysis-media/Heldenreise-121-Minuten-Breit-Windows.png) |
| Heldenreise schmal, Anfang | [PNG](story-room-analysis-media/Heldenreise-121-Minuten-Schmal-Anfang-chromium.png) | [PNG](story-room-analysis-media/Heldenreise-121-Minuten-Schmal-Anfang-webkit.png) | [PNG](story-room-analysis-media/Heldenreise-121-Minuten-Schmal-Anfang-Windows.png) |
| Heldenreise schmal, Ende | [PNG](story-room-analysis-media/Heldenreise-121-Minuten-Schmal-Ende-chromium.png) | [PNG](story-room-analysis-media/Heldenreise-121-Minuten-Schmal-Ende-webkit.png) | [PNG](story-room-analysis-media/Heldenreise-121-Minuten-Schmal-Ende-Windows.png) |

Die kurze Bewegungsaufnahme zeigt Skript → Story Room → Szene 03 wählen →
„Im Skript öffnen“ → weiterschreiben. Echte JPEG-Bildschirmbilder mit ihren
Aufnahmezeitpunkten wurden ohne Zwischenbilder oder Beschleunigung als H.264
kodiert; abschließende Decodierung fehlerfrei. Windows: 36 aufgenommene Bilder,
5,426 Sekunden Quellzeit, MP4 5,48 Sekunden bei 1600 × 1000 Pixeln.
[Windows-Bewegungsaufnahme](story-room-analysis-media/Szenensprung-Windows.mp4) ·
[Chromium-Bewegungsaufnahme](story-room-analysis-media/Szenensprung-chromium.mp4)
(43 echte Bilder, 5,317 Sekunden Quellzeit, MP4 5,32 Sekunden).
[Herkunft und Medienprüfsummen](story-room-analysis-checks/media-provenance-f50f61f.json).

Dauerhaft mit dem Bericht abgelegte Rohmessungen/Budgetauswertung:

| Plattform | 125 % | 150 % |
| --- | --- | --- |
| Chromium, 224 Seiten | [JSON](story-room-analysis-checks/web-125-f50f61f.json) · [Grenzen](story-room-analysis-checks/web-125-f50f61f.md) | [JSON](story-room-analysis-checks/web-150-f50f61f.json) · [Grenzen](story-room-analysis-checks/web-150-f50f61f.md) |
| Gebaute Windows-App, 224 Seiten | [JSON](story-room-analysis-checks/windows-125-f50f61f.json) · [Grenzen](story-room-analysis-checks/windows-125-f50f61f.md) | [JSON](story-room-analysis-checks/windows-150-f50f61f.json) · [Grenzen](story-room-analysis-checks/windows-150-f50f61f.md) |

[Windows: PDF und Eingabe gleichzeitig](story-room-analysis-checks/windows-output-f50f61f.json).
Die Grenzwerte aus `ci/performance/budgets.json` wurden unverändert angewandt.
Dies sind gemessene synthetische Fälle, kein allgemeines Versprechen für jede
Hardware oder ein Nachweis der fachlichen Genauigkeit der Spielzeitschätzung.

## Konkrete Übernahme in die gemeinsame Fassung

1. Auf dem bereits integrierten Stand aus #18 nur den Delta von PR #21 übernehmen.
   #16/#17 nicht nochmals einbauen. Bestehende Dokument-/Drive-/Update-/GDI-Wege
   bewahren; dieses Paket veröffentlicht nichts und ändert keinen Rückweg.
2. In `main.ts` betreffen die Änderungen nur Import und vorhandenen Szenensprung;
   die einmalige Runtimeinitialisierung und den nativen Schriftweg erhalten.
   `runtime-host.ts` ergänzt Snapshotmetadaten und den aktiven Auswahlkopf.
   `workshop.ts` erhält die bestehende `production-area`-Umschaltung, ergänzt
   Revisionsprüfung und unterbindet alte Scroll-Rückstellungen beim bewussten Sprung.
3. Die Testliste in `playwright.tauri.config.ts` um `story-room-analysis.spec.ts`
   ergänzen, übrige native/GDI-Prüfungen nicht ersetzen. Der wiederverwendbare Fall
   „shared studio starting view and real recorded scene jump; reusable native layer
   guard“ erwartet mit `STROM_EXPECT_GDI=1` die echte vorhandene B17-Zeichenfläche,
   erhält `?b17gdi=1`, prüft ihr Verbergen im Story Room und ihre sichtbare, fertige
   Rückkehr mit nachgewiesenen Tiles nach dem Sprung. Ohne GDI wird daraus kein
   GDI-Nachweis behauptet. Entwickleraufruf im gemeinsamen Windows-Checkout:

   ```sh
   STROM_TAURI_EXE=<gemeinsame.exe> STROM_EXPECT_GDI=1 npx playwright test -c playwright.tauri.config.ts tests/story-room-analysis.spec.ts --grep 'real scene selection|shared studio'
   ```

Die tatsächliche Prüfung mit GDI im gemeinsamen Build gehört wie beauftragt zum
Hauptentwickler. Hier wurden weder #15/#17/#18/#19 geändert noch fremde Arbeitsbranches,
öffentliche Workflows oder Webveröffentlichung gestartet. Eigener Prüfworkflow:
`.github/workflows/story-room-analysis.yml`, nur dieser Entwicklungsbranch,
`contents: read`, keine Secrets, Veröffentlichung oder Freigabe.
Katalog I01 / I08 / I18 / I19 im eigenen Branch aktualisiert.
