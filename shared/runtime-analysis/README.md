# Eigenständige Hörspiel-Spielzeitberechnung

Experimentelles, vollständig lokales Modell `runtime-analysis/1`. Kein empirisch kalibriertes Produktionsmodell. Keine Anwendungseinbindung, keine Oberfläche, keine Netzwerkzugriffe und keine externen Laufzeitpakete.

```sh
npm test --prefix shared/runtime-analysis
```

Node.js 22 oder 24 unter Windows/Linux; im Browser als natives ES-Modul. Die Rechenfunktionen importieren weder Node-APIs noch Anwendungsdateien. Nur `cli.js` verwendet Node für Ein-/Ausgabe.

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
- [Spätere Integration für Web und Windows](INTEGRATION.md).
- [Entwicklungsbericht](../../docs/RUNTIME_ANALYSIS.md).

`fixtures/synthetic.json` enthält ausschließlich erfundene Texte. Beispiel über die lokale CLI, vom Repository-Wurzelverzeichnis:

```sh
node --input-type=module -e "import fs from 'node:fs'; const document=JSON.parse(fs.readFileSync('shared/runtime-analysis/fixtures/synthetic.json','utf8')); process.stdout.write(JSON.stringify({document}));" | node shared/runtime-analysis/cli.js
```

Die Beispielschätzung ergibt **49,5 Sekunden**, neun gesprochene Wörter und zwei Takes. Die unbekannte Handlung in Szene 2 lässt die obere Gesamtdauer offen. Das ist ein synthetischer Rechenvektor und kein Genauigkeitsnachweis.
