# Auftrag A · nutzbare Szenen-Timeline · I01 / I08 / I19

## Verbindlicher Stand

[PR #16](https://github.com/StromschlagProductions/Stromscript/pull/16) richtet sich ausschließlich gegen `feature/brand-navigation` auf dem geprüften Commit `1dd4741`, damit der Vergleich nur Auftrag A enthält. Die in main noch nicht integrierte Vorgeschichte der gemeinsamen Anwendung wird nicht als eigene Timeline-Änderung ausgegeben. Keine Zusammenführung in diesen Basisbranch durch A.

**A ist als abgegrenzter Feature-Stand fertig und für die kontrollierte Übernahme durch Codex B bereit.** Tatsächlicher gemeinsamer App-Code, keine weitere reine Modulvorbereitung. Code-/Aufnahmencommit: **`10af86b1166deecb3aa3037c1f2cb72e7d3a0ccb`**, Branch `feature/scene-timeline`.

Grundlage exakt nach [Auftragsdatei auf 303a788](https://github.com/StromschlagProductions/Stromscript/blob/303a788a3412ddd8b0d367e72e044b51b15cb840/docs/PARALLEL_TIMELINE_AUFTRAG.md): geprüfter Menüstand PR #13 `1dd4741981b15b76a0a05e6cae131104ac7ba65e`, Programm `b826f3423af5e89c81411ecba05211f7acd30b11`. Eigener Worktree; keine Übernahme des GDI-Versuchs, keine Änderung an Schrift, nativen Diensten oder fremden Arbeitsbranches. Aktuelle AGENTS.md und BACKLOG.md auf main `303a788` wurden gelesen; der Katalog ist für die gezielte Statuspflege auf diesen aktuellen Dokumentstand abgeglichen. Der Programmstand bleibt auf der beauftragten Grundlage.

| Teil | Stand |
| --- | --- |
| Szenen-Timeline implementiert | ja |
| In den gemeinsamen Web-/Tauri-Frontend-Code integriert | ja, echter Werkstattbereich 6 |
| Browserbedienung / gebautes Offlinepaket | selbst geprüft, siehe unten |
| Erzählmodelle von B integriert | nein; der echte Anschluss ist vorbereitet, kein fertiges Modell vorgetäuscht |
| Mit B17 integriert | nein; Schriftarbeit bleibt unabhängig |
| Neuer finaler Windows-/Tauri-Build für A+B | nicht erstellt; laut Auftrag gebündelt bei B |
| Merge / Release / Deployment | keines |
| Kalibriertes Modell / ACTORIST-Gleichstand | nicht nachgewiesen |

## Bedienbare Funktion

Links **Timeline** wählen. Die erhaltenen sechs Bereichs-IDs 0–5 bleiben gleich; ID 6 öffnet ausschließlich die neue Ansicht. Gesamtspielzeit, Minutenachse und verschiedenfarbige aufeinanderfolgende Szenenbalken zeigen die vorhandene Schätzung. Die Balken verwenden direkt `scene.start/end.estimate`; die Tabelle zeigt Szene, Dauer, Beginn und kumuliertes Ende. Keine Addition paralleler Ereignisdauern, kein Rückparsen formatierter Fußtexte.

Alle Szenennamen stehen vollständig in der Tabelle. Deren Schaltflächen lassen sich per Tab/Enter erreichen und geben zusätzlich Modellspannen aus; Farben sind nur ergänzende Kennzeichen. Kleine oder nullbreite Balken werden nicht künstlich verbreitert. Für viele Szenen bleibt die Tabelle lokal scrollbar, im schmalen Fenster die Zeitgrafik horizontal; die linke Navigation wächst nicht zu einer Szenenliste.

Bei Änderungen werden die früheren Werte sofort entfernt und „Spielzeit wird berechnet …“ angezeigt. Keine Diagramm-Neuerstellung bei Cursorbewegungen; aufeinanderfolgende ausstehende Textrevisionen ändern nur den leichten Zustands-/Revisionsbezug. Nach einer ruhigen Phase übernimmt die Ansicht ein zur aktuellen Entry-Identität und Inhaltsrevision passendes Ergebnis. Projektwechsel, leere Sitzung, Nullzeit, implizite Szene („Vor der ersten Szene“) und unbekannte Obergrenze werden ausdrücklich behandelt. Bei einem Workerfehler bleibt Schreiben möglich; erneutes Öffnen ohne anderen Analysebedarf kann neu anfordern.

**Skript** kehrt zum erhaltenen Editor zurück. Der Editor wird nicht neu erzeugt; Dokument, Auszeichnungen, Cursor, Auswahl, Papier-/Zoomgeometrie, Scrollposition und Undo bleiben erhalten. Reine Timeline-/Zeitauswahl erzeugt keine Autortransaktion, Speicherung oder neue Dateien neben Projekten/Exporten.

Die Berechnung bleibt unkalibriert `runtime-analysis/1`. `low/estimate/high` sind deterministische Modellspannen, keine statistischen Konfidenzintervalle. `high:null` bleibt „Obergrenze offen“; fehlende Werte werden nicht zu null Sekunden umgedeutet. Markus-/ACTORIST-Forschung und Genauigkeitsvergleich bleiben eigenständige offene Arbeit. Kern, Parameter, Kalibrierung und Workerimplementierung unter `shared/runtime-analysis` sind unverändert.

## Kleine Anschlussänderungen für die Hauptentwicklung/B17

- `main.ts`: denselben Runtime-Host vor der Werkstatt initialisieren, als `runtime` exportieren und injizieren. Keine zweite Initialisierung.
- `runtime-host.ts`: zusätzlich typisierte Snapshots und Referenzzählung für Analysebedarf. Bestehende Entry-/Inhalts-/Epoch-/Cache- und Aufräumschutzmechanismen bleiben bestehen. Fußanzeigen fordern wie bisher über ihre Einstellung an. Eine Timeline-Freigabe beendet ausschließlich ihren eigenen Bedarf; andere Verbraucher laufen weiter. Ohne Verbraucher keine Workerrechnung oder Diagrammarbeit.
- `workshop.ts`: Bereich 6 ergänzen, ausdrücklich routen und beim Verlassen/Projektwechsel entsorgen. Eine Dokumentersetzung darf die Timeline aktualisieren, statt zum Skript zurückzuzwingen. Leere Sitzung kann die Timeline als echten leeren Bereich öffnen.
- Neue Darstellung und sämtliche eigenen Stile liegen unter `web/src/timeline/`. Keine Änderung an globalem Stil, Header, Branding, Animationen, Papier oder Fontpfad. Gezielt angepasste Alt-Tests erwarten nun sieben Bereiche und den neuen letzten Tastatur-Navigationseintrag.

## Exportvertrag für Codex B

Maßgeblich sind [contracts.ts](../web/src/timeline/contracts.ts), [view.ts](../web/src/timeline/view.ts) und [axis.ts](../web/src/timeline/axis.ts). B benötigt keinen Zugriff auf Editor, globale Ereignisse oder einen Worker.

`RuntimeSource` bietet `getSnapshot()`, `subscribe(listener)` und `acquire() -> release`. Reines Abonnieren startet keine Rechnung. `RuntimeSnapshot` ist einer der Zustände:

- `empty`: keine Analysedaten, Dokument-ID bzw. Revision können `null` sein.
- `analyzing` / `error`: aktive Dokument-ID und Inhaltsrevision, keine als aktuell ausgegebene alte Analyse.
- `ready`: Dokument-ID, Inhaltsrevision, `analysis: Immutable<AnalysisResult>` und `sceneNames: Readonly<Record<sceneId,name>>`. Der gelieferte Ergebnisgraph ist auch zur Laufzeit eingefroren. Nicht verändern.

`createTimeline(host, source) -> TimelineView` liefert:

```ts
view.overlayControlsHost // B: Modell-/Zeitbasiswahl und qualitative Erläuterungen
view.overlayHost         // B: Modellbänder im selben plot wie Achse/Szenen
view.getContext()
view.subscribe(context => { /* Komponente aktualisieren */ }) // liefert sofort aktuellen Kontext
view.setTimeBasis({kind: 'none'})
view.setTimeBasis({kind: 'estimate'})
view.setTimeBasis({kind: 'target', seconds: 600}) // positive endliche freiwillige Zielzeit
view.onDispose(() => { /* B aufräumen */ })
view.dispose()
```

`TimelineContext` enthält `runtime`, `timeBasis:{kind,seconds:number|null}` und `axis`. `axis.startSeconds` ist 0; `axis.endSeconds:null` bedeutet keine positive Achsenspanne. `axis.percentFor(seconds)` gibt eine Prozentposition oder `null`, keine erfundenen Zeitpunkte. `axis.ticks` enthält Sekunden, Prozent und Minutenbeschriftung.

**Die Achse gehört A.** Modellbänder innerhalb `overlayHost` mit `left`/`width` in Prozent anhand derselben `percentFor()`-Funktion platzieren. Die Plotfläche ist responsiv, mindestens 640 px breit und im engen Fenster scrollbar; beide Spuren erhalten exakt denselben Ursprung und dieselbe Breite. Keine eigenen Pixel-/Minutenskalen aus Fußtexten ableiten. Der Achsenbereich umfasst mindestens das gesamte Material **und** eine gesetzte Zielzeit; Material jenseits des Ziels wird nicht abgeschnitten. Bei `kind:'none'` bleiben vorhandene Szenen zeitlich sichtbar, aber B erhält ausdrücklich keine Modellzeitbasis. Schätzung und Ziel sind nicht gleichzusetzen. Ohne positive Basis qualitative Orientierung, keine behaupteten Sekundenmarker.

B kann nach Übernahme in `workshop.ts` direkt nach `createTimeline` seine tatsächliche Komponente anschließen, beispielsweise mit seinem noch zu liefernden eigenen Factory-Namen:

```ts
const view = createTimeline(content, runtime);
const overlay = createNarrativeComponent({
  controlsHost: view.overlayControlsHost,
  bandsHost: view.overlayHost,
  setTimeBasis: (basis) => view.setTimeBasis(basis),
});
const unsubscribe = view.subscribe(context => overlay.update(context));
view.onDispose(() => { unsubscribe(); overlay.dispose(); });
```

Das ist ein Integrationsmuster, keine Behauptung über einen bereits vorhandenen B-Export. B definiert seine eigene Erzeugen/Aktualisieren/Entsorgen-Schnittstelle. A erhält Overlay-Hosts bei Updates; seine `render()`-Funktion ersetzt nur eigene Achse, Balken und Tabelle. Aufräumen ist idempotent. Quellenstand kontrolliert in **B's eigenen Branch** übernehmen; nicht main oder B17 durch diesen Auftrag zusammenführen. A bleibt nach Übergabe stabil. Dokumentbezogene Modellpräferenzen übernimmt B über die sicheren Einstellungswege; A schreibt nichts ins Manuskriptformat.

## Selbst ausgeführte Nachweise

Umgebung: Debian 13, Node 24.22.3, Chromium 156.0.8078.79, Playwright 1.66.0. Ausschließlich synthetische Skripte und Daten.

| Prüfung | Ergebnis |
| --- | --- |
| `npm run build` in `web` | bestanden; TypeScript, Vite und Offlinepaket. Bestehende Hinweise zu Font-URLs/Importattributen/Chunkgröße ändern keine Assets oder Schriftwahl. |
| `node --test shared/runtime-analysis/test/*.test.js` | **54/54 bestanden**, einschließlich eingefrorener Kern-/Ergebnisparität |
| `tests/scene-timeline.spec.ts`, `runtime-host.spec.ts`, `workshop.spec.ts` in Chromium, ein Worker | **24 bestanden** (23 im gemeinsamen Lauf plus eine ergänzende echte Textbereichs-Auswahlprobe), nur die separate alte I19-Video-Aufnahmeroutine mangels Aktivierungsflag übersprungen; die neue Timeline-Aufnahme wurde tatsächlich ausgeführt |
| Gebautes Paket: `playwright.packaged.config.ts` | **2/2 bestanden**: erstmaliger Worker-/Timeline-Aufruf offline, Bearbeiten, erneutes Laden, Undo/Redo, bestehende PDF-Ausgabe |
| 224 Seiten, 125 % und 150 %, Seiten/fortlaufend × Mitte/Ende, Drive aus | je vier Fälle, unveränderte Grenzen bestanden; finaler Code-Commit ausdrücklich im Messprotokoll |
| Zusätzlich 150 % mit aktiven Spielzeit-Fußanzeigen bei geschlossener Timeline | vier Fälle bestanden; gemeinsamer Host bedient weiterhin den vorhandenen Bedarf. Kein zweiter Worker. |

Die Browserfälle prüfen echte UI-Bedienung sowie strukturierte Zustände: parallele Nachläufe, unbekannte Grenzen, Nullbreite neben getimtem Material, implizite Szene, 300 Szenen, schmales Fenster, Fehler mit weiter nutzbarer lokaler Ablage, 12 schnelle Aktivierungen, gehaltene/veraltete Antworten, geänderte Revisionen, wiederholtes Öffnen/Schließen, vollständige Namen, Dauer, Beginn und Ende ohne Farberkennung, Cursor, tatsächliche Textbereichsauswahl, Scroll/Papier/Undo/Redo, B-Host-Lebenszyklus und Zielzeitüberschreitung. Nach Schließen aller Analysebedarfe sind Workeranzahl und zusätzliche Analyse-/Diagrammarbeit null. Bestehende Produktionsbereiche und Druckgeometrie bleiben geprüft.

Die initiale neue Leersitzungsprobe traf korrekt den vorhandenen Schutz ungesicherter Importziele; der Test sichert seine lokale Fixture jetzt vor dem Schließen. Frühere Alt-Testannahmen „sechs Bereiche/Ende bei Bereich 5“ wurden gezielt aktualisiert. Ein Entwicklungs-Neuladen durch paralleles Ändern der Quelldateien wurde durch abschließenden Lauf auf unverändertem Code ausgeschlossen. Keine Produktionsgrenze gelockert.

[Rohmessung 125 %](timeline-checks/zoom125/measurements.json) · [Grenzauswertung 125 %](timeline-checks/zoom125/budget.md) · [Rohmessung 150 %](timeline-checks/zoom150/measurements.json) · [Grenzauswertung 150 %](timeline-checks/zoom150/budget.md). Die Originaldateien enthalten `sourceCommit`, Protokoll und erfolgreiche Undo-/Schreibnachweise. Messung und Bewertung sind getrennt. Dies ist ein gezieltes lokales Raster, keine Behauptung identischer Werte auf jedem Gerät oder eines vollständigen Release-Laufs.

Reproduktion durch Entwickler, nicht als zusätzlicher Anwender-Testauftrag:

```sh
node --test shared/runtime-analysis/test/*.test.js
cd web
npm ci
npm run build
CHROMIUM_PATH=/usr/bin/chromium STROM_TIMELINE_SHOTS=../docs/timeline-shots npm test -- --project chromium --workers 1 tests/scene-timeline.spec.ts tests/runtime-host.spec.ts tests/workshop.spec.ts
node ../ci/preview/package.mjs
STROM_PACKAGED=1 CHROMIUM_PATH=/usr/bin/chromium npx playwright test -c playwright.packaged.config.ts
```

Schreibprüfung unverändert mit `tests/writing-performance063.spec.ts`: `STROM_PERF_ZOOM=125` bzw. `150`, `STROM_PERF_SIZES=12`, `STROM_PERF_MODES=pages,continuous`, `STROM_PERF_DRIVES=off`, `STROM_PERF_LOCATIONS=middle,end`, Ausgabeordner in `STROM_PERF`, Codehash in `STROM_PERF_SOURCE`; anschließend `node ci/performance/budget.mjs web <Ordner>/measurements.json`. Grenzen aus `ci/performance/budgets.json` wurden nicht geändert. Keine gesamte lange historische Diagnosematrix wiederholt.

## Echte App-Aufnahmen

[Szenen-Timeline · 1600 × 1000, CALVARIA, 150 %](timeline-shots/Timeline-Web.png) · [Schmales Fenster · 420 × 800](timeline-shots/Timeline-Schmal.png). Das sind tatsächliche Chromium-Aufnahmen der integrierten App, keine generierten Mock-ups. Beide wurden visuell geöffnet und kontrolliert. Beim schmalen Bild ist die Navigationsbewegung beendet; Grafik und Tabelle scrollen innerhalb ihrer Fläche.

## Grenzen und Integration danach

WebKit 27.2 wurde passend zur Projekt-Playwright-Version heruntergeladen; dessen Hostprüfung scheitert lokal an fehlenden Systembibliotheken (`libgtk-4`, `libgraphene`, `libharfbuzz-icu`, `libmanette`, `libhyphen`, `libGLESv2`). Der nicht privilegierte Gast bietet keine erlaubte Systeminstallation. Daher kein erfolgreicher lokaler WebKit- oder Windows-/WebView2-Nachweis behauptet. Der vorhandene automatische PR-Workflow filtert auf das Ziel main; dieser bewusst gegen die geprüfte Grundlage gerichtete Feature-PR löst deshalb keinen vollständigen main-/Windows-Prüflauf aus. Die oben genannten Nachweise wurden lokal selbst ausgeführt. WebKit und die gebündelte Windows-Prüfung bleiben bei der späteren gemeinsamen Feature-Integration gesondert nachzuweisen.

B übernimmt den abgegrenzten geprüften A-Stand, verbindet seine tatsächliche Komponente mit dem dokumentierten Host und prüft den kombinierten Feature-Stand. Die gebündelte finale Windows-Prüfung gehört gemäß Auftrag zu B. Die spätere B17-Zusammenführung muss zusätzlich native Textebenen/Asset-/CSP-Verhalten prüfen; dieser Branch ändert diese Dienste nicht. Keine zusätzlichen Tests, Kommandozeilenversuche oder Logsammlung vom Anwender erforderlich. Zentraler Katalog gezielt zu **I01** aktualisiert; I08 ist nur über den Exportvertrag vorbereitet, I19 nur durch den zusätzlichen erhaltenen Navigationseintrag berührt.
