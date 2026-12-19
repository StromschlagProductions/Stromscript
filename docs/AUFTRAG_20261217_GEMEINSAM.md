# STROMSCRIPT – Verbindlicher gemeinsamer Umsetzungs- und Lieferauftrag, 17.12.2026

## Ziel und aktuelle Freigabe

Der Anwender beauftragt drei vorhandene externe Codex-Sitzungen mit paralleler Umsetzung und einer anschließend tatsächlich nutzbaren gemeinsamen Lieferung. Haupt-Codex: Desktop-/Web-Schriftweg, stabile Darstellung, Integration und Auslieferung. Codex A: Import und Rollen-/PDF-Formatierung. Codex B: Zoomposition und Story-Room-Beschriftung. Die Zuordnung ersetzt für diese Runde As frühere ausschließliche Spielzeitaufgabe; der Spielzeitkern bleibt unverändert. Dieses Dokument formuliert die Aufträge; es startet oder benachrichtigt keine externe Sitzung.

Die neue ausdrückliche Anweisung lautet sinngemäß: Änderungen vollziehen, veröffentlichen und eine brauchbare STROMSCRIPT-Version liefern. Damit sind der abschließend geprüfte gemeinsame Windows-DEV-Download und die Aktualisierung der bestehenden Webfassung beauftragt. Frühere auf einzelne Prüfaufträge bezogene pauschale Verbote von Release/Webdeployment sperren diese Lieferung nicht. Nur der Haupt-Codex veröffentlicht. Der Auftrag fordert keinen zusätzlichen Produktmerge nach main: bestehende Branch-/Pages-/Releasewege verwenden. Falls ein regulärer Merge für diesen bestehenden Lieferweg notwendig ist, im beauftragten Umfang durchführen; keine Schutzregeln umgehen. Keine Hosting-, Konto- oder Lizenzumstellung.

Abgeschlossen ist diese Runde erst mit implementierten, integrierten Änderungen, einer vollständig entpackt normal startenden portablen Windows-ZIP mit STROMSCRIPT.exe und erreichbarer entsprechender Webfassung. PRs oder reine Untersuchungsberichte sind Zwischenstände. Keine Fertigzeit erfinden; verbleibende konkrete Fehler benennen und innerhalb des Auftrags beheben.

## Verbindliche Unteraufträge

- [Haupt-Codex: gemeinsame Darstellung und Lieferung](AUFTRAG_20261217_HAUPTCODEX.md)
- [Codex A: Import und Ausgabe](AUFTRAG_20261217_CODEX_A.md)
- [Codex B: Zoom und Story Room](AUFTRAG_20261217_CODEX_B.md)

Alle drei lesen diese Fassung, AGENTS.md, den aktuellen Katalog docs/BACKLOG.md auf main und die passenden aktuellen Verhaltens-/Dateiformatverträge. Neue konkrete Anwenderentscheidungen gehen älteren widersprechenden Texten vor. Insbesondere das alte Erzwingen der Fade-In-Pixelrasterung mit Qt/GDI ist beendet; Originalschrift und echte 12 pt bleiben.

## Ausgangsstand: gezielter Umbau statt Rücksprung

Am Zeitpunkt der Auftragserstellung geprüft:

| Quelle | Geprüfte Kennung | Bedeutung |
| --- | --- | --- |
| release/story-room-menu | 56cadbc65f53a4fb54d39c06a7f71683540a6dc7 | Führt Menüstand #25 und den bisherigen öffentlichen Papierfix zusammen. Ausgangspunkt für diese Runde; Veröffentlichungsabschluss daraus nicht automatisch ableiten. |
| PR #25, feature/menu-cleanup | 65ba86dcd6136041203e3f135d14a34a733b8185; Programm 3a938c6 | Codex Bs aktuelle Menüarbeit, unbedingt erhalten. |
| PR #23, integration/story-runtime-current | 3fbf9dbbe0135113882bfc16ff2e8ac535846673; Programm 0363e40 | Gemeinsame Funktionen aus #20/#21/#22 einschließlich Story Room und optionalem Modellvergleich. |
| PR #24, fix/paper-reload-white | 7c01bee3210ef4a4a96810d4389e0ea37a30b0d3 | Papierfix; zuvor öffentliches Programm 7afb399. Bereits enthaltene Deltas nicht nochmals übernehmen. |
| PR #27, fix/portable-gdi-start | 9ba341ebfb6825a339b4cc890288406bd6c135cf; Programm 69899dd | Geprüfter GDI-Startfix. GDI bleibt darin enthalten, daher kein Zielpaket dieser Runde. |
| PR #28, fix/screen-pdf-consistency | 8c025fc4b2a512e683f8a8668fbdcd2ee5c1b923 | Vorbereiteter Fortsetzungsrollen-Patch, noch nicht vollständig qualifiziert. Fachliches Delta übernehmen/abschließen, nicht ungeprüft den ganzen GDI-basierten Branch. |
| feature/creative-intelligence | 683ba86657c93c538f2dcc433f8f5b4700aa8d8c | Frühere getrennte Vorbereitung für optionale Assistenten. Keine bereits integrierte StoryForge-/Ollama-Funktion behaupten. |

Vor Start Remote-Zweige, offene PRs, laufende Veröffentlichungen und Programmdiffs erneut lesen. Neuere belegte Funktionsdeltas dieser Quellen erhalten. Eine laufende fremde Veröffentlichung nicht blind abbrechen oder wiederholen. Keine fremden Arbeitszweige zurücksetzen oder force-pushen.

A und B können sofort von demselben geprüften release/story-room-menu-Stand in eigenen Zweigen arbeiten; sie müssen nicht auf die Renderer-Umstellung warten. Vorgeschlagene neue Zweige: integration/browser-display-current für den Haupt-Codex, fix/import-role-output für A, fix/zoom-story-labels für B. Vorhandene gleichnamige Arbeit nicht überschreiben. Haupt-Codex übernimmt aktuelle Katalog-/Auftragsdokumentation von main ohne Rücksetzen des Produkts.

## Zuständigkeiten und Übergaben

| Bereich | Verantwortlich | Grenze |
| --- | --- | --- |
| GDI-Entfernung, Browser-/WebView2-Schärfe, Originalfonts, allgemeine Skript-CSS-Regeln, Desktop-Paket, Integration, finale CI und Veröffentlichung | Haupt-Codex | Keine neue Rollen-/Importsemantik, keine selbständige zweite Umsetzung von As/Bs Aufgaben. |
| Importnormalisierung, Rollenidentität, zuverlässig erkannte Importfarben/Besetzungsdoppelungen, Fortsetzungsrollen, zugehörige PDF-Geometrie | A | Kein Zoom-/Compositing-Umbau, keine Laufzeitforschung, kein eigener öffentlicher Release. |
| Zoomanker, Modellphasen-Beschriftung und entsprechende UI-/Zustandsanbindung | B | Keine Skalierungsart oder Schriftmaße ändern, kein Import-/PDF-Umbau, keine erneute allgemeine Menü-Neugestaltung. |

Dateien sind keine starre Verbotsliste, aber konkurrierende Logik hat genau einen Verantwortlichen. Haupt-Codex verantwortet Skript-Compositing in style.css, A nur die Fortsetzungslabel-Regeln; B verwendet für Phasen timeline-/narrative-eigene Styles. B kapselt den Zoomanker in einem eigenen kleinen Modul; in refinement.ts nur notwendige Aufrufstellen. A kapselt Importnormalisierung/Rollenformatierung ebenfalls. Haupt-Codex integriert diese engen Anschlüsse in main.ts/refinement.ts/page-presentation.ts, statt die Dateien aus einem älteren Stand komplett zu ersetzen.

Übergabe jeweils: genauer Basis- und Programmcommit, atomare Commits mit Fachänderungen und eigenen Tests, betroffene Dateien/Katalogpunkte, gezielte bestandene und fehlende Prüfungen, Integrationshinweise. A und B liefern implementierte Branches/PRs gegen den gemeinsamen Integrationsstand; Berichte getrennt als docs/RESULT_20261217_A.md bzw. _B.md. Haupt-Codex pflegt den gemeinsamen Katalogabschluss, A/B halten ihre Ergebnisse zunächst im jeweiligen Bericht fest. Nicht auf eine Chatantwort des Anwenders warten, wenn ein zugänglicher Ergebnisbranch/PR bereits alle Integrationsangaben enthält.

## Erhaltungsumfang

- Neueste Menüumstellung: vorhandene Befehls-IDs, Kürzel, Export-/Drive-Untermenüs, Letzte Projekte, Kontextmenüs und Tastaturbedienung.
- Tabs, getrennte Dokumentzustände, Undo/Redo, Cursor, Auswahl, Scrollposition, Szenensprünge, Figuren-/Zeitanalyse und Hilfe.
- Bestehendes Spielzeitmodell bleibt Standard; probabilistischer Vergleich und lokale Kalibrierwerkzeuge bleiben optional. Keine neue Modellwahl, empirische Güte oder ACTORIST-Parität behaupten.
- Datei-/Drive-Wege, produktive bestehende Konfiguration, lokale Sicherungen, Wiederherstellung und Offlinebetrieb. Keine Datenlöschung oder verlangte Browserdatenbereinigung.
- Klassisches Seitenbild, Original-Courier-Prime-Dateien, reguläre 12 pt, vorhandene Profile, Farben, Takes und Titelblatt. Keine Verdickung, Kontur, Schatten, Ersatzschrift, Stauchung oder kaschierende Größenänderung.
- Es wird nur der GDI-spezifische Zusatzweg entfernt, nicht die produktive Tauri-Datei-/OAuth-/Druck-/Speicheranbindung oder die historische Qt-Rückfallversion.
- Markenname STROMSCRIPT, vorhandenes Original-Logo, deutsche Oberfläche. Keine GDI-Experimentbezeichnung als Produktname weiter ausliefern.

## Bekannte Befunde und Prüfgrenzen

Das neue private Bild des GDI-Pakets zeigt „Error: Die gewählte Originalschrift ist im Zeichendienst nicht verfügbar.“ Dies ist ein konkreter Dienstfehler, keine bewiesene Erklärung für den fehlenden Fontzugriff. Kein weiterer GDI-Reparaturauftrag.

Der direkt gelesene öffentliche CSS-Stand verwendete zuletzt für #paper zoom:1, transform:scale(var(--view-zoom)), transform-origin:top left und will-change:transform; zusätzlich text-rendering:geometricPrecision. Ein Quellkommentar begründet die Browser-Ebene mit der Geschwindigkeitskorrektur 0.6.3, während ein nativer Sonderstil will-change:auto setzt. Der neue Nutzerbericht beschreibt leichte wechselnde Web-Schärfe beim Skripttabwechsel, die nach erneutem Wechsel verschwindet. Diese Kombination ist ein Prüfansatz, keine bewiesene Ursache. Schärfe und Geschwindigkeit gemeinsam erhalten; nicht sämtliche Render-Optimierungen blind löschen.

Historische Angabe 12 gegenüber 11 Pixeln betrifft sichtbare Buchstabenrasterung, nicht 12 gegenüber 11 Punkt. Die konkrete alte Zoomstufe/Messmethode ist in diesem Auftrag nicht sicher belegt. Fade In ist kein weiter zu erzwingendes Bildschirmraster. Die bereitgestellten PDF-Screenshots zeigen im betrachteten Absatz sehr ähnliche Glyphenbreiten und gleiche fünf Zeilenumbrüche; keine vollständige Identität der Original-PDFs oder des Drucks behaupten.

Frühere #23-Probleme: PDF während Eingabe 130,7 ms bei Grenze 120 ms; lange Löschprobe wegen ungenauer Ansteuerung nicht qualifiziert. #27 hatte bestandene reguläre Schreibmatrizen, schließt diese besonderen offenen Fälle aber laut Bericht nicht pauschal. Für den neuen Renderer ein gezielter gültiger Nachweis dieser Abläufe, keine endlosen Wiederholungen unveränderter alter GDI-Messungen. PDF-Export bleibt normaler Bedienbefehl; Nutzer muss nicht während eines kurzen Exports schreiben. Der Parallelfall ist nur eine technische Reaktionsfähigkeitsprüfung.

## Referenzen und Bilder

Verbindlich sind die textlich beschriebenen Beobachtungen und die bestehenden Original-Profile. Private Screenshots mit Skripttext werden nicht öffentlich hochgeladen. Die anderen Codex-Sitzungen haben nicht automatisch Zugriff auf diesen Chat oder Library-Dateien. Konkrete Reproduktionen erfolgen mit synthetischen Beispielen.

| Referenz | Präzise Anforderung | Zugänglicher Ersatz/Nachweis |
| --- | --- | --- |
| Leere GDI-Seite und sichtbare Fehlermeldung | Normaler Desktopstart muss sichtbaren editierbaren Text ohne GDI liefern. | PR #27 / docs/PORTABLE_GDI_START_RESULT.md dokumentiert den alten Weg; neuer Nachweis vom Haupt-Codex. |
| Fortsetzungsrolle nach Seitenwechsel | Gleiche reguläre fette 12-pt-Rollenformatierung und Profileinzüge. | Fachliches Delta aus PR #28; synthetische kurze und lange Rollen. |
| Figurenfilter/Szenentabelle mit gemischter Schreibweise | Importierte Rollennamen und vollständige Szenenköpfe großschreiben. | Synthetische Namen und deutsche mehrteilige Zeitangaben; B21. |
| Heldenreise „Entscheidend“ / „e Prüfung“ | Wörter nicht zerlegen, Felder gleich hoch und vollständig lesbar. | Modelltext und synthetische Timeline; B22. |
| Tabwechsel mit leicht wechselnder Web-Schärfe | Gleichbleibende Schärfe vor/nach Tab-, Cursor- und Fokuswechsel. | Gleiche synthetische Textstellen in zeitlicher Folge; B08. |
| Zoomsprung um mehrere Seiten | Gerade betrachteten semantischen Text an seiner Bildschirmhöhe erhalten. | Szenen-/Take-Anker mitten im langen synthetischen Skript; B20. |
| Doppelte Besetzung/abweichende SFX-Farbe im PDF-Vergleich | Herkunft und tatsächliche Importsemantik prüfen, keine Autorenzeile blind löschen. | Synthetische Fade-In-Datei mit expliziten Stilen/Besetzungsmerkmalen; A. |
| Bereitgestellte GEORGE-/STEVEN-Porträts | Dezentes Originalmaterial, keine erfundenen neuen Bilder. | assets/assistants/george-steven-original.webp; siehe zugehörige README. |

Öffentlich bereits zugängliche Testaufnahmen: docs/menu-cleanup-media/ und docs/story-room-analysis-media/ in den jeweils oben genannten Quellständen. Sie dokumentieren ihre damaligen Zustände, keine Abnahme des neuen Pakets.

## Gemeinsame Abnahme und Veröffentlichung

A/B führen einmal ihre gezielten logischen und Browserprüfungen durch; sie bauen nicht parallel jeweils den gesamten Windows-Release. Haupt-Codex führt nach Integration eine gemeinsame vollständige Qualifikation am finalen Stand aus. Wiederholung nur bei relevanter Änderung, tatsächlichem Fehler oder konkreter ungeklärter Abweichung.

1. Typ-/Produktionsbuild und relevante bestehende Fach-/Dateifälle. Chromium und WebKit, gebauter Offlinebetrieb. Fehlende Testabhängigkeiten beheben; nicht durch Auslassung grün rechnen.
2. Tatsächlich gebautes Windows-WebView2-Paket vollständig entpacken und normal ohne Entwicklerwerkzeuge starten: sichtbarer Text, neue/importierte Projekte, Öffnen/Speichern/Neustart, Schreiben/Löschen, Undo/Redo, Tabwechsel, Zoom, Story Room und Menüs. Keine Qt/GDI-Helfer als Laufzeitvoraussetzung.
3. Gemeinsame synthetische Fassung in Web und Desktop; normale und fortgesetzte Rollen, echte eingebettete Fonts und Größen, Einzüge, Farben, Take-Positionen, Zeilen-/Seitenumbrüche und Seitenzahlen in erzeugter durchsuchbarer PDF unabhängig prüfen. PDF ist Vektor-/Textausgabe, kein Bildschirmfoto. Papierstart bleibt weiß. Abweichungen zwischen Bildschirmraster und PDF-Geometrie getrennt bewerten.
4. Unveränderte ci/performance/budgets.json verwenden, alle angebotenen Skriptzoomstufen; 125/150 besonders intensiv, langes Skript in beiden Ansichten, Eingabe, Löschen, Scrollen, Zoom-/Tabwechsel. Keine künstliche Eingabeverzögerung oder schlechtere Schärfe als neue stillschweigende Voraussetzung.
5. Nur qualifizierte finale Programmdateien als eine neue portable Windows-DEV-ZIP veröffentlichen, bestehende Releases erhalten. SHA256/Versionskennung, STROMSCRIPT.exe und kurze Anleitung beilegen; ausschließlich notwendige Laufzeitdateien. Kein Installer, keine Qt/GDI-Ballastordner und keine verschachtelte ZIP. Keine unbewiesene Ein-EXE-Garantie.
6. Dieselbe gemeinsame Programmquelle über den bestehenden freigegebenen Webweg ausliefern. Bestehende Drive-Konfiguration und kompatiblen Rückweg bewahren. Exakte ausgelieferte Kennung/Assets sowie Menü, Papier, Offline, Schreiben/Undo und PDF danach lesend prüfen. Offene Sitzungen nicht zwangsweise übernehmen oder lokale Daten löschen.
7. Ergebnis: ein Windowslink, ein Weblink, klare Programmkennung, umgesetzte Katalogpunkte und kurze konkrete Restliste. Echte neue Aufnahmen aus den beiden Zielumgebungen, keine HTML-Mockups. Hardwaredruck, private Live-Drive-Synchronisation und empirische Laufzeitgüte nur als bestanden angeben, wenn tatsächlich geprüft.

## Anschluss Ollama / GEORGE / STEVEN

Diese Korrekturrunde liefert zuerst die belastbare gemeinsame Grundlage. Danach folgt ein eigener praktischer Ollama-/Assistentenauftrag unter Wiederverwendung des vorhandenen creative-intelligence-Stands: freie projektbezogene Notizen/Gespräche statt Kartenpflicht, eigenständige Ideen und optionale Serienbibeln, persistente getrennte GEORGE-/STEVEN-Gespräche, optional zwei unterschiedliche Modelle mit unabhängiger Erstmeinung und anschließender Gegenkritik. Für die bekannte 12-GB-GPU zunächst sequentielle Modellnutzung berücksichtigen, nicht zwei gleichzeitig geladene große Modelle voraussetzen.

Jetzt keine erneute Modellmarktstudie, Modellinstallation, neue Cloud-Anbindung oder große StoryForge-Neugestaltung als Voraussetzung dieser Lieferung anfangen. Aktuelle Präzisierung nach Abschluss von B: Der Haupt-Codex bindet die vorbereiteten Originalporträts bereits klein und dezent mit Namen im bestehenden Story-Room-Kopfbereich ein; sichtbare Porträts benötigen keine fertige KI-Funktion. Die Bildressource muss auch offline verfügbar sein. Keine neue Chatmaske oder behauptete Ollama-Verbindung. Details stehen am Beginn seines Einzelauftrags. Die endgültige Benennung Story Room/StoryForge und ein neuer Hauptarbeitsbereich werden durch diese Runde nicht ungefragt festgelegt.
