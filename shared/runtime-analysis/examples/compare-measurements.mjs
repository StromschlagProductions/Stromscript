// Developer/private research tool only; no Node dependency in the editor application.
import {readFile} from 'node:fs/promises';
import {compareMeasurements} from '../measurement-comparison.js';

try {
  if (process.argv.length !== 4) throw Error();
  const [references, candidates] = await Promise.all(process.argv.slice(2).map(async path =>
    JSON.parse(await readFile(path, 'utf8'))));
  process.stdout.write(JSON.stringify(compareMeasurements(references, candidates), null, 2) + '\n');
} catch {
  process.stderr.write('Vergleich fehlgeschlagen: Referenzen und Kandidaten prüfen.\n');
  process.exitCode = 1;
}
