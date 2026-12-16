# Markenkopf, Navigation und Menüzugänge – Folge-PR #13

Aktueller Programmstand **`b826f3423af5e89c81411ecba05211f7acd30b11`**, Branch `feature/brand-navigation`, auf PR #12 (`9c275b1`, Programm `78339af`) aufbauend. Aktuelle main-Regeln und BACKLOG bis `17fcc8e` eingelesen. Eigene Arbeitskopie; Claudes parallele Schriftuntersuchung und fremde Branches unverändert. Kein Merge, Release, produktives Deployment oder Hosting-Suche. Dieser Lauf betrifft ausschließlich die beauftragten Oberflächenkorrekturen. Dokumentationscommits sind vom Programmstand getrennt.

## Tatsächlich umgesetzt

- Linker Markenkopf nur mit weißem Bildzeichen und **STROMSCRIPT**, ausdrücklich vollständig in Großbuchstaben, in der zuvor rechts verwendeten lokal eingebetteten Selawik. Kein Projektname oder Zusatzmetadaten im Markenkopf. Das Schriftbild des Skripts ist davon unabhängig. Die zwischenzeitliche falsche Interpretation als „Stromscript“ wurde korrigiert. Der Schriftzug passt auch bei vergrößerter Oberfläche vollständig in die Navigation.
- Rechts wurden Logo und Wortmarke entfernt; geschlossen gibt es dort kein Ersatzbranding. Die gesamte linke Navigationsfläche verschwindet. Ein kleiner Pfeil auf oberer Menüleistenhöhe bleibt erreichbar.
- Nach jüngster Nutzerkorrektur ist der Markenkopf um genau eine Navigationszeilenhöhe höher als die rechte Kopfumgebung. Der erste Eintrag „Skript“ beginnt eine Zeilenhöhe unter der Skriptoberkante (bei UI 100 %: 146 statt 100 px). Logo und STROMSCRIPT sind gemeinsam horizontal/vertikal im höheren Kopf zentriert. Keine zusätzliche vertikale Verschiebung des Editors. Links nur sechs Bereichszeilen; bestehende sichere Verwaltungen bleiben im eigenen Hauptbereich.
- Etwa **500 ms** seitliche Bewegung mit sanftem Anlaufen/Abbremsen. Menü, Werkzeuge, Dokumenttabs und Arbeitsbereich teilen die bewegte linke Kante; die Breite verändert sich kontinuierlich. Das feste Blatt bleibt im Ausschnitt zentriert, auch wenn es bei 150 % breiter als der Ausschnitt ist. Kein neuer Text-/Papiertransform, kein Zoom, Filter oder Compositing am Skript. Schnelle Richtungsumkehr und reduzierte Bewegung bleiben erhalten.
- Die notwendige Zentrierung beobachtet ausschließlich Breiten des äußeren Arbeitsbereichs und bestehenden Rahmens. Höhenänderungen führen nicht zu einer Zentrierrunde. Automatisches Begrenzen des horizontalen Scrollbereichs während der Bewegung wird nicht mehr als manuelles Verschieben gewertet. Vertikaler Scrollstand, Auswahl, Text und Undo bleiben erhalten. Bei Fenstern bis 700 px verwendet die Navigation eine ausdrücklich abweichende temporäre Überlagerung mit erreichbarem Pfeil; nach Bereichswahl zieht sie sich zurück. Bei geringer Höhe ist die Bereichsliste scrollbar, bei normaler Desktop-Höhe ohne unnötige Scrollleiste.

## Drei-Punkte-Dialog vollständig entfernt

`toolbar-more` und der Dialog „Alle Werkzeuge“ existieren nicht mehr. Die regulären Menüs rufen die vorhandenen Befehle auf; keine neue Fachlogik oder zweite Datenhaltung. Häufige Schreibbefehle bleiben direkt in der horizontal erreichbaren Werkzeugleiste.

| Zugang | Erfasste Befehle und Einstellungen |
| --- | --- |
| Datei | Neu, Öffnen, Speichern; bestehender Import für Fade In/Fountain/FDX/Klartext; Fountain-Export; PDF exportieren, PDF-Vorschau, bisheriger Druck/PDF-Befehl; Titelblatt gestalten |
| Bearbeiten | Undo/Redo, Fett/Kursiv/Unterstreichen; Suchen; Skriptformat; links/zentriert/rechts/Blocksatz/Profilausrichtung |
| Ansicht | Skriptzoom, Layoutprofil, Seiten/fortlaufend, Fokusmodus; bestehender Szenennavigator und Oberflächenskalierung; Szenenbesetzung, Titelblattansicht und Take-Nummern |
| Werkzeuge / linke Bereiche | Rollen und Casting, Unterlagen/Berichte; bestehende Schauplätze, Formatfarben, lokale Ablage und bisheriger lokaler Schriftimport |

Die Menüeinträge synchronisieren Werte und Verfügbarkeit beim Öffnen mit ihren bestehenden Befehlen. Schmale Fenster: tatsächliche Auswahl von Profil/Zoom, PDF-Download und Öffnen der Rollenverwaltung sowie Tastaturzugang zu allen bisherigen Werkzeuggruppen geprüft. Die fehlende feste Bohemian-Einbindung wird durch den weiterhin vorhandenen alten lokalen Import nicht als erfüllt ausgegeben.

## Echte Aufnahmen

Synthetische Leuchtturmprobe aus vorhandener gemeinsamer Fixture; Chromium 156, 1600 × 1000, CALVARIA Classic, 150 %. Kein Designnachbau. Kein privates Skript oder Zugangsdaten.

[Ausgeklappt](reviews/brand-fd7930e/01-expanded.png) · [eingeklappt](reviews/brand-fd7930e/02-collapsed.png) · [kurze tatsächliche Bildschirmaufnahme beider Bewegungsrichtungen](reviews/brand-fd7930e/navigation.webm) · [Aufnahmestand](reviews/brand-fd7930e/capture.json).

Die Celtx-Aufnahme wurde als private Bewegungsreferenz betrachtet, nicht veröffentlicht und nicht als zusätzliche Funktionsfreigabe verwendet. Keine Übernahme von Storyboard, Budget, Share-/Profilwidgets oder anderen Celtx-Funktionen. Persönliche Sichtabnahme bleibt offen.

## Originaldateien ausdrücklich offen

1. **`StromschlagAudioLogo.webp`, 780 × 772:** Das im Chat sichtbare/benannte Original ist hier nicht als zugängliche Originaldatei verfügbar. Die Arbeitskopien und das vorhandene öffentliche Markenasset enthalten nur das bisherige **202 × 200-PNG**. Diese Testfassung verwendet es ausdrücklich **provisorisch**, weiß per `brightness(0) invert(1)`, mit unveränderter Alpha/Form/Proportion. Es wurde weder nachgezeichnet noch als hochauflösendes Original ausgegeben. Die konkrete Originaldateianforderung bleibt offen.
2. **Originale Bohemian-Typewriter-TTF/OTF:** In den verfügbaren Projekt-/Arbeitsdateien nicht vorhanden. Die verlangte feste Einbindung ohne Zusatzinstallation oder erneute Auswahl, einschließlich Neustart und PDF, bleibt deshalb **blockiert**. Keine Ersatzschrift und keine bloß umbenannte andere Schrift eingebunden. Für die spätere feste Integration werden die tatsächlichen Originalbytes benötigt; die vorhandene lokale Importfunktion ersetzt diese Anforderung nicht.

Courier Prime Regular bleibt bytegleich (`72f793376f8e2841656bf21d77a5de010f2929bd6956a22ee848ad0c7eb978af`), Skriptgrundschrift 16 px = 12 pt / Gewicht 400. [Tatsächlich geladene Fontdaten](reviews/brand-fd7930e/font-facts.json). B17 folgt nun als eigener Integrationsauftrag in PR #15; Claudes Qt-/GDI-Referenz bleibt separat erhalten. B18 und andere frühere Restarbeiten bleiben eigenständig offen.

## Aktuelle Lieferung und begrenzter Abschluss des Menüauftrags

**Programm `b826f3423af5e89c81411ecba05211f7acd30b11`**, [Windows-Testpaket](https://github.com/StromschlagProductions/Stromscript/actions/runs/49896400668/artifacts/17045616977). ZIP vollständig entpacken; VERSION und SHA256 im Paket. Der Nutzer hat bereits eine vorherige App installiert und ausprobiert; daraus wird keine persönliche Bewegungsabnahme abgeleitet. Die bisherige Arbeitsversion wird nicht ersetzt.

Aktuelle echte Anwendung, synthetische Daten: [ausgeklappt](reviews/brand-b826f34/01-expanded.png), [eingeklappt](reviews/brand-b826f34/02-collapsed.png), [beide Bewegungsrichtungen als kurze Aufnahme](reviews/brand-b826f34/navigation.webm), [Programmzuordnung](reviews/brand-b826f34/capture.json), [Fontdaten](reviews/brand-b826f34/font-facts.json). Die frühere Aufnahme unten gilt ausdrücklich nur für `fd7930e`.

Am aktuellen Stand lokal **12 gezielte Chromium-Prüfungen** bestanden (4 Marke/Bewegung/kalter Dokumentwechsel, 8 Werkstatt einschließlich Aufnahme). Typprüfung bestanden. Die fokussierte unabhängige WebKit-CI-Prüfung von kaltem Dokumentwechsel und Navigation 125/150 % besteht jetzt (4 Fälle; Lauf 49896400451, Job 153770797612, Schritt 13). Vollsuite, native Abschlussmessung und unabhängiger PDF-Vergleich werden getrennt nach ihrem tatsächlichen Endstatus quittiert; laufend bedeutet nicht bestanden.

**Bestätigter Unterschied zu den Fehlversuchen:** Die Kopfzeilenbeobachtung darf ihre eigenen Höhenvariablen nicht innerhalb derselben ResizeObserver-Zustellung ändern. Diese Änderungen werden jetzt in den nächsten Animationsframe gelegt. Die äußere Blattzentrierung bleibt dagegen nach der Breitenberechnung vor dem Zeichnen; ihre Verlagerung in RAF (`0be9e88`) erzeugte im strengeren RAF-Vorlayout-Sampler bis etwa 11 px Abweichung und wurde zurückgenommen. Die früheren lediglich gecachten/verschobenen Zentrierversuche `15d9ee0`/`0be9e88` behoben die WebKit-Schleife nicht. Keine Fehlermeldung herausgefiltert. Die Bewegungsprüfung zählt Zwischenpositionen unabhängig per RAF und prüft die endgültige Zentrierung nach Layout per ResizeObserver. Vorlayout-Koordinaten sind kein Nachweis des anschließend gezeichneten Bilds. Persönlich ausreichend flüssige Bewegung bleibt offen.

Original-WebP 780 × 772 und originale Bohemian-Typewriter-Datei bleiben wie oben offen/blockiert. Alle früheren B14–B18-/I05-Restanforderungen bleiben erhalten. Kein Merge, Release oder Produktdeployment. B17 wird isoliert auf `feature/b17-native-surface` / PR #15 fortgesetzt; sein experimenteller Stand ist keine bereits gelieferte Schriftkorrektur.

## Historische Nachweise am früheren Stand fd7930e


24 gezielte Prüfungen im vorherigen Stand `80e9dc0` bestanden. Nach der ausdrücklich verlangten Großschreibung und dem Schutz vor Abschneiden bei großer UI-Skalierung: **11 Navigations-/Bewegungsprüfungen am Endstand bestanden**, zusätzlich Kopfgeometrie bei UI 100/150/200. Typ-/Produktionsbuild und Web-Testpaket bestanden. Die abschließende CI führt das vollständige vorhandene Prüfprogramm aus; ausstehende Resultate sind nicht automatisch bestanden.

Die neuen Bewegungsproben erfassen nach der äußeren Breitenplatzierung tatsächliche Zwischenpositionen und kontrollieren gemeinsame Chromekanten, konstante Blattbreite, Zentrierung ohne abschließenden Sprung und vertikalen Scrollstand bei 125/150 %. [125-%-Framewerte](reviews/brand-fd7930e/motion-geometry-125.json), [150-%-Framewerte](reviews/brand-fd7930e/motion-geometry-150.json). Öffnen/Schließen erzeugte **0 dokumentweite Scans, 0 Dokumentserialisierungen, 0 Absatzmessungen und 0 IndexedDB-Schreibvorgänge** in diesen vorbereiteten Abläufen. Geräteeinstellung im localStorage ist beabsichtigt. Dokumentobjekt und Auswahl bleiben identisch. Vorhandene Prüfungen decken Undo, Dokumentwechsel, alte Formularaktionen, Reduktion der Bewegung, Richtungsumkehr und Fokus-/Druckgeometrie ab.

Das sind begrenzte Softwareprüfungen, keine persönliche Bewegungs-/Schriftabnahme auf dem Arbeitsplatz und keine Garantie beliebiger Hardware, Projekte oder Langzeitsitzungen.

## Leistung ohne gelockerte Grenzen

Unverändert: Zeichen-P95 ≤120 ms, längstes Zeichen ≤200 ms, Eingabestau ≤600 ms, Wartezeit ≤100 ms, längste Blockade ≤250 ms, Befehl ≤300 ms.

Finaler lokaler Endstand `fd7930e`: **224 Seiten, aktivierte Spielzeit, offene Navigation, Seiten/fortlaufend × Drive aus/gehaltener Upload × Mitte/Ende, je 64 Zeichen. 125 % P95 57 ms, 150 % P95 58 ms; alle Grenzen bestanden.** [125 %](reviews/brand-fd7930e/final-125/budget.md), [Rohdaten](reviews/brand-fd7930e/final-125/measurements.json), [150 %](reviews/brand-fd7930e/final-150/budget.md), [Rohdaten](reviews/brand-fd7930e/final-150/measurements.json).

Schreiben während tatsächlicher Navigation im Vorstand `80e9dc0` (vor reiner Wortmarkenkorrektur): 125 % P95 86 ms, 150 % 91 ms; sämtliche Grenzen bestanden. [125 %](reviews/brand-fd7930e/motion-80e9dc0-125/budget.md), [150 %](reviews/brand-fd7930e/motion-80e9dc0-150/budget.md). Diese lokalen Browserläufe sind keine native Windows-Messung.

**Fehlgeschlagener Zwischenlauf bleibt sichtbar:** `c6a9017`, 125 %, Seiten/Drive-Upload/Mitte: längstes Zeichen **238 ms**, Stau **614 ms**; Gesamt-P95 91 ms. [Unveränderte fehlgeschlagene Messung](reviews/brand-fd7930e/intermediate-c6a9017-125/measurements.json), [Budget](reviews/brand-fd7930e/intermediate-c6a9017-125/budget.md). Der anschließend auf demselben Computer mit gleichem Vektor gemessene Vorgänger `78339af` bestand (P95 56 ms); [Kontrolle](reviews/brand-fd7930e/predecessor-control-125/budget.md). Ein begrenzter Profilinglauf zeigte Aufwand in vorhandener Absatzmessung/Editoraktualisierung und Layout, bewies aber keine eindeutige Ursache dieses Ausreißers. Er ersetzt den Fehler nicht als Abnahme. Ebenso beweisen spätere bestandene Läufe keine gezielte Beseitigung seiner Ursache. Keine pauschale Erklärung „Runnerstreuung“ und kein allgemeiner Performanceabschluss. [Weiterer Zwischenlauf 150 %](reviews/brand-fd7930e/intermediate-c6a9017-150/budget.md) bestand.

## Lieferung und abschließende CI-Quittungen

Programm `fd7930e45007731f6d111270533ce6141063e531`. [Windows-Buildlauf](https://github.com/StromschlagProductions/Stromscript/actions/runs/49886024785), [Web-/Funktionsprüfungen](https://github.com/StromschlagProductions/Stromscript/actions/runs/49886024906), [B08-Softwareprüfung](https://github.com/StromschlagProductions/Stromscript/actions/runs/49886024763). Das Windows-Artefakt heißt **STROMSCRIPT-Markenkopf-Windows**; `VERSION.txt` und `SHA256.txt` nennen vollständigen Programmstand und Binärhash. Kein Release und keine Änderung der öffentlichen Web-App. Konkrete Artefaktlinks und bis zur vereinbarten Übergabe beendete Prüfungen werden unten ergänzt. Die ältere HTTPS-Vorschau bleibt blockiert; keine neue Hosting-Suche.


### Bereitgestellter Vergleichsbuild und abgeschlossene Web-Schreibprüfungen

**[Windows-Testversion STROMSCRIPT-Markenkopf-Windows](https://github.com/StromschlagProductions/Stromscript/actions/runs/49886024785/artifacts/17039229143)**, ausdrücklich Programm `fd7930e45007731f6d111270533ce6141063e531`. ZIP vollständig entpacken, `STROMSCRIPT-Desktop-Prototyp.exe` starten. `VERSION.txt` nennt den Quellcommit, `SHA256.txt` den Binärhash. Das Paket kennzeichnet das provisorische alte Logo und die fehlende originale Bohemian Typewriter ausdrücklich in `VERGLEICH.txt`.

[Web-Testpaket desselben Builds](https://github.com/StromschlagProductions/Stromscript/actions/runs/49886024785/artifacts/17039583969) ist ein Download, keine HTTPS-Vorschau.

Finale unabhängige CI-Webschreibprüfung am Programmstand: **125 % P95 44 ms** (Job `153734293907`), **150 % 33 ms** (Job `153734293966`), jeweils 64 Zeichen über acht 224-Seiten-Fälle mit aktivierter Spielzeit und alle unveränderten Grenzen bestanden. Die vollständigen Browser-/Windows-Funktions- und Dauerprüfungen laufen bei Bereitstellung des Pakets noch; ihr endgültiger Status wird getrennt angegeben. Ein verfügbarer Build wird dadurch nicht als vollständige Produkt-/Gestaltungsabnahme ausgegeben.

### Endquittung Web am aktuellen Programm b826f34

Lauf **49896400451 vollständig erfolgreich**: 423 Browserfälle bestanden, 107 ausdrücklich bedingt übersprungen, keine Fehler; zusätzlich vier vorgezogene WebKit-Fälle, Offlinepaket, echte App-Aufnahme, 18-Projekte-Ressourcenlauf und große parallele PDF-/Eingabe-/Undo-Prüfung bestanden. Im Ressourcenlauf stieg der verwendete Heap von 6,08 auf 6,66 MB, Ereignisbehandler blieben 274 und Spielzeitworker 1; dies ist ein begrenzter Lauf, kein allgemeiner Leak-Ausschluss. Qt-Bestand ebenfalls grün, separat von der Web-/Tauri-Schriftausgabe.

Aktuelle CI-Webschreibprüfung: **125 % P95 34 ms**, **150 % P95 26 ms**, jeweils 64 Zeichen über acht große Dokumentfälle; sämtliche unveränderten Grenzen bestanden. Jobs 153770797513 / 153770797632. Diese Werte gelten für den Menüstand, ausdrücklich nicht für den folgenden Qt-/GDI-Integrationsversuch B17.

### Endquittung Windows und unabhängiges PDF am aktuellen Programm b826f34

Lauf **49896400668 vollständig erfolgreich**, einschließlich separatem PDF-Vergleichsjob 153780834586 (Windows/WebView2 gegen unabhängig erzeugte Chromium-Ausgabe). Hauptjob 153770995205: 24 native Dienste- und 22 Dateispeichertests, echte Datei-/OAuth-Konfiguration, Oberfläche, B08-Softwareprüfung, paralleles großes PDF mit Eingabe/Undo und 18-Projekte-Ressourcenlauf bestanden. Ereignisbehandler blieben 276, Worker 1; Heap nach 18 Projekten 7,25 MB, zwischenzeitlich 19,47 MB.

Native Schreibprüfung im großen Fenster bei **150 %: P95 37 ms / 32 Zeichen**, gesonderte 125-%-Probe **56 ms / 8 Zeichen**. Weitere Proben: 100 % 57 ms, 200 % 39 ms, 50 % 103 ms und 75 % 102 ms, jeweils acht Zeichen und sämtliche unveränderten Grenzen bestanden. Diese Stichproben sind kleiner als die 64-Zeichen-Webmatrix; kein Schluss auf beliebige Rechner oder dauerhafte Fehlerfreiheit. Die früheren fehlgeschlagenen Zwischenmessungen bleiben im historischen Abschnitt erhalten. B17-Integration ausdrücklich separat und weiterhin offen.
