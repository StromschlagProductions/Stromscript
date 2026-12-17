# Auftrag B · Erzählmodelle und gemeinsame Timeline-Integration

Aktueller Anschlussauftrag zur Bedienung: [Story Room · Ergebnis](STORY_ROOM_RESULT.md).
Dieser Bericht bewahrt den ersten integrierten Programmstand und seine damaligen
Prüfungen; neue Oberfläche, Hilfe, Nummerierung und Build sind im Anschlussbericht
beschrieben.

## Stand und Grenze

Gemeinsamer Feature-Branch `feature/narrative-timeline-overlays`, [PR #17](https://github.com/StromschlagProductions/Stromscript/pull/17)
gegen den ausdrücklich beauftragten Menüstand `feature/brand-navigation` / `1dd4741`
(Programm `b826f34`). Kein Abzweig vom GDI-Versuch. As abgegrenzte Lieferung
`feature/scene-timeline` / `0afbb9b` einschließlich Code `10af86b` wurde kontrolliert
per Merge in diesen eigenen Branch übernommen. A-Branch und B17 bleiben unverändert.

**Codecommit B: `86c687660195c9b2c90ffc67aa752c060f8edfd2`.** Spätere Nachweise und
Katalogpflege werden gesondert versioniert. Die gemeinsame Funktion ist im echten
Editor angeschlossen, keine unverbundene Modellbibliothek. Die vollständigen CI-Ergebnisse und die gesonderten fehlgeschlagenen Latenzfälle
stehen unten. Alle gestarteten Prüfungen sind beendet; keine Hintergrundarbeit
wird als noch laufende Lieferung behauptet.

| Lieferzustand | Status |
| --- | --- |
| Modelle implementiert | ja |
| Mit As Timeline im Feature-Stand integriert | ja |
| Im tatsächlichen Browsereditor / gebauten Offline-Paket geprüft | ja |
| Gebündelte finale Windows-/WebView2-Prüfung | ausgeführt: Funktion/Dateisicherheit/PDF bestanden, Gesamt-Latenzfreigabe wegen Ausreißern nicht erteilt |
| Mit B17/GDI integriert | nein, gehört zur späteren Schriftintegration |
| Produktiv bereitgestellt / main gemergt / Release | nein |

## Funktion

**Timeline → Erzählmodell** bietet Ohne Modell, Save the Cat, Heldenreise,
Drei-Akt-Struktur, Story Circle und ein eigenes/Mystery-Schema. Phasenbänder und
Orientierungspunkte lassen sich unabhängig ausblenden. Die mitgelieferten Varianten
und ihre Annahmen stehen direkt in der aufklappbaren Erklärung sowie in
[NARRATIVE_MODELS.md](NARRATIVE_MODELS.md). Keine Pflichtkarten, Fragenkataloge,
Figurenpflege, Spannungswerte oder starren Abweichungswarnungen.

Die Zeitbasis ist ausdrücklich keine, aktuelle Ist-Schätzung oder freiwillige
Zielspielzeit. B multipliziert relative Referenzen mit dieser Basis und verwendet
As `axis.percentFor(seconds)`; Szenen und Modellbänder haben denselben Ursprung und
dieselbe Skala. Zielüberschreitung bleibt sichtbar. Ohne positive Basis bleiben
qualitative Hinweise und relative Anteile verfügbar, aber keine erfundenen
Sekundenmarken. `high:null` bleibt eine offene Obergrenze. Keine Addition paralleler
Ereignisse und kein Rückparsen von Fußtexten.

Ein Schema ist eine Referenz, keine erkannte Dramaturgie. Es gibt keine semantische
Analyse, Szenen-Wendepunkt-Zuordnung oder Spannungskurve. GEORGE, STEVEN, Ollama und
weitere Dienste werden weder benötigt noch angesprochen.

Eigene Schemata erlauben Namen, relative Phasenbereiche, Punkte und kurze
Erklärungen. Ein freiwilliger Mystery-Arbeitsvorschlag verwendet erhaltene
STORYFORGE-Prinzipien. Eingabefehler überschreiben kein gültiges Schema. Lücken sind
erlaubt; Bereiche müssen aufsteigend sein und dürfen sich nicht überlappen. Inhalte
werden als Text behandelt, nie als Markup ausgeführt.

## Schnittstelle und kleine Integration

Neue unabhängige Module unter `web/src/narrative-timeline/`:

- `contracts.ts`: exportiert `NarrativeModel`, `NarrativePreferences`,
  `NarrativeOptions` und `NarrativeComponent`.
- `models.ts`: lokal gebündelter, erweiterbarer Modellkatalog.
- `projection.ts`: reine relative Projektion auf die injizierte Achse.
- `preferences.ts`: begrenzte Validierung unzuverlässiger gespeicherter Ansichtsdaten.
- `view.ts`: `createNarrativeComponent(options) → { update(context), dispose() }`.
  Keine Editor-/Workerimporte, keine globalen Ereignisse, keine eigene Runtimequelle.
- `narrative.css`: ausschließlich die neue Oberfläche; keine Papier-, Font-, Header-
  oder Navigationsgestaltung.

Nach As ausdrücklicher fertiger Übergabe ist nur `workshop.ts` klein ergänzt:
Komponente an `overlayControlsHost`/`overlayHost` erzeugen, Timeline-Kontext injizieren,
bei Entsorgung abmelden und idempotent entfernen. As Runtime-/Achsen-/Darstellungscode
ist unverändert übernommen. Kein zweiter Worker oder neue Fachimplementierung in Qt.

Modellwahl, Sichtbarkeit, Zeitbasis und eigenes Schema liegen unter
`Entry.view.narrativeTimeline`, über die vorhandenen sicheren Wege `currentView()`
und `saveView()`. Die Integrationsfunktion bindet jede Speicherung an den ursprünglichen
Entry und die aktuelle Ansichtsgeneration. Nicht im Manuskript, nicht in
`project.layout`, kein Undo-Eintrag und keine Begleitdatei neben Projekten/Exporten.
Projektwechsel erzeugt eine neue gebundene Komponente. Wiederholte noch laufende
Analyserevisionen aktualisieren nur die Revisionskennung, ohne die Modellgrafik neu
aufzubauen. Geschlossene Timeline entsorgt die Oberfläche und ihren Analysebedarf.

## Selbst ausgeführte Prüfungen

Ausschließlich synthetische Projekte; keine privaten Texte oder lokalen Fonts in
Protokollen/Artefakten. Unveränderte Grenzen aus `ci/performance/budgets.json`.

| Prüfung | Ergebnis |
| --- | --- |
| TypeScript, Vite, Offline-Bundle (`npm run build`) | bestanden; bestehende Font-URL-/JSON-Attribut-/Chunkhinweise |
| Unveränderter Runtimekern/Adapter (`node --test shared/runtime-analysis/test/*.test.js`) | 54/54 bestanden |
| Gemeinsame Chromiumprüfung: B-Modul/echte Plattform + A-Timeline/Runtimehost + bestehende Werkstatt | 31 bestanden; zwei ausdrücklich opt-in historische Aufnahmeroutinen übersprungen, neue B-Aufnahmen tatsächlich erstellt |
| Gebautes Offline-Paket (`playwright.packaged.config.ts`) | 2/2 bestanden; erster Modell-/Workeraufruf erst offline, alle fünf Modelle, Zielzeit, Änderung/Neuladen, Undo/Redo und PDF |
| WebKit | lokal vor Testbeginn fehlendes Browserexecutable; vollständiger echter Linux-CI-Lauf mit installiertem WebKit bestanden |
| Lokale Schreibgrenzen, 224 Seiten, Seiten/fortlaufend × Mitte/Ende, Drive aus | je vier Fälle bei 125/150 %, alle unveränderten Grenzen eingehalten; P95 46/36 ms |
| Vollständige CI-Browser-/Bestandsprüfung [49937862618](https://github.com/StromschlagProductions/Stromscript/actions/runs/49937862618) | alle vier Jobs erfolgreich: 461 Browserfälle bestanden, 111 vorgesehene bedingte Fälle übersprungen; zusätzlich 2 Offlinepaketfälle, 4 gesonderte WebKit-Navigationsfälle, Ressourcen-/PDF-/Qt- und Konfigurationsprüfungen |
| CI-Schreibgrenzen | je 8 Fälle auf 224 Seiten bei 125/150 %, P95 34/44 ms; alle Einzel-/Stau-/Blockade-/Befehlsgrenzen eingehalten |
| Gebaute Windows-App [49937857982](https://github.com/StromschlagProductions/Stromscript/actions/runs/49937857982) | Modell-/Timeline-Bedienung, 24 Dienste-/22 Speicherfälle, 10 Datei-/Einrichtungsfälle, Appbilder, 18-Projekte-Sitzung und parallele PDF-Ausgabe bestanden. Gesamtlauf wegen 75-%-P95-Ausreißer fehlgeschlagen; gesonderte Nachprüfung unten. |
| Windows-Schreibgrenzen, erster Lauf | 150 % über vier Fälle P95 49 ms; 125/100/200/50 % bestanden. 75 %: ein Zeichen 145 ms, damit P95 über acht Zeichen 145 > 120 ms; übrige Einzel-/Stau-/Blockade-/Befehlsgrenzen eingehalten. |
| Unabhängiger PDF-Vergleich | bestanden: 19 identische A4-Seiten, gleicher Text und Wort-Seitenbezug, maximale Verschiebung 0,000 pt. |

Die neuen Fälle prüfen bekannte Modellgrenzen/Koordinaten, Ziel unter/über Ist,
fehlende Zeitbasis, offene Obergrenze, eigene Lücken/Überlappungen/fehlende Werte,
Textdarstellung, lokale Ansichtsablage, Auswahl/Scroll/Manuskript/Undo, Modellwechsel,
Projektwechsel/Neustart, Tastatur, schmales Fenster, leere/laufende/fehlerhafte
Snapshots und inaktive entsorgte Steuerungen. As erhaltene Fälle prüfen zusätzlich
viele Szenen, Nullbreiten, implizite Szene, Fehler, veraltete Antworten, schnelle
Projektwechsel, mehrere Verbraucher und Ende der Arbeit bei geschlossener Ansicht.

Der erste B-Browserlauf traf eine doppelte zugängliche Beschriftung für Region und
Auswahl. Die Region ist jetzt eindeutig als „Erzählmodell-Werkzeuge“ benannt; die
vollständige gemeinsame Wiederholung bestand. Anhand echter Appbilder wurden
Erläuterungen kompakter angeordnet. Keine Grenze gelockert und kein fehlgeschlagener
Funktionsfall bloß als offen weitergereicht.

Reproduktion für Entwickler (kein Anwender-Testauftrag):

```sh
cd web
npm ci
npm run build
CHROMIUM_PATH=/usr/bin/chromium STROM_NARRATIVE_SHOTS=../docs/narrative-shots npm test -- --project chromium --workers 1 tests/narrative-timeline.spec.ts tests/narrative-platform.spec.ts tests/scene-timeline.spec.ts tests/runtime-host.spec.ts tests/workshop.spec.ts
node ../ci/preview/package.mjs
STROM_PACKAGED=1 CHROMIUM_PATH=/usr/bin/chromium npx playwright test -c playwright.packaged.config.ts
```

[Rohmessung 125 %](narrative-checks/zoom125/measurements.json) · [Bewertung 125 %](narrative-checks/zoom125/budget.md) · [Rohmessung 150 %](narrative-checks/zoom150/measurements.json) · [Bewertung 150 %](narrative-checks/zoom150/budget.md).
Die lokale 125-%-Messung hatte die bestehende Aufzeichnung aktiviert; 150 % lief mit
`STROM_PERF_RECORD=0`. Diese Messungen werden nicht zu einem vermeintlich identischen
Vektor zusammengefasst. Die separaten CI-Raster ohne Aufzeichnung bei 125/150 % sind
zusätzlich erfolgreich; deren vollständige Laufbelege folgen unten.

## Windows-Ausreißer: Untersuchung und unveränderte Nachprüfung

Der erste Gesamt-Windows-Lauf bleibt als fehlgeschlagen erhalten; kein grüner
Funktionsablauf ersetzt das Latenzurteil. Betroffen ist ausschließlich der letzte
getippte Buchstabe im 75-%-Vektor (224 Seiten, Seitenansicht, Mitte, Drive aus,
aktive Spielzeit, 1920 × 1080, offene Navigation). Median 45 ms, letzter Buchstabe
145 ms; ein 97-ms-Long-Task fällt in dieses Fenster. Die übrigen Zeichen liegen
zwischen 37 und 64 ms. [Originalmessung](narrative-checks/windows-first75/measurements.json)
und [Originalurteil](narrative-checks/windows-first75/budget.md) sind erhalten.

Der vorhandene getrennte Profilinglauf zeigt keine gleichartige Überschreitung
über den acht Zeichen (höchstens ca. 62 ms); er ersetzt ausdrücklich nicht die
fehlgeschlagene unbeobachtete Abnahme. Das Profil zeigt überwiegend DOM-/Layoutarbeit,
keinen nachgewiesenen Modell-Overlay-Hotpath. Keine unbelegte Ursache als bewiesen
ausgeben und keine blinde Änderung an Editor oder Rendering vornehmen.

Die Nachprüfung [49940797883](https://github.com/StromschlagProductions/Stromscript/actions/runs/49940797883)
verwendet **dieselben bereits gebauten EXE-Bytes** von `86c6876` und den festen
geprüften Vorgänger `b826f34`. VERSION.txt und SHA256 müssen vor jedem Ablauf passen.
Ein neuer ausdrücklich gewählter `verify_existing`-Pfad im vorhandenen Workflow
verhindert unnötige Neubauten; der reguläre Bau-/Prüfpfad bleibt erhalten. Erst ABBA
bei 75 % auf demselben Windows-Runner, anschließend die vollständige ursprüngliche
Kandidatenfolge 125/100/200/50/75 mit gemeinsamem Profil. Identische Messprogramme,
aktive Spielzeit und unveränderte Grenzwerte. Workflowcommit `09a1027` ändert nur
diesen Prüfpfad, keinen Produktcode. Die Nachprüfung ist abgeschlossen:

| Ablauf | P95 Zeichen | Zusätzliches Urteil |
| --- | ---: | --- |
| Vorgänger 75 %, frisch, A1 | 92 ms | alle Grenzen bestanden |
| Feature 75 %, frisch, B1 | 65 ms | alle Grenzen bestanden |
| Feature 75 %, frisch, B2 | 78 ms | alle Grenzen bestanden |
| Vorgänger 75 %, frisch, A2 | 77 ms | Eingabestau 705 > 600 ms; dieser andere Fehler bleibt erhalten |
| Feature ursprüngliche Folge 125/100/200/50 % | 82/58/42/54 ms | alle Grenzen bestanden |
| Feature ursprüngliche Folge 75 % | 130 ms | P95-Grenze erneut überschritten; kein grünes Gesamturteil |

[Rohdaten und Urteile](narrative-checks/windows-recheck/) enthalten alle neun Fälle.
Die frischen Kandidatenläufe beheben oder ersetzen den Fehler nach längerer Folge
nicht. Deshalb folgt die vollständige identische Vorgängerfolge als weiterer
gezielter Kontrolllauf: [49942022030](https://github.com/StromschlagProductions/Stromscript/actions/runs/49942022030),
Prüfworkflow `cf1a8fa`, unveränderte Programmbytes. Auch dieser Lauf ist abgeschlossen:

| Unveränderter Vorgänger, ursprüngliche Folge | P95 Zeichen | Urteil |
| --- | ---: | --- |
| 125 % | 72 ms | bestanden |
| 100 % | 74 ms | bestanden |
| 200 % | 46 ms | bestanden |
| 50 % | 123 ms | P95 > 120 ms, nicht bestanden |
| 75 % | 75 ms | bestanden |

[Vollständige Vorgängermessungen](narrative-checks/windows-baseline/) sind erhalten.
Dies belegt Ausreißer auch ohne Timeline/Erzählmodelle. Es beweist weder eine
identische Ursache noch eine umfassende Gleichwertigkeit der Laufzeiten. Der
wiederholte 75-%-Fehler im Feature-Stand bleibt ein nicht erfülltes Latenzkriterium.
Keine Grenze wird angehoben und keine Stufe gestrichen. Der PR bleibt deshalb im
Entwurfsstatus; keine produktive Windows-Gesamtfreigabe.

**Abgrenzung nach Untersuchung:** Funktion und Integration von Auftrag B sind
vollständig vorhanden; das allgemeine Windows-/WebView2-Schreibverhalten bleibt
unter diesen Langprojektbedingungen nicht durchgehend innerhalb aller Budgets.
Die frischen ABBA-Läufe, wiederholte vollständige Kandidatenfolge, identische
Vorgängerfolge, Originaldaten und separates DOM-/Layoutprofil bilden einen
reproduzierbaren technischen Weiterarbeitsstand. Eine unbelegte Änderung an
Papier, Schrift oder Rendering wird aus diesem Feature-Auftrag nicht begonnen.
Die weitere allgemeine Schreiblatenzkorrektur kann an diesen festen Vektoren
ansetzen, ohne erneut Daten oder Handtests vom Anwender anzufordern. Die frühere
Aussage über fehlgeschlagene Prüfungen wird damit nicht als bloßes „offen“ ohne
Untersuchung weitergereicht.

## Sichtnachweise

[Modelle im echten Browsereditor, 1600 × 1000, CALVARIA, 150 %](narrative-shots/Modelle-Web.png)
und [schmales Fenster, 420 × 800](narrative-shots/Modelle-Schmal.png), jeweils mit
synthetischem Skript. Beide Aufnahmen wurden geöffnet und visuell kontrolliert.
Zusätzlich das direkte Vergleichspaar mit `shared/fixtures/studio-v1.json`,
CALVARIA und 150 % bei 1600 × 1000: [Browser](narrative-shots/Modelle-Plattform.png)
und [gebaute Windows-/WebView2-App](narrative-shots/Modelle-Windows.png).
Beide wurden geöffnet und kontrolliert. Betriebssystemabhängige Schriftglättung
bleibt sichtbar; diese Aufnahme behauptet keine B17-Schriftbildabnahme.
Grafik und Tabelle scrollen im schmalen Fenster lokal. Aufnahmen sind echte
App-Ausgaben, keine erzeugten Mock-ups.

## Eindeutige Testversion

[Windows-Artefakt des gemeinsamen Feature-Stands](https://github.com/StromschlagProductions/Stromscript/actions/runs/49937857982/artifacts/17064327613):
`STROMSCRIPT-Desktop-Prototyp.exe`, Code-/Workflowcommit `86c6876`. Heruntergeladen,
ZIP-CRC, VERSION.txt und beigefügte SHA256 geprüft; EXE-SHA256:
`df4e54c42bf69a70ee7598ce2add621380b044970f96fd96a3802c9a4c2398cc`.
Dies ist der gemeinsame Timeline-/Modell-Feature-Stand auf der geprüften
Menügrundlage, ohne B17/GDI, kein vollständiger aktueller Gesamtstand und kein Release.
Keine zusätzliche Anwenderprüfung vorausgesetzt.

## Fachliche und spätere Grenzen

Die zugängliche STORYFORGE-/Kreativvorarbeit wurde tatsächlich geprüft und die
geeigneten Prinzipien wiederverwendet; Varianten, Herkunft und eigene Zeitannahmen
sind dokumentiert. Externe Primärquellenseiten waren durch die Cloud-Domainliste
blockiert, die Freigabeanfrage wurde abgebrochen. Keine erfolgreiche externe
Primärquellen-Webprüfung wird behauptet. Details in NARRATIVE_MODELS.md.

B17-Abnahme, GDI-Schriftausgabe, native Überlagerung beim späteren Zusammenschluss,
empirische Laufzeitkalibrierung und ACTORIST-Vergleich sind nicht als erledigt
beansprucht. Kein neuer Qt-Fachcode, keine Fontdatei-/Rasteränderung. Der Hauptentwickler
kann den abgegrenzten gemeinsamen Feature-Stand übernehmen und muss dann besonders
prüfen, dass keine native Textebene über der Timeline steht. Keine zusätzlichen
Anwendertests oder Logsammlungen angefordert.

Katalogbezug: **I01 / I08 / I19**, I03 nur als erhaltene optionale Erweiterungsrichtung.
Der Katalog wurde gezielt zu den tatsächlich gelieferten Teilen aktualisiert.
