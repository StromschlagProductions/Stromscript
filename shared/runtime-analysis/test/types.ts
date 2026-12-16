import {analyze, type AnalysisDocument} from '../index.js';
import {analyzeForEditor, locateCursor} from '../editor.js';
import {RuntimeWorkerClient} from '../worker-client.js';
import {compareMeasurements, type MeasuredReference, type ComparisonCandidate} from '../measurement-comparison.js';

const document: AnalysisDocument = {format: 'stromscript', version: 2,
  blocks: [{id: 'synthetic', kind: 3, runs: [['Hallo', false, true, true]]}]};
const cursor = {blockId: 'synthetic', offset: 2};
const summary = analyzeForEditor(document, {cursor}).summary;
const location = locateCursor(document, analyze(document), cursor);
if (location.available) { const high: number | null = location.position.high; void high; }
const client = new RuntimeWorkerClient({workerFactory: () => new Worker(new URL('../worker.js', import.meta.url), {type: 'module'})});
const outcome = await client.analyze({document, documentId: 'synthetic', contentRevision: 'immutable-v1', cursor});
if (outcome.status === 'ready') { const calibrated: false = outcome.result.summary.calibrated; void calibrated; }
client.dispose();
declare const references: MeasuredReference[], candidates: ComparisonCandidate[];
compareMeasurements(references, candidates);
void summary;
// @ts-expect-error Revision is required, never guessed from the document.
client.analyze({document, documentId: 'synthetic'});
