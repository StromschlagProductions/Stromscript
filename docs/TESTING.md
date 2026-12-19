# Entwicklung und Prüfung

Windows x64 mit Visual Studio 2022, CMake und dem Qt-6.8.3-Kit für MSVC x64. Im Qt-Terminal aus dem Repository ausführen.

```powershell
cmake -S . -B build -A x64
cmake --build build --config Release --parallel 3
ctest --test-dir build -C Release --output-on-failure
build/Release/Stromscript.exe
```

Der Windows-Workflow kompiliert bei Push auf main, prüft den Editor und ergänzt Qt über windeployqt sowie die MSVC-x64-Laufzeit. Der entpackte Build startet mit bereinigtem PATH und beendet sich über --smoke-test. Ein manueller Lauf auf main ist für die einmalige DEV-Veröffentlichung vorgesehen. Er prüft SHA256 vor und nach dem Download. Bestehende Releases werden nicht überschrieben.

## Linux und Cloud

Qt Widgets und Qt Test ab 6.5 mit C++17 und CMake verwenden. Die Build-Befehle stehen in der README. In der eingerichteten Cloud gelten zusätzlich folgende Befehle.

```sh
cd /workspace/Stromscript
source /workspace/strom-tools/env.sh
cmake --build build-cloud -j 3
ctest --test-dir build-cloud --output-on-failure
STROM_SHOTS="$PWD/docs/bilder" build-cloud/writing_tests -platform offscreen
```

Der letzte Befehl erzeugt echte Qt-Fensteraufnahmen mit synthetischen Inhalten. Ohne STROM_SHOTS endet die Aufnahmeroutine sofort. Der Lasttest misst einen Editor mit 4.600 Absätzen, 101 Scrollpositionen und 100 Tastendrücken inklusive Qt-Ereignisverarbeitung. Der Test verlangt mindestens 150 Seiten und prüft das Textende. Laufzeiten sind Messwerte ohne Bestehensgrenze.

## Manuell auf Windows prüfen

- ZIP auf einem sauberen Windows-x64-System ohne Qt und Courier Prime entpacken. Offline öffnen, Umlaute, AltGr, typografische Zeichen und deutsche Dialoge prüfen.
- Zwei Rollen im Wechsel schreiben. Dritten Namen trotz Vorschlag einsetzen, Auswahl ausschneiden und wieder einsetzen. Undo und Redo mit Mehrfachauswahl testen.
- Mit F6 und F11 wechseln. Bei 100 %, 125 % und 150 % Windows-Skalierung Ränder, Cursor, Zoom und Scrollen über mehrere Seiten kontrollieren.
- Eine Testkopie speichern, ändern, mindestens 30 Sekunden warten und Prozess beenden. Sicherung beim Neustart unter anderem Namen öffnen und sichern. Original vergleichen.
- Schreibgeschützten Zielordner, beschädigte Kopie, fehlende lokale Schrift und mehrere Sitzungen prüfen. Nie private Texte für öffentliche Testberichte oder Bilder verwenden.

## Zusätzliche Prüfungen in 0.2

production prüft A4, CALVARIA-Einzüge, Anzeige-Großschreibung, Take- und Szenennummern nach Löschen/Einfügen/Verschieben, Mehrabsatzdialoge, Szenenbesetzung, Sprecher-Metadaten, PDF-Erzeugung, Layoutwechsel, Zoom von 50 bis 300 Prozent, gemeinsame Editor/PDF-Zeilenumbrüche sowie Undo nach automatischem Umbruch. Ein Referenzvektor prüft die Spielzeitformel einschließlich Cursorpräfix und paralleler Atmosphäre.

pageChains prüft 100 aufeinanderfolgende Rollen-/Regie-/Dialoggruppen an den tatsächlichen Textzeilen im paginierten Dokument. longScript verwendet weiterhin 4.600 synthetische Absätze. screenshots erzeugt zusätzlich Beispiel.pdf und die KADAITCHA-Ansicht. Der Windows-Workflow wiederholt die Tests mit Fensteraufnahmen und veröffentlicht das synthetische PDF.

Die Linux-Prüfung benötigt keine HOME-Umleitung mehr. Die Tests legen eigene XDG-Testordner in /tmp an. Für den Starttest kann unter dieser Cloud XDG_CONFIG_HOME und XDG_DATA_HOME auf schreibbare Ordner unter /tmp gesetzt werden. Ein sichtbarer Hardware-Druck und praktische Windows-DPI-/Druckertests sind weiterhin manuell auszuführen.

## Gemeinsame Prüfung 0.3

Vor der Überarbeitung liefen die bestehenden Qt-Tests und acht Chromium-Szenarien erfolgreich.

Die Qt-Routine unifiedContract prüft dieselben Namen, UI-IDs und Übergänge wie shared/studio.json, die Spielzeitreferenz aus shared/fixtures und den verlustfreien Profilwechsel. Playwright unified.spec.ts prüft diese Verträge sowie die Browseransicht und PDF-Nummern.

Vergleichsaufnahmen erstellen

```sh
source /workspace/strom-tools/env.sh
mkdir -p docs/bilder03
STROM_SHOTS="$PWD/docs/bilder03" build-cloud/writing_tests -platform offscreen
cd web
STROM_SHOTS="$PWD/../docs/bilder03" CHROMIUM_PATH=/usr/bin/chromium npm test -- --project chromium
```

Beide Vergleichsaufnahmen verwenden 1600 × 1000 Pixel, 150 %, CALVARIA, die erste Szene und shared/fixtures/studio-v1.json. Weitere Aufnahmen zeigen Fokus und alternative Profile. Aufnahmeroutinen verändern nur synthetische Testdateien.

Die vollständige Browserprüfung läuft in CI mit Chromium und WebKit. Lokal kann ein vorhandenes Chromium über CHROMIUM_PATH verwendet werden. Für npm auf dieser Cloud den schreibbaren Cache mit npm ci --cache /workspace/npm-cache verwenden. Der Produktions-Offlinecheck benötigt einen laufenden Vite-Preview auf Port 5174 und scripts/check-offline.mjs. Dieser lokale HTTP-Server ist ausschließlich Testwerkzeug, keine Windows-Laufzeitabhängigkeit.

### Abschlusskorrekturen 0.3

Die Windows-Aufnahme des ersten Builds zeigte einen Schriftfallback auf Courier Prime in der Bedienoberfläche. Windows-Bedienelemente verwenden deshalb ausdrücklich Segoe UI, der Editor ausdrücklich Courier Prime. Die Windows-spezifische Prüfung verlangt beide Familien. Ein erster Prüflauf scheiterte beim Kompilieren an einem verdeckten QWidget-Methodennamen im neuen Test, der anschließend qualifiziert wurde.

Die zusätzliche gemeinsame Datei shared/fixtures/legacy-roles-v1.json prüft erhaltene UUID-Aliasse sowie getrennte ß-/ss-Rollen. Qt und Web geben dieselben ursprünglichen Textläufe und IDs wieder aus. Damit wird keine destruktive Vereinheitlichung alter Namen vorgenommen.

Die native Windows-Ausgabe wurde zusätzlich auf durchsuchbaren Text geprüft. Der PDF-Test verlangt /FontFile2 und /ToUnicode. Die Standard-Konfiguration verwendet windows:fontengine=freetype, damit die Systemschrift für die Oberfläche und die eingebettete Courier Prime für PDF verfügbar sind. Der Vergleichstest prüft das tatsächliche PNG-Maß von 1600 × 1000. Ein Mindestmaß wird nur im temporären Testfenster gesetzt, nicht als Größenbeschränkung der Anwendung.

## Prüfung 0.4

Der Web-Workflow prüft 22 Fälle in Chromium und WebKit. workflow04.spec.ts deckt Kontextzyklen, geschriebenen Dialog bei Tab, getrenntes Undo und Wiederherstellung der Register, Migration der alten Einzelablage, konkurrierende Fenster, beschädigte Ablagen, editierbare Ansichten, Casting-Persistenz, Titelblatt-PDF und Fountain ab. Ein importiertes KADAITCHA-Projekt ohne Originalschrift bleibt gesperrt und erhält keine Ersatzschrift. Positive Bohemian-Prüfungen bleiben mangels Originaldatei offen.

Qt hat 15 Fachfälle plus Initialisierung und Abschluss. workflow04, workspace04 und project04 ergänzen die bisherigen Prüfungen. dialogs04 bedient die echten Qt-Tabellen für Casting/Finalbesetzung/Koordination, gestaltet ein synthetisches Titelblatt, kontrolliert alle zwölf Berichte auf ausgeschlossene private Notizen, prüft globales Umbenennen mit Undo und die KADAITCHA-Sperre. Der Belastungsfall mit 4.600 Absätzen bleibt bestehen. Vergleichsaufnahmen liegen in docs/bilder04. Nur synthetische Daten verwenden.

Der Windows-Workflow besitzt nun den booleschen manuellen Parameter publish. Ohne publish wird geprüft und ein Artefakt erstellt. Nach Sichtprüfung kann publish=true den geprüften Entwicklungsstand als neue 0.4-DEV-Veröffentlichung bereitstellen. Alte Veröffentlichungen werden erhalten.

Der WebKit-Abschlusslauf deckt zusätzlich Fokuswechsel in das Zoomfeld während des Seitenneusatzes ab. Fokuswechsel für Start, Register und Ansichtswechsel erfolgen synchron. Dekorationsupdates erhalten den Fokus externer Bedienfelder. Die Speicherrückmeldung berücksichtigt Schreibänderungen nach dem erfassten Snapshot und verhindert ein zu frühes Zurücksetzen des Ungesichert-Zustands.


### Abschlussnachweis 0.4 DEV · Build 3

Quellstand 59ecde83a52190912454314a99e7ae37229028a1: Web-Lauf [49272818736](https://github.com/StromschlagProductions/Stromscript/actions/runs/49272818736) mit 44 bestandenen Browserfällen, anschließend Pages und erfolgreicher öffentlicher Prüfung. Windows-Lauf [49272824191](https://github.com/StromschlagProductions/Stromscript/actions/runs/49272824191) mit Qt-Test, Portable-Starttest und Veröffentlichung v0.4-DEV.3 erfolgreich.

workflow04 sichert jetzt auch Umschalt+Tab im geschriebenen Dialog ab: Text und Dialogtyp bleiben erhalten, ein neuer Rollenabsatz entsteht. Die Korrektur der nativen Szenenliste wurde an der tatsächlichen Windows-Aufnahme kontrolliert. Nach dem Release wurden das ZIP erneut heruntergeladen, SHA256 und alle CRCs geprüft sowie Schrifteinbettung und Textextraktion des Windows-PDF kontrolliert. Web-Live.png, Web-Live.json und Desktop-Windows.png in docs/bilder04 stammen aus den finalen Release-Nachweisen. Einzelheiten und Grenzen stehen in [ERGEBNIS_04.md](ERGEBNIS_04.md).


## Prüfung 0.4.1

refinement041.spec.ts ergänzt Browserbedienung für einzelne Hauptmenüs, Hover/Escape/Außenklick, die vier Importformate, dateieigene Fade-In-Stile 41/42/50, unbekannte Stile, neue Projekt-UUIDs, formatiertes und natives Kopieren zwischen Registern, atomisches Undo, Kontextmenü, Fountain, Unterstreichen/PDF, Vorschläge am Cursor, Besetzungskasten, Navigatorzustand und unveränderte Dokumente bei Importfehlern. Ein verweigerter Clipboard-API-Zugriff besitzt einen eigens geprüften Textfeldweg. Verschachtelte HTML-Texte werden auf vollständige Lesereihenfolge geprüft.

Die Qt-Fälle imports041, clipboard041 und suggestions041 ergänzen die bisherigen Prüfungen. Die synthetischen Fade-In-Container sind komprimierte ZIPs mit document.xml; die vorhandenen originalen Dokument-/Entwurfs-UUIDs im Test sind absichtlich gleich. Reale private Originalskripte und Forschungsunterlagen werden nicht als Fixtures veröffentlicht.

Vergleichsaufnahmen liegen in docs/bilder041. Quelle ist weiterhin shared/fixtures/studio-v1.json bei 1600 × 1000 Pixeln, CALVARIA und 150 %. STROM_SHOTS bestimmt das Zielverzeichnis. Nach Web-Public-Prüfung veröffentlicht publish_proof den Web-Nachweis vor dem Windows-Build. Windows publish=true ergänzt denselben Quellstand ohne Überschreiben alter Veröffentlichungen.


### Abschlussstand 0.4.1

Web-Lauf [49288860148](https://github.com/StromschlagProductions/Stromscript/actions/runs/49288860148): 68 Browserfälle, Pages und öffentliche Prüfung erfolgreich. Anschließend Windows-Lauf [49289641864](https://github.com/StromschlagProductions/Stromscript/actions/runs/49289641864): 21 Qt-Prüfungen, entpackter Starttest, Aufnahme und Veröffentlichung erfolgreich. Beide verwenden f6383e8ba66cbe367dc4230a31fc437aaa83f73d. roleMarks041 und der zusätzliche Browserfall prüfen, dass Fountain-Auszeichnungen keine zusätzliche Rollenidentität erzeugen. Das heruntergeladene Windows-ZIP, PDF, die tatsächliche Windows-Aufnahme und die öffentliche Live-Aufnahme wurden separat kontrolliert. Vollständige Nachweise und Grenzen stehen in [ERGEBNIS_041.md](ERGEBNIS_041.md).


## Prüfung 0.4.2

`workflow042.spec.ts` ergänzt neun Browserfälle: 25 Szenen/30 Rollen/800 Takes, tatsächliches Maus-Drag-and-Drop bis zum Listenende mit Autoscroll und Einfügelinie, Escape-Abbruch, Klicknavigation, ein Undo/Redo, unveränderte Absatz- und Metadatenidentitäten, Rollen-DnD/Umbenennen/Löschschutz, Castingdetails, direkte Mehrfachbesetzung mit Credits, Neustartpersistenz, Stile und PDF ohne private Verwaltungsnotizen. Bestehende Import-, Clipboard-, Register-, Wiederherstellungs- und Schreibtests bleiben Bestandteil des Gesamtlaufs. Lokal: 43 Chromium-Fälle. CI prüft dieselben Fälle zusätzlich in WebKit.

Die Qt-Fälle `sceneWorkflow042`, `manualIdentity042`, `management042` und `screenshots042` prüfen Szenenverschiebung als einen Undo-Schritt, unbekannte Absatzmetadaten, manuelle Rollen-UUIDs, die echten Verwaltungsdialoge einschließlich mehrzeiliger Bewerbernotizen und Fensteraufnahmen. Der Gesamtlauf enthält 25 erfolgreiche Qt-Prüfungen einschließlich Initialisierung/Abschluss. Die Szenenverschiebung mit 1.959 Absätzen benötigt lokal rund 140–150 ms; das ist ein Messwert, keine zugesicherte Zeit auf allen Rechnern.

Aufnahmen: `STROM_SHOTS="$PWD/docs/bilder042"`. Editorvergleich weiterhin `studio-v1.json`, 1600 × 1000, CALVARIA, 150 %. Verwaltungsansichten verwenden die vollständig synthetische `studio-042.json`; `scripts/create-fixture-042.py` erzeugt diese reproduzierbar. Lokale Qt-Aufnahmen entstehen unter Linux. Der abschließende Release ersetzt die entsprechend benannten Windows-Aufnahmen durch die tatsächlich unter Windows erzeugten Dateien. Web-Nachweise stammen abschließend direkt von der öffentlichen URL. `check-public.mjs` prüft zusätzlich den exakten ausgelieferten JavaScript-Build, neutrale Seitenleiste, rahmenlose Besetzung, Rollenstil und Verwaltungsregister. `check-offline.mjs` akzeptiert optional `STROM_PREVIEW_URL` für einen Produktions-Preview.

Private Originalskripte, echte Bohemian Typewriter, Hardwaredruck und vollständige Windows-DPI-/interaktive Mausabnahme sind separate offene Praxistests. Eine erfolgreiche CI ersetzt die persönliche Abnahme nicht. Siehe [ERGEBNIS_042.md](ERGEBNIS_042.md).


### Abschlussstand 0.4.2

Quellstand `2092a22fba24787ab2b5a580d301dc9acbd4b115`: [Web 49313371463](https://github.com/StromschlagProductions/Stromscript/actions/runs/49313371463) mit 86 Browserprüfungen, Pages und öffentlicher Prüfung erfolgreich; anschließend [Windows 49314380853](https://github.com/StromschlagProductions/Stromscript/actions/runs/49314380853) mit Qt-Test, Portable-Starttest, tatsächlichen Aufnahmen und Veröffentlichung erfolgreich. Die fehlende Warteoperation einer alten Import-Tabprüfung wurde korrigiert, sodass diese Prüfung vor dem Testende abgeschlossen wird. Öffentliche Live-Aufnahmen sowie tatsächliche Windows-Aufnahmen wurden nach dem Download kontrolliert. SHA256/ZIP-CRCs, Laufzeitdateien und Windows-PDF-Schrifteinbettung sind geprüft. Vollständige Nachweise: [ERGEBNIS_042.md](ERGEBNIS_042.md). Entwicklungsstopp zur persönlichen Abnahme.


## Prüfung 0.4.3 / 0.4.4

Lokal: 50 Chromium-Fälle und 30 Qt-Prüfungen einschließlich Initialisierung/Abschluss. `appearance043.spec.ts` und die Qt-Fälle `contrastAndScale043`, `immediateTake043`, `multilineFadeIn043` prüfen explizite helle Farben nach einer absichtlich dunklen Ausgangspalette, getrennte freie Skalierung in Fünferschritten mit Neustartpersistenz, unveränderte Skript-/PDF-Geometrie, sofortige Nummern und leere Klammern sowie verlustfreien Mehrzeilenimport.

`cover043.spec.ts`, `visualCover043` und `titleImport043` ergänzen tatsächliche Maus-Größenänderung, Bewegung/Zentrierung, Doppelklick, individuelle Schriftgestaltung, mehrere Elemente, Ebenen, Duplizieren/Löschen, Undo/Redo, benannte Vorlagen nach erneutem Laden, PDF und eingebettete Fade-In-Titelgrafik mit explizitem Hinweis bei nicht lesbarer Grafik. Die gemeinsame Referenz ist `shared/fixtures/cover-043.json`; alle Inhalte sind synthetisch.

`Stromscript.exe --ui-proof <Ordner>` startet dieselbe paketierte Anwendung mit isolierten synthetischen Testdaten. `ci/windows-ui-proof.ps1` schaltet Windows-Anwendungs- und Systemdesign nacheinander auf hell und dunkel, startet die EXE jeweils neu, prüft die tatsächlichen Werte und erfasst Editor, Titelblatt, Rollen, Casting, Koordination, Schauplätze, Einstellungen, Berichte, Formatfarben, Menüs, Kontextmenü, Vorschläge und UI 150/200 %. Das EXE-Icon wird separat aus der veröffentlichten Binärdatei extrahiert. Der Windows-Build erzeugt zunächst einen unveröffentlichten Review-Entwurf. Erst nach Sichtkontrolle seiner echten Windows-Aufnahmen wird das Paket veröffentlicht. Reine Kompilier-/Funktionstesterfolge ersetzen diese Prüfung nicht.

Die nativen Referenz-Titelblatt-PDFs bei UI100 und UI200 werden zusätzlich gerastert und verglichen. Lokale Vorprüfung: identische Pixel. Die abschließenden öffentlichen/Windows-Laufnachweise stehen in [ERGEBNIS_044.md](ERGEBNIS_044.md).

Das rechte Branding wird zusätzlich am tatsächlich gestarteten Programm und an der öffentlichen URL geprüft: geladene Selawik Bold, rechte Position hinter den Bedienelementen, 44-Pixel-Originalmarke und unverändert kompakte Leiste. Die Schriftdateien und ihre OFL-Lizenz liegen lokal bei; der Web-Offlinecache enthält auch WOFF2.

Der Kontextmenü-Nachweis ist verbindlich: Das tatsächliche Editor-Viewport erhält das Rechtsklickereignis, das Popup muss aufgenommen werden. Seine Fenstergröße muss bei Skriptzoom 100/150/200 % identisch sein und bei UI 150 % wachsen. Damit wird die frühere versehentliche Vergrößerung des Popups durch die Skriptfläche ausgeschlossen.

### Abschlussstand 0.4.4 DEV, Build 3

Quellstand `a83ae873be22c7cfe6f6f658e1b6c259d4d6cc8b`: [Web 49369092003](https://github.com/StromschlagProductions/Stromscript/actions/runs/49369092003) mit 100 bestandenen Browserfällen, Pages und öffentlicher Prüfung; [Windows 49369100830](https://github.com/StromschlagProductions/Stromscript/actions/runs/49369100830) mit 30 Qt-Prüfungen, Portable-Start und tatsächlichen Hell-/Dunkel-Aufnahmen erfolgreich. 25 Fenster-/Menüpaare pixelgleich; der ganze Desktop zeigt die Systemunterschiede. Kontextmenü-Größe folgt nur der UI-Skalierung. Beide nativen Referenz-PDF-Seiten bei UI100/UI200 pixelgleich. Das nach Sichtprüfung veröffentlichte ZIP wurde erneut heruntergeladen: SHA256, sämtliche CRCs, 37 Laufzeit-/Lizenzdateien und deutsche Übersetzung geprüft. [Vollständiger Bericht](ERGEBNIS_044.md) · [Bildnachweise](bilder044/).


## Prüfung 0.5

`drive05.spec.ts` und die nativen `driveProtocol05`, `driveOAuth05`, `driveHttp05`, `driveWorkspace05` prüfen denselben Revisionsgraphen, PKCE/Loopback, korrekte Tokenkodierung, vollständige Projektdaten, Konflikterhaltung und den Neustart nach einem serverseitig angenommenen Upload mit verlorener Antwort. HTTP/GIS werden dabei simuliert; dies ist keine echte Google-Kontoabnahme.

`workspace05.spec.ts` prüft das vollständige Schließen und Wiederöffnen beider Arbeitsbereiche, gespeicherte Aufteilung und Statusauswahl, gemeinsame Werkzeugleistengruppen sowie Ausrichtung, Undo/Redo und PDF. `pagination05.spec.ts` kontrolliert alle ersten Rollenabsätze nach Seitenumbrüchen im 800-Take-Projekt, links/beidseitig, Zoomänderung und Szenenverschiebung. Die PDF-Projektion wird für alle 800 Take-Paare und ausschließlich linke Nummern in beiden Profilen geprüft. Native `takePages05` prüft gerenderte Zahlenflächen auf sämtlichen Seiten mit neu beginnenden Takes; `writingWorkspace05` vergleicht Seitenanzahl und jede Zeilenposition der Ansicht mit Zwischenräumen gegen das unveränderte A4-Druckdokument.

Lokaler Stand vor Veröffentlichung: 59 Chromium-Fälle, nach dem abschließenden Profilabgleich zusätzlich 18 betroffene Browserfälle, 37 Qt-Prüfungen. Der Release-Workflow prüft den vollständigen Browserbestand zusätzlich in WebKit. Öffentliche Prüfung kontrolliert den exakten ausgelieferten Build und fertigt tatsächliche Bilder bei UI100/125/150/200 an. Windows startet die paketierte EXE in tatsächlichem Hell- und Dunkelmodus und zusätzlich mit Qt-Geräteskalierung 125/150/200 %. Das prüft die DPI-Verarbeitung der EXE; ein Windows-Systemwechsel der Monitor-DPI mit Ab-/Anmeldung bleibt ein gesonderter Hardwaretest. Bilder werden vor Veröffentlichung geprüft.

Lokale Qt-Vorprüfung auf einem virtuellen 1920×1080-Bildschirm: `QT_QPA_PLATFORM=offscreen:configfile=/tmp/strom-screen05.json` mit einer Qt-Offscreen-Konfiguration `{"screens":[{"name":"QA","width":1920,"height":1080,"logicalDpi":96,"logicalBaseDpi":96,"dpr":1}]}`. Das sind Linux-Aufnahmen und kein Ersatz für die späteren Windows-Bilder.

### Speicherort-Ergänzung 0.5

`driveStorage05`, `folderPicker05` und `projectLayout05` prüfen native automatische/ausgewählte/untergeordnete Ablage, Wiederaufnahme verlorener Anlageantworten, fremde Ordner ohne Änderungen, erneutes Finden des Standardorts, vorhandene Versionsordner nach Standardwechsel, unzulässige Ordner sowie falschen Rückgabezustand und falsches Konto. Browserprüfungen bedienen den Speicherortdialog und einen simulierten offiziellen Picker, ändern den Standardort, schreiben eine weitere Revision des alten Projekts und legen ein neues Projekt im neuen Bereich an. Das sind synthetische Protokoll- und Bedienprüfungen; echte Google-Freigaben werden damit nicht nachgewiesen.

`reportPages05` prüft am synthetischen 25-Szenen-/800-Take-Projekt, dass Szene 1 die Seiten 1–4 und Szene 2 die Seiten 5–8 umfasst. Die nächste Szenenüberschrift zählt nicht zur vorherigen Szene. Die lange Rollenliste darf die übrigen Berichtsspalten nicht aus dem sichtbaren Bereich verdrängen; vollständige Werte bleiben als Tooltip und im Export erhalten.

### Veröffentlichungsnachweis 0.5 DEV

Quellstand `cc7f97236b7c1cd8784dd8a35421ea369c691b42`: [Web 49417757270](https://github.com/StromschlagProductions/Stromscript/actions/runs/49417757270) mit 124 Browserprüfungen, Deployment und erfolgreicher öffentlicher Prüfung; [Windows 49417756649](https://github.com/StromschlagProductions/Stromscript/actions/runs/49417756649) mit 41 Qt-Prüfungen, portablem Start und tatsächlichen Hell-/Dunkel-/DPR-Aufnahmen erfolgreich. Anschließend visuell geprüft, ZIP veröffentlicht, anonym erneut heruntergeladen sowie SHA256/CRC/Laufzeiten/Lizenzen kontrolliert. 41 Widget-Bildpaare zwischen Systemmodi pixelgleich; Desktopaufnahme mit tatsächlicher Windows-Oberfläche separat geprüft. Alle 800 linken/rechten PDF-Take-Nummern in beiden Profilen und die unveränderte Titelblatt-PDF bei UI 100/200 bestätigt. [Abschlussbericht und Grenzen](ERGEBNIS_05.md).

## Prüfung 0.5.1

`ci/configure-drive.test.mjs` kontrolliert vollständige gemeinsame Konfiguration ohne Änderung der Quelle, Fehler bei fehlendem/ungültigem Secret und keine Schlüsselausgabe. `packagedDrive051` prüft die konfigurierte native Ressource. Die Drive-Browserfälle verwenden die gepackte Konfiguration ohne API-Eingabe, auch bei einer veralteten lokalen Einstellung. `icons051.spec.ts` prüft identisches Windows-Favicon, alle PNG-Größen, Apple-Touch-Link, Manifest und lesbare helle Icon-Platte mit dunklem Motiv in beiden Browser-Systemmodi. Bestehende Speicher-/Konflikt-/Neustartfälle bleiben Bestandteil des vollständigen Qt-/Browserlaufs. Keine echte private Google-Anmeldung im CI.

Der ausschließlich manuelle Workflow-Parameter `qa_only` prüft die Integration bei Bedarf mit einem synthetischen Schlüssel. Dieser Modus kann weder Pages deployen noch Windows-Pakete veröffentlichen oder als Download-Artefakt anbieten. Reguläre Push-/Veröffentlichungsbuilds benötigen weiterhin zwingend das echte Actions-Secret.

Abschluss 0.5.1: Quellstand `0baedf7c978774196b7ea6777f4908ae817d9f3c`, [Web 49476357630](https://github.com/StromschlagProductions/Stromscript/actions/runs/49476357630) und [Windows 49476501654](https://github.com/StromschlagProductions/Stromscript/actions/runs/49476501654) erfolgreich mit regulärer Secret-Konfiguration. 126 Browserfälle, zwei Build-Konfigurationsprüfungen, 42 Qt-Prüfungen, portable EXE-Starts, tatsächliche Hell-/Dunkel-/DPR-Aufnahmen und öffentliche Web-Prüfung bestanden. Nach Sichtkontrolle veröffentlicht, öffentliches ZIP erneut geladen und geprüft. [Vollständiger Bericht und Grenzen](ERGEBNIS_051.md).


## Prüfung 0.6

`storage06.spec.ts`, `pages-menus06.spec.ts`, `saveFlow06`, `readableDriveLayout06` und `pageRules06` ergänzen normale Speicherung nach Import ohne Übernahmeschritt, neue Geräte mit gemeinsamem synthetischem Drive, native aktuelle Dateien, unveränderte Downloadzuordnung, lokale Speicherung, Schließen/Fehler/Verwerfen, gehaltene Uploads, Offline-Neustart, Umstellung nach verlorener Antwort, Namenskollision und stabiles Umbenennen. Tabwechsel während der ersten Zuordnung darf keine fremde Identität binden. Verwerfen darf keine neue automatische Übertragung starten. Die gemeinsame Datei `shared/fixtures/workflow-06.json` enthält optionale Umbrüche und unbekannte zukünftige Projektdaten.

Menüs werden bei 900/420 px und UI 100/150/200 mit Maus, Pfeilen, End und Escape auf Begrenzung und horizontale Scrollfreiheit geprüft. DOM/PDF prüfen Rollenketten, Klammerabsätze, Take-Nummern, Szenenumbrüche und Zoomunabhängigkeit. Native Prüfungen verwenden dasselbe Druckdokument für die Ansicht und kontrollieren überlange Spielanweisungen. UI-Proof erfasst zusätzlich tatsächliche Speichern-/Öffnen-/Seitenumbruchdialoge. Private Google-Anmeldung und iPad bleiben persönliche Abnahme. Abschließende CI-/Downloadnachweise stehen in [ERGEBNIS_06.md](ERGEBNIS_06.md).

Abschluss 0.6: Quellstand `bb1eaaaab676a8ad48c683c08f12856fed6aca9c`, [Web 49502850108](https://github.com/StromschlagProductions/Stromscript/actions/runs/49502850108) und [Windows 49502849248](https://github.com/StromschlagProductions/Stromscript/actions/runs/49502849248) erfolgreich. 152 Browserfälle, zwei Konfigurationsprüfungen, 45 Qt-Prüfungen, tatsächliche Hell-/Dunkel-/DPR-Aufnahmen und öffentliche Web-Prüfung bestanden. Nach Sichtkontrolle veröffentlicht; öffentliches ZIP anonym erneut geladen und bytegleich bestätigt. [Bericht und Grenzen](ERGEBNIS_06.md).

## Prüfung 0.6.1

`corrections061.spec.ts` prüft die gemeinsame Gesprächsreihenfolge, Präfixe, reine Namensübernahme, Folgetab, sofortige Cursorposition zwischen leeren Klammern in beiden Profilen, Escape/Pfeile/Auswahl, aktive/abgelaufene/getrennte Kontozustände und ausstehende Kontoprüfung. Speicherregressionen erhalten Projekt-/Accountzuordnung und alte Fassungen nach Trennung und Wiederverbindung; ein anderes Konto darf nichts hochladen. `keyboard061` und `connectionStorage061` prüfen dieselben Übergänge und Speichergrenzen in Qt.

`shared/fixtures/pages-061.json` wird für beide Oberflächen verwendet. Der Browser kontrolliert alle Rechtecke und Abstände, scrollt das gesamte Skript bei 100/125/150/200, ändert Fenster und Navigator, bearbeitet den Text und vergleicht PDF-Platzierungen vor/nach den Ansichtsänderungen. Die native tatsächliche App erfasst mehrere Übergänge in beiden Profilen und allen vier Zoomstufen sowie das leere Klammerpaar vor der ersten Eingabe. Vor beiden Klammeraufnahmen wird das echte Fenster samt eingebettetem Editor aktiviert; Fokus und tatsächlich dunkel gezeichnete Cursorpixel werden geprüft. Eine Aufnahme eines inaktiven Fensters gilt nicht als Cursornachweis. Die öffentliche Web-Prüfung lädt dieselbe Datei und kontrolliert/speichert mehrere Übergänge in allen Zoomstufen. Der reguläre Windows-Lauf wiederholt die tatsächlichen App-Starts in System-Hell-/Dunkelmodus und mit DPI-Skalierung 125/150/200.

Abschließende Lauf- und Auslieferungsnachweise stehen in [ERGEBNIS_061.md](ERGEBNIS_061.md). Sämtliche Dokumente und Konten sind synthetisch; echte Google-Anmeldung und iPad bleiben persönliche Abnahme.

Abschluss 0.6.1: Quellstand `606c826b4f65fa5a9dd1b17a7cc156cfa58158ec`, [Web 49521331761](https://github.com/StromschlagProductions/Stromscript/actions/runs/49521331761) und [Windows 49521348149](https://github.com/StromschlagProductions/Stromscript/actions/runs/49521348149) erfolgreich. 164 Browserfälle, zwei Konfigurationsprüfungen, 47 Qt-Prüfungen, vollständiger mehrseitiger Zoomdurchlauf, tatsächliche Hell-/Dunkel-/DPR-Aufnahmen und öffentliche Web-Prüfung bestanden. Der native Cursornachweis prüft Fokus und sichtbare Pixel vor der Eingabe. Nach Sichtkontrolle veröffentlicht; öffentliches ZIP anonym erneut geladen und bytegleich bestätigt. [Bericht und Grenzen](ERGEBNIS_061.md).

## Prüfung 0.6.2

`drive062.spec.ts`, `conditionalDrive062` und `currentRecovery062` ergänzen Erstanlage, mehrere Aktualisierungen ohne v3-ETag-Header, ungeeignete Kennungen, atomar abgewiesene gleichzeitige Änderung, externe Inhalte, divergierende Historien und verlorene Commit-Antworten. Die UI-Wiederaufnahme lädt lokal erhaltene Änderungen nach Neustart und speichert ohne Neuimport unter derselben aktuellen Datei- und Projekt-ID. Die bisherigen Drive-/Speicherregressionen laufen mit dem korrigierten Standardtransport ebenfalls ohne v3-ETag. [API-Vertrag und Grenzen](DRIVE_CONDITIONAL_062.md), [Abschlussbericht](ERGEBNIS_062.md).

Abschluss 0.6.2: Quellstand `a2d43798bd21cd6de8e1b4a3ca3fdfa9b434c67c`, [Web 49528015828](https://github.com/StromschlagProductions/Stromscript/actions/runs/49528015828), [Windows 49528030821](https://github.com/StromschlagProductions/Stromscript/actions/runs/49528030821). 176 Browserfälle, zwei Konfigurationsprüfungen und 49 Qt-Prüfungen bestanden. Öffentliche Web-Version, portable Windows-Starts und anonymer ZIP-Download geprüft. Simulierte Konkurrenzfälle sind keine echte Google-Abnahme. [Bericht](ERGEBNIS_062.md).

## Schreibflusskorrektur 0.6.3

`writing-flow063.spec.ts` und Qt `writingFlow063` ergänzen echte Tastatur-/Mausbedienung in synthetischen Skripten mit mehr als120/200Seiten, mittleren Schreibstellen und Seitenumbrüchen, Sicherung während des Tippens, gehaltenem Upload, vollständigem Undo/Redo und erneutem Speichern mit derselben Identität. `writing-performance063.spec.ts` ist ein ausdrücklich aktivierbares54-Fälle-Messraster (`STROM_PERF=<Ausgabeordner>`); die normale Testsuite überspringt dieses zusätzliche Zeitraster. Die CI zeichnet es gesondert auf. `ci/performance/native-writing.cpp` misst die tatsächliche native Fensterdarstellung per Qt-Eingabe und Grab. Windows vergleicht den alten Quellstand und die Korrektur auf demselben Runner. Die öffentliche Produktionsprüfung schreibt zusätzlich an drei mittleren Stellen eines200+-Seiten-Dokuments.

[Verfahren, Messwerte, Aufzeichnungen und Grenzen](PERFORMANCE_063.md) · [Bereitstellung](ERGEBNIS_063.md).

## Integrierte PR-Prüfungen und gemeinsame Latenzgrenzen

`.github/workflows/pr-checks.yml` läuft für Pull Requests gegen main und für eine manuelle Prüfung des exakt zusammengeführten Stands. Nur `contents: read`, Checkout ohne gespeicherte Anmeldedaten, synthetische Picker-Konfiguration, keine Repository-Secrets, kein Environment, kein Deployment oder Release. Überholte Läufe desselben PRs werden abgebrochen. Die übernommenen JUnit-/Qt-Zusammenfassungen und Diagnoseartefakte bleiben erhalten.

Eine Grenzwertquelle: `ci/performance/budgets.json`. `budget.mjs` bewertet Web und native Messungen; im Messcode stehen keine numerischen Bestehensgrenzen mehr. Beide Messprogramme schreiben vor der Auswertung vollständige Rohdaten samt Protokoll, erwarteter Fallzahl, Abschlussstatus und exakten Funktionsnachweisen. Ein Latenzfehler bricht die Erfassung nicht ab. Teilmessungen, fehlender Undo-/Cursornachweis oder abweichendes Protokoll werden als ungültig abgewiesen. Artefakte bleiben auch bei Grenzwertfehlern erhalten. `node --test ci/performance/budget.test.mjs` prüft alle Grenztypen sowie unvollständige/funktional falsche Ergebnisse. Die numerischen Werte aus PR #3 wurden nicht gelockert.

| Prüfung | Umfang |
| --- | --- |
| PR Web | vollständiger Build und Funktionstests in Chromium/WebKit |
| PR Latenz | acht224-Seiten-Fälle: Seiten/fortlaufend × Drive getrennt/gehaltener Upload × Mitte/Ende, Chromium, CDP-Aufzeichnung aus; Playwright `retain-on-failure` bleibt aktiv |
| PR Windows | Qt6.8.3/MSVC-Build, alle Qt-Tests und sechs native Fälle in beiden Ansichten an Anfang/Mitte/Ende |
| Release Web | zusätzlich vollständiges54-Fälle-Raster: kurz/131/224 Seiten × beide Ansichten × drei Drive-Zustände × Anfang/Mitte/Ende; Screencasts/Profile und öffentliche Produktionsprüfung |
| Release Windows | zusätzlich Vorhervergleich, portables Paket/Start, tatsächliche Hell-/Dunkel- und DPI-Aufnahmen |
| Freigabevergleich | getrennte32-Fälle-Kontrolle mit identischem8er-Vektor: PR-Aufruf, sämtliche Aufzeichnung aus, CDP-Aufzeichnung an, Aufzeichnung plus Sicherung während des Wortes |

P95 über64 PR-Zeichen und P95 über432 Release-Zeichen haben unterschiedliche Dokument-/Zustandsmischungen. Einzelzeichen-, Stau-, Blockade- und Befehlsgrenzen gelten weiterhin je Fall. Ein grüner Grenzwert ist keine subjektive Schreibfreigabe. Die zusätzliche lokale Prüfung umfasst200% Skriptzoom und Maus-/Schreib-/Sicherungsabläufe an drei mittleren Dokumentstellen.

Undo wird nicht durch eine feste Zahl von vier beziehungsweise sechs Versuchen bewertet. Das Web-Messraster zeichnet unveränderliche Dokumentzustände auf; jeder Undo muss einen strikt früheren bekannten Zustand erreichen, sämtliche unbeteiligten Absätze/Markierungen/IDs erhalten und exakt zum ursprünglichen Dokument und Cursor zurückkehren. Die native Messung begrenzt sich durch die tatsächlich verfügbare Historie und darf deren Ausgangspunkt nicht überschreiten. `undo063.spec.ts` tippt mit650ms Abstand tatsächlich per Tastatur, reproduziert mehr als vier legitime Gruppen und prüft jeden Undo-/Redo-Zustand gegen exakte formatierte Dokumentpräfixe. Das erweitert die vorhandenen Lang-, Unicode-, Speicher- und Identitätsprüfungen.


Abschluss0.6.3: PR #3 integriert mit `cd053aa`, geprüft und veröffentlicht auf `0b707ca89137cbe9885f597dafa4a81d02dc6649`. Frische PR-, Kontroll- und Release-Läufe sowie öffentliche Auslieferung, tatsächliche Windows-Aufnahmen und anonymer ZIP-Download sind im [Ergebnisbericht](ERGEBNIS_063.md) verknüpft. Der einzelne lokale102-ms-Wartewert ist offengelegt; die Runner-Grenzen wurden nicht gelockert.

## Bedienkorrektur 0.6.4

`controls064.spec.ts` und Qt `controls064` prüfen alle sechs Zoomstufen, Altwertabbildung, Gerätespeicherung/Dokumentwechsel, getrennte UI-Skalierung, unveränderte Text-/Identitätsdaten und PDF-Geometrie. Die vorhandenen Zoomprüfungen bedienen nun das Dropdown; die alten freien UI-Skalierungsprüfungen bleiben erhalten. Menüprüfungen verwenden echte Hover-/Tastenereignisse und abgebrochene Dateiauswahl, einschließlich Import und Export. Szenenprüfungen decken fehlende/mehrfache Striche, Abstände, Präfixe, freie Zeiten, vollständige lange Vorschläge und Undo der Übernahme ab. Vorher-/Nachher-Bilder und Langdokumentmessungen müssen aus dem tatsächlich ausgelieferten Stand stammen. Das bestehende vollständige Speicher-/Konflikt-/Neustart- und Performance-Prüfraster bleibt erhalten.

Abschluss0.6.4: Quellstand80c3bfb, PR49597794744 und Wiederholung auf main49599914508 erfolgreich. Web49599911319 mit202 Browserfällen und54 Latenzfällen sowie Windows49599909259 mit51 Qt-Prüfungen,6 aktuellen Latenzfällen und tatsächlichen UI-/DPI-Aufnahmen bestanden. Öffentliche Anwendung und anonymer ZIP-Download geprüft. Nur START.txt im Archiv nachgezogen; sämtliche Programmdateien entsprechen unverändert dem geprüften CI-Paket. [Ergebnis, Rohdaten und Grenzen](ERGEBNIS_064.md).


## I21 · B08/B09: Erstaktivierung vor dem Tabwechsel

`activation-sharpness.spec.ts` prüft unter Chromium das Diagnoseprotokoll mit einem vor dem Appstart in IndexedDB vorbereiteten synthetischen Workspace: „Unbenannt“ zuerst aktiv, daneben ein langer CALVARIA-Testtext (224 Seiten). Die vorbereitende Seite führt keinen Appcode aus. Erfasst werden Kaltstart, Cache-deaktiviertes Neuladen entsprechend Strg+F5, erste sichtbare Absätze ohne Bereitschaftswartebedingung, erste Bedienbereitschaft, Cursorwechsel LOTTE/„erklärt“/blaue Besetzung, Wechsel zum langen Dokument und Rückkehr zum unveränderten kurzen Dokument. Vor diesen Anfangsaufnahmen gibt es keinen vorbereitenden Tabwechsel und keinen Textbefehl.

PNG-Aufnahmen erfolgen über CDP ohne die sonst implizite `document.fonts.ready`-Wartebedingung und ohne Ausblenden des Cursors. Eine begrenzte lesende Frameprobe protokolliert Fontstatus, neue Absatzanzahl, Seitenflächen, Papier-/Rahmenhöhe, Skalierung und Aktivierung. GPU-Angaben, verfügbare Layerereignisse, Quellcommit und Dirty-Status stehen in `activation.json`. Die Probe ist eine Diagnose mit zusätzlichem Leseaufwand, keine Schreiblatenzmessung. Rohdaten enthalten ausschließlich synthetischen Text.

`web-sharpness.spec.ts` verwendet dieselbe Folge zusätzlich im direkt gestarteten Windows-Edge, damit nicht Playwright-Standardschalter die Arbeitsplatzglättung verändern. Die Windows-Diagnose läuft mit dem zugehörigen Checkout; sie lädt keine fremde ältere EXE. `tauri-prototype.yml` baut EXE und Web-Editor gemeinsam und misst normale sowie große Fenster. Die veralteten separaten `tauri-sharpness.yml`/`perf-window.yml` mit festen fremden Artefaktläufen wurden entfernt; die brauchbaren Schärfe-/Messhelfer bleiben bestehen. Keine fremden laufenden Messungen wurden abgebrochen.

Ein bestandenes Diagnoseprotokoll bedeutet nur, dass die nötigen Zustände vorliegen und kein Text geändert wurde. Gleichbleibende Positionen, identische Pixel oder gleichmäßig weich geglättete Absätze sind kein Nachweis einer B08-Korrektur. Ein Software-GPU-Lauf kann die Beobachtung auf dem Benutzerrechner nicht widerlegen. Technischer Schärfenachweis, eingehaltene Schreiblatenz und persönliche Bestätigung bleiben eigenständige Anforderungen.

## Audit #33 · verbindliche gemeinsame Windows-Abnahme

Ab dem Reparaturstand `3595b2dc` ist die native Glättung keine lediglich erfolgreiche Diagnose mehr. `browser-display-current.yml` und `web-pages.yml` verlangen am tatsächlich gebauten/entpackten Windows-Paket `STROM_SHARP_ASSERT=1`, `STROM_SHARP_VARIANTS=basis` (keine CSS-Injektion), `STROM_SHARP_EXPECT_WC=auto`, `STROM_SHARP_SCALES=1,1.25,1.5`, `STROM_SHARP_ZOOMS=125,150` und `STROM_SHARP_TABS=1`. Vor dem ersten Klick sowie nach Cursor-, Absatz- und tatsächlichen Tabwechseln werden sichtbare Originalglyphen aufgenommen. Die ursprüngliche regionale Schwelle bleibt unverändert; zusätzlich werden schwarze Glyphen oberhalb farbiger Rechtschreibunterstreichungen gemessen. Bildherkunft, Sichtbarkeit, effektive Schrift-/Transformregeln, EXE-SHA256 und Produktquelle gehören zum Befund. Ein bloßer grüner Diagnoseabschluss oder gleichmäßig graue Absätze reichen weiterhin nicht.

Die native Ausnahme betrifft ausschließlich `will-change`, nicht Originalschrift, 12 pt, Glyphenform, Transform-Skalierung oder PDF-Geometrie. Der gemeinsame DOM-/Fontvertrag erwartet nativ `auto`, im Browser unverändert `transform`; seine unabhängigen Schrift- und Geometrieassertions bleiben bestehen. Die bereits bestätigte negative Basis und die beiden begrenzten Kandidaten sind im [Gesamtbericht](RESULT_20261218_AUDIT33_GESAMT.md) dokumentiert.

Ergänzende Pflichtgates: unabhängige Bildschirm-/PDF-Geometrie, semantischer Zoomanker, aktuelle Datei-/Exportfunktionen, originale Schreibbudgets bei sämtlichen angebotenen Zoomstufen mit Schwerpunkt 125/150 %, tatsächlicher portabler Normalstart ohne Entwicklerwerkzeuge und über echte OS-Dateidialoge. `audit33-native.spec.ts` prüft zusätzlich Rollenidentität, einmalige Importnormalisierung, reale Datei/Quittung, zwei Prozessneustarts ohne Umschreiben und getrennte echte Sprecher-PDFs. Die Pfadauswahl dieses automatischen Funktionstests erfolgt ausdrücklich im gekennzeichneten Testdialogmodus und ersetzt nicht den gesonderten normalen OS-Dateidialognachweis. K4 wird über den tatsächlichen Fenstertitel des Prozesses geprüft, im Normalstart ohne Testmarker.

Die Gates liegen vor der öffentlichen Webumschaltung bzw. der DEV-ZIP-Veröffentlichung. Ein softwaregerenderter Windows-Runner ist eine konkrete technische Abnahmeumgebung, kein universelles LCD-Versprechen für alle GPUs oder Ersatz einer nicht erfolgten persönlichen Produktfreigabe. V1–V4 und die gelegentliche Web-/GPU-Unschärfe bleiben separat abgegrenzt.

Der begrenzte Fortsetzungspfad `qualify-audit33.yml` qualifiziert die bereits gebauten b0d322cc-Artefakte, ohne sie neu zu bauen oder die ZIP zu verändern. Feste Run-/Quellprüfung und eine ausdrückliche Pfadfreigabe erlauben nur Prüfhilfen/CI/Dokumentation. Die aktuelle Tab-Farbprobe löst DOM-Knoten und Stile atomar auf und verlangt verbundene Elemente; keine Farb-/Dokumentassertion wird gelockert. Erfolgreiche vollständige Browserprüfungen dürfen nur bei nachgewiesen objektgleichem Programmcode übernommen werden. Native Schärfe, tatsächliche Datei-/PDF-Funktionen und ursprüngliche Schreibbudgets bleiben Pflicht. Bereitstellung ausschließlich über den bereits zugelassenen Veröffentlichungszweig, ohne Änderungen an der Umgebungsregel.
