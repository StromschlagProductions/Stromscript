# Integration in den gemeinsamen Web-/Tauri-Editor · I01

> Der folgende Abschnitt ist die historische Adapterlieferung 0.2. Die neue tatsächlich integrierte optionale Modellvergleichsanbindung ist getrennt dokumentiert: [probabilistic/INTEGRATION.md](probabilistic/INTEGRATION.md). Normaler Worker, einfache Story-Room-Anzeige und v1 bleiben unverändert aktiv.

Stand: Adapterpaket 0.2.0, Rechenkern weiterhin **unverändert** `runtime-analysis/1` vom Branch `feature/runtime-analysis`, Commit `8f2aae6d632562ac26bf1388f80038065dfee563`. Basis des getrennten Worktrees: main `41d3b403fe36dbdfccac143a46e69563cb0e2a28`; aktueller I01-/Markus-Abgleich auf main `712cd9df6d6d36939f69c2a112f904cb3baa1ffa`. Dokumentmodell, Dateiformat und AGENTS.md unterscheiden sich zwischen diesen main-Ständen nicht.

Die ursprüngliche Adapterlieferung 0.2.0 veränderte keine Anwendung. Ihre nachfolgenden v1-Verträge bleiben erhalten; den inzwischen implementierten optionalen Editorvergleich beschreibt der oben verlinkte Kandidatenanschluss. Drive, Tauri-Hülle, Qt und zentrale Kataloge bleiben auch dort unberührt. Die frühere Qt-/Node-Prozessidee wird für den gemeinsamen Editor **nicht** weiterverfolgt. Browser und Tauri sollen dieselben ES-Module und denselben Web Worker laden. Anwender benötigen keine Node-Installation; Node/npm, TypeScript und Playwright sind ausschließlich Entwicklerwerkzeuge.

## Konkreter Anschluss

```js
import {RuntimeWorkerClient} from './shared/runtime-analysis/worker-client.js';

// Ein Client pro aktiver Analyseansicht; Web-/Tauri-Standards verwenden einen Modul-Worker.
const runtime = new RuntimeWorkerClient({debounceMs: 180, timeoutMs: 30000});

async function updateRuntime(validatedSnapshot, documentId, contentRevision, cursor) {
  // Hier einen ausstehenden Zustand anzeigen; die vorige Anzeige ist jetzt veraltet.
  const outcome = await runtime.analyze({
    documentId,
    contentRevision,
    document: validatedSnapshot,
    cursor: {blockId: cursor.blockId, offset: cursor.offset},
    // options: {config: {...}, annotations: {version: 1, ...}}
  });
  if (outcome.status !== 'ready') return; // ersetzt/geschlossen, keine Anzeige übernehmen
  return outcome.result.summary;
}

// Beim Schließen der Ansicht: runtime.dispose();
```

Das Beispiel liefert nur die Projektion zurück; die Hauptentwicklung bindet sie an ihren aktuellen Ansichtszustand. In einem asynchronen Render-/State-System vor dem tatsächlichen Eintragen zusätzlich die zurückgegebenen `documentId`/`contentRevision` mit dem aktiven Zustand vergleichen. Das ausführbare Beispiel zeigt diese Prüfung. Ablehnungen der Promise abfangen und einen neutralen Fehler-/Nichtverfügbarzustand verwenden; private Texte oder vollständige Antworten nicht loggen.

### Identität und Snapshotvertrag

- Die Anwendung validiert das native Dokument mit ihrem vorhandenen Leser. Der Kern prüft nur verbrauchte Felder; er ersetzt den vollständigen Dokumentvalidator nicht.
- `documentId` ist die stabile aktive Dokument-/Projektidentität, nach Möglichkeit das vorhandene native `documentId`, vor dessen Vergabe eine stabile lokale ID. Nicht Dateiname, Seitenzahl oder Rollenname verwenden.
- `contentRevision` ist eine nichtleere Zeichenfolge oder nichtnegative sichere Ganzzahl. Bei **jeder** Inhaltsänderung einschließlich Undo/Redo eine neue Version verwenden. Keine Drive-Revision oder Speicherzählung, die lokale Änderungen übersieht. Dokumentidentität plus Revision muss einen unveränderlichen Inhalt eindeutig bezeichnen.
- Snapshot, Optionen und Cursor bis zum Versand/Ersetzen unveränderlich behandeln. Beim Tippen nur die Referenz auf den bereits vorhandenen unveränderlichen Editorzustand übergeben. Vollkopien oder `JSON.stringify` des gesamten Projekts pro Tastendruck vermeiden.
- Cursor-/Parameteränderungen ebenfalls über `analyze` melden; ihre neue interne `requestId` unterscheidet sie bei derselben Inhaltsrevision. Annotationen nur mit passender Inhaltsrevision verwenden.
- Jeder Aufruf invalidiert die letzte Anfrage **sofort**, bevor die Entprellung abläuft. Maximal eine Rechnung läuft, nur die neueste wartende Anfrage bleibt erhalten. Ersetzte Promises liefern `{status:'superseded'}`. Eine laufende synchrone Workerrechnung wird regulär beendet; ihr Ergebnis wird verworfen. Ein Timeout beendet den Worker, die nächste Anfrage kann einen neuen erzeugen.
- Erst nach der Ruhezeit werden `format`, `version`, Absatz-ID, Typ, Rollenreferenz und unveränderte Textläufe kopiert und gepostet. `project`, Besetzungen, Titelbilder, `sourceImport` und unbekannte Metadaten verlassen den Hauptthread nicht. Der Kern ändert den Snapshot nie. Keine HTTP-Dienste, Telemetrie oder externen Analyseanfragen.
- Projektion und Structured Clone kosten weiterhin O(Text-/Absatzmenge) auf dem Hauptthread; die eigentliche Normalisierung, Berechnung und Cursoranalyse laufen im Worker. Auch die Ergebnisübernahme hat Kopierkosten. Die Tests belegen keine allgemeine Editor-Latenzgrenze. Nach echter Integration mit dem vorhandenen Schreibperformance-Raster messen.

### Worker-Vertrag

Anfrage:

```js
{type: 'runtime/analyze', requestId: 1, documentId: 'stabile-id', contentRevision: 42,
 document: scriptSnapshot, options: {}, cursor: {blockId: 'absatz-id', offset: 12}}
```

Antwort:

```js
{type: 'runtime/result', requestId: 1, documentId: 'stabile-id', contentRevision: 42,
 result: {timeline, summary}}
// Fehler: type:'runtime/error', dieselben drei Identitätsfelder, code:'ANALYSIS_FAILED'
```

`timeline` ist exakt das bisherige `analyze`-Ergebnis. `summary` enthält:

- `totalDuration: {low, estimate, high}` in Sekunden.
- `scenes: [{sceneId, duration, start, end}]`, ohne erneutes Summieren von Ereignissen/Takes.
- `currentScene` mit derselben Szenenprojektion oder `null`, wenn kein Cursor übergeben wurde.
- `cursor` mit globaler Zeitposition `position` oder `available:false` bei Nichtdialogen; ohne Cursor `null`.
- `calibrated:false`. Spannen sind deterministische Modellgrenzen, **keine validierten Wahrscheinlichkeitsintervalle**.

`high:null` heißt „Obergrenze unbekannt“. `null` für eine fehlende Projektion heißt „nicht verfügbar“. Beides niemals durch `?? 0` oder numerische Nullkonvertierung als null Sekunden anzeigen. Rundung ist reine Anzeige und fließt nicht zurück in die Berechnung.

Der Client akzeptiert nur zur aktiven Anfrage passende Anfrage-ID, Dokument-ID und Inhaltsrevision. Doppelte, fremde und überholte Antworten bleiben ohne Ergebnisübernahme. Keine synchrone Ersatzberechnung im UI, wenn Worker oder Paketierung fehlschlagen.

## Cursorvertrag `word-model-prefix/1`

```js
import {analyzeForEditor, locateCursor} from './shared/runtime-analysis/editor.js';
const result = analyzeForEditor(snapshot, {cursor: {blockId, offset}, config: {wordsPerMinute: 150}});
// Reine Hilfsfunktion, NUR mit genau demselben Snapshot und dessen Timeline:
const location = locateCursor(snapshot, result.timeline, {blockId, offset});
```

Direkte Berechnung nur in Tests/Worker/Offline-Auswertung verwenden, nicht synchron im Texteingabehandler. `locateCursor` kann ohne passende Revision nicht selbst erkennen, dass ein übergebener Text zu einer älteren Timeline gehört; der Workerclient übernimmt diese Zuordnung.

`offset` zählt **UTF-16-Codeeinheiten** ab null in `block.runs.map(r => r[0]).join('')`. Er liegt zwischen null und `text.length`. Kein NFC-Normalisieren, keine Anzeige-Großschreibung, keine abgeleiteten Klammern, Seiten-/Take-Markierungen oder HTML-Offsets einrechnen. Weiche Umbrüche U+2028 zählen eine Codeeinheit. Emoji außerhalb der BMP zählen zwei; Positionen innerhalb eines Surrogatpaars werden abgewiesen. Positionen zwischen Basiszeichen und kombinierendem Zeichen sind erlaubt. DOM-Auswahlen müssen über alle Textläufe summiert werden, nicht nur den `anchorOffset` eines einzelnen Textknotens übernehmen.

Eigene, ausdrücklich nur approximative Cursorannahmen:

- Die vorhandene Wortzeit wird innerhalb eines Wortes linear nach dessen Unicode-Codepoints verteilt. Kombinierende Zeichen zählen dabei mit; keine Phonem-, Graphem- oder Audioausrichtung.
- Leerraum und Emoji ohne Wort-/Satzgewicht erzeugen keine zusätzliche Sprechzeit. Satzpause nach dem letzten Zeichen einer `.?!…`-Gruppe, Komma-/Semikolon-/Doppelpunktpause nach dem jeweiligen Zeichen.
- Inline-Tempoanweisungen sind zeitlos. Eine Pause oder unbekannte Anweisung wird innerhalb ihrer eckigen Klammern noch nicht als verbraucht behandelt; nach `]` gilt ihr Ereignisende. Runde Klammern bleiben wie im bisherigen Kern gesprochener Text.
- Bei einer expliziten Absatzdauer wird die vorhandene Ereignisspanne proportional zum Präfixgewicht verteilt. Eine zeitannotierte leere Zeichenfolge hat ihren Cursor am Ereignisstart, weil kein Text verbraucht wurde.
- Leere Dialoge/Tempoanweisungen ohne Ereignis verwenden den vorherigen **Sequenzcursor**, nicht den Nachlauf paralleler Geräusche. Präambeln und Szenen-/Rollenabstände folgen der vorhandenen Timeline.
- Bei einem Dialogende stimmt die Position mit dem letzten eigenen Ereignisende überein. Das kann vor dem Szenen-/Gesamtende liegen: parallele Nachläufe zählen weiter. Andere Absatztypen liefern eine Szenenreferenz, aber keine behauptete Dialog-Cursorzeit.

Quellpositionen werden ausschließlich im Adapter abgeleitet. `index.js`, Modellversion und seine Rückgaben bleiben bytegleich bzw. strukturgleich zur Baseline. Die kleine wiederholte Inline-Grammatik ist über Tests an Modell v1 gebunden; bei einem späteren Grammatikwechsel muss auch der Cursoradapter separat geprüft werden.

## Ausführbares Beispiel und Prüfaufrufe

Vom Repository-Stammverzeichnis, nur zur Entwicklung:

```sh
python3 -m http.server 3000 --bind 127.0.0.1 --directory shared/runtime-analysis
```

Dann `http://127.0.0.1:3000/examples/worker-example.html` öffnen. Das ist eine kleine synthetische Integrationsprobe mit JSON-Ausgabe, keine neue Benutzeranwendung. Keine privaten Dateien mit diesem Server bereitstellen.

```sh
npm ci --prefix shared/runtime-analysis
npm test --prefix shared/runtime-analysis
npm run test:types --prefix shared/runtime-analysis
npm run test:browser --prefix shared/runtime-analysis
```

Der Chromium-Aufruf verwendet standardmäßig `/usr/bin/chromium`; mit `CHROMIUM_PATH` einen lokal installierten Browserpfad setzen. Für WebKit separat dessen Playwright-Browser und Linux-Bibliotheken bereitstellen, dann `RUNTIME_BROWSER=webkit npm run test:browser --prefix shared/runtime-analysis`. Browserdownloads sind reine Testwerkzeuge, keine Produktabhängigkeiten.

## Spätere Editor-/Tauri-Abnahme

Die Hauptentwicklung importiert den Adapter und ergänzt ihre eigenen Event-/Snapshotanschlüsse. Bei Bedarf einen bundlerspezifischen Worker übergeben:

```js
const runtime = new RuntimeWorkerClient({
  workerFactory: () => new Worker(new URL('./shared/runtime-analysis/worker.js', import.meta.url), {type: 'module'})
});
```

Den relativen Pfad an die tatsächliche aufrufende Moduldatei anpassen. Vite muss den Worker samt relativen ES-Imports paketieren; nicht nur dessen Dateinamen als ungeprüfte Zeichenfolge übernehmen. Im tatsächlichen Tauri-Paket Offline-Start, lokale Asset-URL und Content-Security-Policy/`worker-src` prüfen. Diese Lieferung verändert keine CSP, Tauri-Capability oder Paketierung. Chromium-Tests sind kein Nachweis eines gepackten Windows-WebView2-/Linux-WebKit-/macOS-WKWebView-Builds.

Nach Anschluss: echte Editorereignisse, Undo/Redo, Teilen/Löschen, Szenenumordnung, Dokumentwechsel, Run-/DOM-Cursorabbildung, laufende Sicherungen/Uploads und Schreiblatenz mit gemeinsamen synthetischen Fixtures prüfen; dazu die zutreffenden Web-/Tauri-Prüfungen aus `docs/TESTING.md`. Qt wird nicht erweitert. Keine öffentliche Anwendung, Veröffentlichung oder Zusammenführung durch diesen Branch. Berührter Katalogpunkt **I01**; der zentrale Katalog wird wegen paralleler Arbeit nicht editiert.
