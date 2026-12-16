/** Evaluation only, versioned separately from the unchanged prediction model.
 * No fitting, mandatory runtime markers, distributions or confidence claims.
 */
export const COMPARISON_VERSION = 'runtime-measurement-comparison/1';
const fail = () => { throw new TypeError('Invalid or unmatched measured comparison data'); };
const nonempty = s => typeof s === 'string' && s.length > 0;
const positive = n => Number.isFinite(n) && n > 0;
const nonnegative = n => Number.isFinite(n) && n >= 0;
const key = r => JSON.stringify([r.productionId, r.revision, r.cutId, r.scope, r.sceneId ?? null]);
const productionKey = r => JSON.stringify([r.productionId, r.revision, r.cutId]);
const mean = values => values.reduce((a, b) => a + b, 0) / values.length;

export function compareMeasurements(references, candidates) {
  if (!Array.isArray(references) || !references.length || !Array.isArray(candidates) || !candidates.length) fail();
  const seen = new Set(), splits = new Map(), statuses = new Set();
  for (const r of references) {
    const m = r?.measurement;
    if (!r || r.schemaVersion !== 1 || !nonempty(r.productionId) || !nonempty(r.revision) ||
        !nonempty(r.cutId) || !['scene', 'production'].includes(r.scope) || !positive(r.actualSeconds) ||
        !['train', 'validation', 'test'].includes(r.split) ||
        (r.scope === 'scene' ? (!nonempty(r.sceneId) || !Number.isSafeInteger(r.sceneIndex) || r.sceneIndex < 0) :
          (r.sceneId !== undefined || r.sceneIndex !== undefined)) ||
        !m || !['measured', 'synthetic'].includes(m.status) || !nonempty(m.definition) ||
        !nonnegative(m.startSeconds) || !nonnegative(m.endSeconds) || m.endSeconds <= m.startSeconds ||
        !nonnegative(m.toleranceSeconds) ||
        Math.abs(m.endSeconds - m.startSeconds - r.actualSeconds) > m.toleranceSeconds + 1e-9 ||
        seen.has(key(r))) fail();
    if (splits.has(r.productionId) && splits.get(r.productionId) !== r.split) fail();
    splits.set(r.productionId, r.split); seen.add(key(r)); statuses.add(m.status);
  }
  // Never mix synthetic demonstrations with real measured quality results.
  if (statuses.size !== 1) fail();
  const ordered = new Map();
  for (const r of references.filter(r => r.scope === 'scene')) {
    const k = productionKey(r);
    if (!ordered.has(k)) ordered.set(k, []);
    ordered.get(k).push(r);
  }
  for (const scenes of ordered.values()) {
    scenes.sort((a, b) => a.sceneIndex - b.sceneIndex);
    if (new Set(scenes.map(s => s.sceneIndex)).size !== scenes.length) fail();
  }
  const ids = new Set();
  const reports = candidates.map(candidate => {
    if (!candidate || !nonempty(candidate.id) || ids.has(candidate.id) || !nonempty(candidate.version) ||
        !nonempty(candidate.configurationId) ||
        !['word-baseline', 'existing-model', 'candidate', 'reported-reference'].includes(candidate.kind) ||
        !nonempty(candidate.provenance) || !Array.isArray(candidate.predictions)) fail();
    ids.add(candidate.id);
    const predictions = new Map();
    for (const p of candidate.predictions) {
      if (!p || !seen.has(key(p)) || predictions.has(key(p)) || !nonnegative(p.seconds)) fail();
      predictions.set(key(p), p);
    }
    if (predictions.size !== seen.size) fail();
    const rows = references.map(r => {
      const predictedSeconds = predictions.get(key(r)).seconds, errorSeconds = predictedSeconds - r.actualSeconds;
      return {productionId: r.productionId, revision: r.revision, cutId: r.cutId,
        scope: r.scope, sceneId: r.sceneId, split: r.split, actualSeconds: r.actualSeconds,
        predictedSeconds, errorSeconds, absoluteErrorSeconds: Math.abs(errorSeconds),
        relativeError: errorSeconds / r.actualSeconds};
    });
    const groups = [];
    for (const split of ['train', 'validation', 'test']) for (const scope of ['scene', 'production']) {
      const sample = rows.filter(r => r.split === split && r.scope === scope);
      if (!sample.length) continue;
      const productions = [...new Set(sample.map(r => r.productionId))];
      groups.push({split, scope, count: sample.length,
        maeSeconds: mean(sample.map(r => r.absoluteErrorSeconds)),
        biasSeconds: mean(sample.map(r => r.errorSeconds)),
        mape: mean(sample.map(r => Math.abs(r.relativeError))),
        productionBalancedMaeSeconds: mean(productions.map(id =>
          mean(sample.filter(r => r.productionId === id).map(r => r.absoluteErrorSeconds))))});
    }
    const cumulative = [];
    for (const scenes of ordered.values()) {
      let predictedEndSeconds = 0, contiguous = true;
      for (let i = 0; i < scenes.length; i++) {
        const r = scenes[i], m = r.measurement;
        const previousEnd = i ? scenes[i - 1].measurement.endSeconds : 0;
        const tolerance = Math.max(m.toleranceSeconds, i ? scenes[i - 1].measurement.toleranceSeconds : 0);
        contiguous &&= r.sceneIndex === i && Math.abs(m.startSeconds - previousEnd) <= tolerance + 1e-9;
        predictedEndSeconds += predictions.get(key(r)).seconds;
        cumulative.push({productionId: r.productionId, revision: r.revision, cutId: r.cutId,
          sceneId: r.sceneId, sceneIndex: r.sceneIndex, available: contiguous,
          actualEndSeconds: m.endSeconds, predictedEndSeconds: contiguous ? predictedEndSeconds : null,
          errorSeconds: contiguous ? predictedEndSeconds - m.endSeconds : null,
          ...(!contiguous ? {reason: 'missing-or-noncontiguous-scene-prefix'} : {})});
      }
    }
    return {id: candidate.id, kind: candidate.kind, version: candidate.version,
      configurationId: candidate.configurationId, provenance: candidate.provenance, rows, groups, cumulative};
  });
  return {comparisonVersion: COMPARISON_VERSION, dataKind: [...statuses][0], reports,
    probabilisticValidation: false};
}
