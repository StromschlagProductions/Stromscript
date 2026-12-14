import {MODEL_VERSION} from './index.js';

/** Local reference interchange, deliberately separate from script/project data.
 * Reports evaluate predictions; they do not fit parameters or promise confidence coverage.
 */
export function evaluateReferences(references, predictions) {
  if (!Array.isArray(references) || !references.length || !Array.isArray(predictions))
    throw new TypeError('Expected nonempty references and predictions');
  const key = r => JSON.stringify([r.productionId, r.revision, r.scope, r.sceneId ?? null]);
  const seen = new Set(), predicted = new Map();
  for (const p of predictions) {
    if (!p || p.modelVersion !== MODEL_VERSION || !Number.isFinite(p.seconds) || p.seconds < 0 || predicted.has(key(p)))
      throw new TypeError('Invalid or duplicate prediction');
    predicted.set(key(p), p);
  }
  const rows = references.map(r => {
    if (!r || r.schemaVersion !== 1 || typeof r.productionId !== 'string' || !r.productionId ||
        typeof r.revision !== 'string' || !r.revision || !['production', 'scene'].includes(r.scope) ||
        (r.scope === 'scene' && (typeof r.sceneId !== 'string' || !r.sceneId)) ||
        (r.scope === 'production' && r.sceneId !== undefined) ||
        !Number.isFinite(r.actualSeconds) || r.actualSeconds <= 0 ||
        !['train', 'validation', 'test'].includes(r.split) || seen.has(key(r)))
      throw new TypeError('Invalid or duplicate reference');
    seen.add(key(r));
    const p = predicted.get(key(r));
    if (!p) throw new TypeError('Missing matching prediction');
    const errorSeconds = p.seconds - r.actualSeconds;
    return {productionId: r.productionId, revision: r.revision, scope: r.scope, sceneId: r.sceneId,
      split: r.split, actualSeconds: r.actualSeconds, predictedSeconds: p.seconds,
      errorSeconds, absoluteErrorSeconds: Math.abs(errorSeconds), relativeError: errorSeconds / r.actualSeconds};
  });
  const splits = new Map();
  for (const row of rows) {
    if (splits.has(row.productionId) && splits.get(row.productionId) !== row.split)
      throw new TypeError('Production leakage across data splits');
    splits.set(row.productionId, row.split);
  }
  if (predicted.size !== seen.size) throw new TypeError('Unmatched predictions');
  // Keep full-production and scene metrics separate to avoid counting the same audio twice.
  const groups = [];
  for (const split of ['train', 'validation', 'test']) for (const scope of ['production', 'scene']) {
    const sample = rows.filter(r => r.split === split && r.scope === scope);
    if (!sample.length) continue;
    groups.push({split, scope, count: sample.length,
      maeSeconds: sample.reduce((n, r) => n + r.absoluteErrorSeconds, 0) / sample.length,
      biasSeconds: sample.reduce((n, r) => n + r.errorSeconds, 0) / sample.length,
      mape: sample.reduce((n, r) => n + Math.abs(r.relativeError), 0) / sample.length});
  }
  return {modelVersion: MODEL_VERSION, rows, groups};
}
