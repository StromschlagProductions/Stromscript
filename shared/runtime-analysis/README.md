# Eigenständige Hörspiel-Spielzeitberechnung

Optionaler neuer Kandidat und tatsächlicher Editorvergleich: [probabilistic/README.md](probabilistic/README.md), [Ergebnisbericht mit Prüfnachweisen](../../docs/RUNTIME_PROBABILISTIC_RESULT.md). Der normale Kern bleibt v1; Paket 0.3.0 aktiviert keinen neuen Standard.

Experimentelles, vollständig lokales Modell `runtime-analysis/1` mit isoliertem Web-/Tauri-Workeradapter, ursprünglich geliefert als Paket 0.2.0. Der bestehende Rechenkern bleibt bytegleich zur ursprünglichen Vergleichsbasis. Kein empirisch kalibriertes Produktionsmodell; `low/estimate/high` sind keine validierten Wahrscheinlichkeitsintervalle. Der Kern hat keine App-/Netzwerkabhängigkeit und keine externen Laufzeitpakete. Der optionale Kandidatenvergleich ist inzwischen tatsächlich im gemeinsamen Editor angeschlossen; die folgenden v1-Aufrufe bleiben unverändert gültig.

```sh
npm test --prefix shared/runtime-analysis
```

Browser und Tauri laden native ES-Module und einen lokalen Modul-Worker; Anwender benötigen kein Node. Node.js 22/24 wird nur für Entwicklertests, CLI und private Messauswertung benötigt. Rechenkern, Cursor- und Workeradapter importieren keine Node-APIs oder Anwendungsdateien.

```js
import {analyze} from './shared/runtime-analysis/index.js';
const result = analyze(document, {
  config: {wordsPerMinute: 145},
  annotations: {version: 1, roleWordsPerMinute: {'rollen-uuid': 130}}
});
// result.words, result.speechDuration, result.total,
// result.takes, result.scenes, result.events, result.diagnostics
```

Ohne passende Rollen-UUID die Eigenschaft `roleWordsPerMinute` weglassen. Veraltete Annotationen werden absichtlich abgewiesen.

- [Schnittstelle und Timeline](API.md), einschließlich CLI und TypeScript-Deklarationen.
- [Rechenmodell, Parameter und Grenzen](MODEL.md).
- [Kalibrierung und Referenzdaten](CALIBRATION.md).
- [Konkrete Web-/Tauri-Integration, Worker- und Cursorvertrag](INTEGRATION.md).
- [Markus / ACTORIST: Quellenlage, fachliche Lücken und gemessene Vergleiche](ACTORIST_COMPARISON.md).
- [Entwicklungsbericht, Prüfungen und Grenzen](ADAPTER_REPORT.md).

## Workerbeispiel starten

Vom Repository-Stammverzeichnis:

```sh
python3 -m http.server 3000 --bind 127.0.0.1 --directory shared/runtime-analysis
```

`http://127.0.0.1:3000/examples/worker-example.html` öffnen. Das kleine Entwicklerbeispiel zeigt Gesamt-, Szenen- und Dialogcursorzeit mit offenen Grenzen; keine separate Benutzeranwendung. Genaue Anschlussaufrufe und Testbefehle stehen in [INTEGRATION.md](INTEGRATION.md).

```js
import {RuntimeWorkerClient} from './shared/runtime-analysis/worker-client.js';
const client = new RuntimeWorkerClient();
const outcome = await client.analyze({documentId, contentRevision, document,
  cursor: {blockId, offset}}); // Offset in UTF-16-Codeeinheiten der originalen Textläufe
if (outcome.status === 'ready') {
  const {totalDuration, currentScene, cursor} = outcome.result.summary;
}
// Beim Schließen: client.dispose();
```

Keine Pflicht-Zeitmarker. Die Mess-/Kalibrierungsdaten werden nur für private Qualitätsprüfungen benötigt. Ein Gleichstand mit Markus’ Variante ist nicht nachgewiesen. Adapterentwicklung und Prognoseforschung bleiben getrennt versioniert.

`fixtures/synthetic.json` enthält ausschließlich erfundene Texte. Beispiel über die lokale CLI, vom Repository-Wurzelverzeichnis:

```sh
node --input-type=module -e "import fs from 'node:fs'; const document=JSON.parse(fs.readFileSync('shared/runtime-analysis/fixtures/synthetic.json','utf8')); process.stdout.write(JSON.stringify({document}));" | node shared/runtime-analysis/cli.js
```

Die Beispielschätzung ergibt **49,5 Sekunden**, neun gesprochene Wörter und zwei Takes. Die unbekannte Handlung in Szene 2 lässt die obere Gesamtdauer offen. Das ist ein synthetischer Rechenvektor und kein Genauigkeitsnachweis.
