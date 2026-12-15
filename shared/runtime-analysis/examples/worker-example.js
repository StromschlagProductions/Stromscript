import {RuntimeWorkerClient} from '../worker-client.js';
import {shortDocument, syntheticId} from '../fixtures/editor-synthetic.js';

const client = new RuntimeWorkerClient();
const snapshot = shortDocument(); // In the editor: its validated, immutable native snapshot.
const documentId = snapshot.documentId;
let contentRevision = 1;

// Every editor content change: increment revision, clear stale displayed summary,
// call analyze again. Also call on cursor/options changes (requestId disambiguates).
async function update() {
  const revision = contentRevision;
  const outcome = await client.analyze({documentId, contentRevision: revision, document: snapshot,
    cursor: {blockId: syntheticId(4), offset: 5}});
  if (outcome.status !== 'ready' || outcome.documentId !== documentId ||
      outcome.contentRevision !== contentRevision) return;
  const {summary} = outcome.result;
  // Keep the underlying spans! An unknown upper limit is not 0 seconds.
  const seconds = span => span === null ? 'nicht verfügbar' : ({
    low: span.low, estimate: span.estimate, high: span.high === null ? 'unbekannt' : span.high,
  });
  document.querySelector('#result').textContent = JSON.stringify({
    documentId: outcome.documentId, contentRevision: outcome.contentRevision,
    totalDuration: seconds(summary.totalDuration),
    currentSceneDuration: seconds(summary.currentScene?.duration ?? null),
    cursorPosition: seconds(summary.cursor?.available ? summary.cursor.position : null),
    calibrated: summary.calibrated,
  }, null, 2);
  document.body.dataset.result = 'passed';
}
update().catch(() => {
  document.body.dataset.result = 'failed';
  document.querySelector('#result').textContent = 'Worker konnte nicht ausgeführt werden.';
});
window.addEventListener('pagehide', () => client.dispose(), {once: true});
