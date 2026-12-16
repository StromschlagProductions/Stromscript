# Parallele Umsetzung: Szenen-Timeline und Erzählmodelle

Verbindlicher Anschlussauftrag des Anwenders vom 16.12.2026 zu I01, I08 und I19. Zwei zusätzliche Entwickler dürfen diese Funktionen jetzt tatsächlich implementieren, während der Hauptentwickler B17 und die Eingabeverzögerung bearbeitet. Kein Warten auf die Schriftfreigabe; keine neue Schrift-/Menügestaltungsrunde in diesen beiden Aufträgen.

## Gemeinsame Grundlage

- Beide beginnen in getrennten Checkouts auf dem geprüften Menüstand PR #13: Commit `1dd4741981b15b76a0a05e6cae131104ac7ba65e`, Programm `b826f3423af5e89c81411ecba05211f7acd30b11`. Nicht vom durchgefallenen GDI-Versuch abzweigen. Vor Start aktuelle AGENTS.md und BACKLOG.md auf main lesen; deren jüngere Anforderungen gelten auch auf dieser älteren Codebasis.
- Entwickler A: `feature/scene-timeline`. Entwickler B: `feature/narrative-timeline-overlays`. Hauptentwickler behält B17/PR #15. Keine erzwungenen Pushes, kein Ändern fremder Arbeitsbranches.
- Lieferung sind bedienbare Funktionen im gemeinsamen Web-/Tauri-Produkt. Ein isoliertes Rechenmodul, JSON-Katalog oder Mock-up allein erfüllt den Auftrag nicht.
- Beide Funktionen müssen offline und ohne GEORGE, STEVEN, Ollama oder weitere Dienste funktionieren. Optionale KI-Verknüpfungen später ermöglichen; jetzt keine vorgetäuschte semantische Erkennung und keinen zusätzlichen KI-Integrationsauftrag beginnen.
- Dokument, Formatierung, Papier, Schrift, Cursor, Auswahl, Scrollposition, Undo, Speicher-/Drive-Wege und PDF erhalten. Keine neuen Dateien neben gespeicherten Projekten/Exporten. Synthetische Testtexte verwenden.
- Aktuellen Look, Markenblock und seitliche Navigation erhalten. Keine umfassende Neusortierung vorhandener Produktionsbereiche. Der neue Eintrag heißt „Timeline“; Erzählmodelle sind zuschaltbare Werkzeuge darin.
- Keine Änderung an nativen Zeichen-/Transportdiensten, GDI-Oberfläche, Fontdateien oder Schriftrasterung. Keine neue Qt-Fachimplementierung.

## Befund am Ausgangsstand

`web/src/runtime-host.ts` bindet den bestehenden Worker und `shared/runtime-analysis` bereits an den Editor an. Analyse wird bisher über die sichtbaren Spielzeit-Fußanzeigen aktiviert. Das Ereignis `strom-runtime` liefert formatierte Anzeigetexte, keinen verlässlichen Diagrammvertrag. Die neue Ansicht darf weder diese Texte zurückparsen noch einen zweiten Rechenkern/Worker aufbauen.

`web/src/workshop.ts` hält den Editor bei Produktionsansichten am Leben und bietet den geeigneten Hauptbereich. Die sechs bestehenden Bereichs-IDs erhalten; Timeline als zusätzlichen Bereich ergänzen und ausdrücklich behandeln, damit der bisherige letzte Routing-Fall nicht den Castingtextgenerator öffnet.

## Gemeinsamer Datenvertrag

A stellt strukturierte, unveränderlich behandelte Snapshots bereit; B erhält sie injiziert und greift nicht selbst auf Editor, globale Ereignisse oder Worker zu.

- Zustand: keine Daten, Analyse läuft, bereit oder Fehler; Dokument-ID und Inhaltsrevision gehören zu jedem Ergebnis. Bei Änderungen/Projektwechsel alte Ergebnisse nicht als aktuell ausgeben. Ein weiterhin sichtbares letztes Ergebnis ausdrücklich als in Aktualisierung kennzeichnen.
- Ein fertiger Snapshot enthält `AnalysisResult` aus `shared/runtime-analysis/index.d.ts` und die Zuordnung stabiler Szenen-IDs zu ihren aktuellen Bezeichnungen. Bestehende implizite Szene ohne Überschrift sinnvoll benennen.
- Zeitspannen entsprechen dem vorhandenen `Span {low, estimate, high}`, Einheit Sekunden. `high: null` ist eine unbekannte Obergrenze; fehlende Werte sind nicht null Sekunden. Bestehende Szenen-`start`/`end`/`duration` verwenden. Parallele akustische Ereignisse nicht erneut addieren.
- Zeitachse: gleicher Ursprung und gleiche Abbildung von Sekunden auf die sichtbare Breite für Szenenbalken und Modellbänder. Das Timeline-Modul A besitzt diese Abbildung; B erhält Achsenbereich und Skala. Bei freiwilliger Zielspielzeit zeigt die Achse bei Bedarf auch Material jenseits des Ziels.
- Modell-Zeitbasis ist ausdrücklich keine, aktuelle geschätzte Gesamtdauer oder freiwillige Zielspielzeit. Ziel und Ist-Schätzung nicht gleichsetzen. Ohne positive Zeitbasis keine erfundenen Sekundenpositionen.
- B liefert eine eigenständige Oberflächenkomponente mit Erzeugen/Aktualisieren/Entsorgen und einem klar exportierten Typvertrag in seinem Modul. A reserviert dafür einen Host im Timeline-Hauptbereich. Kleine strukturelle Anpassungen sind Entwicklerentscheidung, Semantik und Zuständigkeiten bleiben erhalten.

## Auftrag A – nutzbare Szenen-Timeline

### Umsetzung

1. Vorhandene Laufzeit-Forschung, Adapter-/Integrationsberichte und aktuellen Code abgleichen. Rechenkern und Kalibrierung nicht ersetzen. Der Kern bleibt unkalibriert; Werte sind Schätzungen, keine Genauigkeitsgarantie und keine statistischen Konfidenzintervalle.
2. In `runtime-host.ts` einen lesenden strukturierten Zugang und einen ausdrücklichen Analysebedarf für die geöffnete Timeline schaffen. Derselbe Cache/Worker bedient Fußanzeigen und Timeline. Geschlossene Timeline beendet nur ihren eigenen Bedarf; andere Verbraucher bleiben korrekt. Bestehende Schutzmechanismen für Entry, Revision, veraltete Antworten und Aufräumen erhalten.
3. Über „Timeline“ eine echte Arbeitsansicht öffnen: Gesamtspielzeit, Minutenachse, aufeinanderfolgende farbige Szenenbalken mit zeitproportionaler Breite und verständlichen Namen; darunter kompakte Tabelle mit Szene, Dauer, Beginn und kumuliertem Ende. Namen und Zeiten auch per Tastatur/ohne Farberkennung zugänglich machen. Viele Szenen und schmale Fenster sinnvoll darstellen; keine riesige Liste in der linken Navigation.
4. Bestehende Schätzung und Unsicherheit kenntlich machen, auch bei unbekannten Dauern, leerem Dokument und Material vor der ersten Szenenüberschrift. Kein künstlich positiver Balken für tatsächlich null Dauer. Lesbare Mindesttrefferflächen dürfen die maßstäbliche Grafik nicht verfälschen.
5. Nach Dokumentänderungen aktuell darstellen und nach Projektwechsel ausschließlich das richtige Projekt zeigen. Rückkehr zum Skript erhält seinen Arbeitszustand; reine Ansicht/Modellwahl verändern keinen Skriptinhalt und erzeugen keinen Undo-Eintrag.
6. Einen klar abgegrenzten Host für B vorsehen; Modellfunktion nicht mit Platzhaltern als fertig ausgeben. Bis B integriert ist, ist die reine Timeline vollständig nutzbar.

### Dateien und Grenze

A besitzt neue `web/src/timeline/`-Module und eigene CSS, die minimale Bereichsanbindung in `workshop.ts`, den Runtime-Zugang und gezielte Tests. Keine globalen Stil-/Header-/Animationsumbauten. Notwendige kleine Initialisierungsänderungen offen dokumentieren, damit der B17-Entwickler sie konfliktarm übernehmen kann.

### Lieferung

Benutzbare Timeline im tatsächlichen Editor, Browserprüfungen, echte App-Aufnahme mit synthetischem Skript, dokumentierte Ergebnisse und PR. Leere/mehrere/lange Projekte, Änderungen, schnelle Projektwechsel, veraltete Antworten, offline, wiederholtes Öffnen/Schließen sowie Erhalt von Cursor/Undo prüfen. Schreibgrenzen bei 125/150 % unverändert prüfen; mit geschlossener Ansicht darf keine zusätzliche Zeichenarbeit laufen. Nicht die gesamte lange Historie neuer Diagnoseläufe wiederholen.

Ergebnisbericht `docs/TIMELINE_RESULT.md` nennt Code-Commit, Prüfungen, Exportvertrag und offene Punkte. Danach A als fertig abgegrenzten Stand für B kennzeichnen. B17 muss dafür nicht fertig sein.

## Auftrag B – Erzählmodelle und gemeinsame Feature-Integration

### Parallel umsetzen

1. Bestehende STORYFORGE-/Kreativmodule und erhaltene Wissensmodelle prüfen und geeignete Teile wiederverwenden. Vorbereitete Module nicht ungeprüft als integrierte Funktionen behandeln.
2. Neue, unabhängige Modell- und UI-Module unter `web/src/narrative-timeline/` entwickeln. Auswahl: „Ohne Modell“, Save the Cat, Heldenreise, Drei-Akt-Struktur, Story Circle sowie ein freiwillig definierbares eigenes/Mystery-Schema. Gewählte Varianten deutlich benennen; keine beliebigen Prozentwerte als verbindliche Lehre ausgeben. Herkunft und eigene Annahmen dokumentieren, fachliche Quellen überprüfen und Texte selbst formulieren.
3. Über derselben Timeline Phasenbereiche und Orientierungspunkte einblenden, mit kurzen verständlichen Erklärungen und Bezug zur gewählten Zeitbasis. Modellwahl oder Zielzeit ordnet keine Szenen um und schreibt keinen Text. Kein Zwang zu Beats/Karten, Fragenkatalogen, Spannungswerten oder ausgefüllten Figurenprofilen.
4. Ohne Zeitbasis bleiben Modellbeschreibung und qualitative Orientierung nutzbar. Ohne semantische Analyse nicht behaupten, eine konkrete Szene sei als Wendepunkt erkannt worden. Eine relative Schema-Markierung ist eine Referenz, kein Befund zum Skript. Keine vorgebliche Spannungskurve aus Szenenlängen erzeugen.
5. Komponenten mit synthetischen Snapshots parallel zu A entwickeln und prüfen. Dokumentbezogene Ansichtspräferenzen von Manuskriptinhalt trennen; bestehende sichere Einstellungswege nutzen.

### Integration gehört zum Auftrag B

B besitzt zunächst ausschließlich seine neuen Modell-/UI-Module, deren Tests und Dokumentation; A arbeitet unabhängig weiter. B verändert während A arbeitet weder dessen Timeline-Host noch Runtime-/Workshop-Dateien.

Sobald A den geprüften Timeline-Stand samt Vertrag geliefert hat, übernimmt B diesen Stand kontrolliert in seinen eigenen Branch und schließt seine echte Oberfläche an den vorgesehenen Host an. Dabei darf B die nötigen kleinen Timeline-Anbindungen vornehmen. A bleibt danach stabil; keine zwei Entwickler bearbeiten gleichzeitig dieselben Hostdateien. Fehlende Voraussetzungen aus A zuerst im eigenen Bericht präzisieren, unabhängige Modellarbeit fortsetzen und nicht den Anwender als Nachrichtenübermittler einsetzen.

B liefert damit einen gemeinsamen, bedienbaren Feature-Stand mit Timeline und Modell-Overlay, nicht nur eine unverbundene Bibliothek. Der Hauptentwickler übernimmt später diesen abgegrenzten Feature-Stand in die Schriftintegration und prüft das Zusammenspiel. Schriftarbeit muss dafür weder angehalten noch vorzeitig als bestanden erklärt werden.

### Lieferung und Prüfungen

Modellgrenzen und Koordinaten anhand des Datenvertrags prüfen, insbesondere geschätzte Dauer gegen Ziel, Zielüberschreitung, fehlende Zeitbasis und unbekannte Grenzen. In der echten App Modelle wechseln, ein-/ausblenden, Fenstergröße/Projekt ändern, Skript bearbeiten und zurückkehren. Browser/offline ohne LLM sowie Erhalt von Cursor, Auswahl, Undo und bisherigen Schreibgrenzen nachweisen. Beim späteren GDI-Zusammenschluss besonders prüfen, dass keine native Textebene über die Timeline ragt.

Ergebnisbericht `docs/NARRATIVE_TIMELINE_RESULT.md`, sichtbare App-Aufnahmen mit synthetischen Daten und gemeinsamer PR-Stand. Finale Windows-Prüfung für den kombinierten Feature-Stand bündeln; nicht bei jedem kleinen Commit einen kompletten Windows-Bau erzwingen. Erforderliche Prüfungen nicht auslassen oder Grenzen lockern.

## Arbeitsweise und Abschluss

Unabhängige Entwicklung sofort beginnen, nicht erst einen weiteren allgemeinen Forschungsauftrag schreiben. Reversible Implementierungsentscheidungen selbst treffen. Keine erneuten Handtests, Kommandozeilenversuche oder Logsammlung vom Anwender verlangen.

Dokumentation und Katalogstatus zu den jeweils wirklich gelieferten Teilen aktualisieren. Selbsttests und gezielte Fehlerkorrekturen durchführen; ein fehlgeschlagener Test ist ein Arbeitsauftrag, kein Anlass, ohne Bearbeitung nur „offen“ zu melden. Technische Sitzungsgrenzen ehrlich kennzeichnen und einen reproduzierbaren Weiterarbeitsstand hinterlassen; keine zugesicherte unbegrenzte Hintergrundarbeit behaupten.

Getrennt ausweisen: implementiert, im Feature-Stand integriert, mit B17 integriert und produktiv bereitgestellt. Kein automatischer Merge/Release/Deployment aus diesem Auftrag. Der Autor soll die Timeline nutzen können, nicht zum Integrationstester der drei Branches werden.
