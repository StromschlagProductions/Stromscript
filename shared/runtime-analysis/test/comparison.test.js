import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {compareMeasurements} from '../measurement-comparison.js';

const reference = (scope, sceneIndex, startSeconds, endSeconds) => ({
  schemaVersion: 1, productionId: 'synthetic-A', revision: 'synthetic-script-v1', cutId: 'synthetic-cut-v1',
  scope, ...(scope === 'scene' ? {sceneId: `scene-${sceneIndex}`, sceneIndex} : {}),
  actualSeconds: endSeconds - startSeconds, split: 'test',
  measurement: {status: 'synthetic', startSeconds, endSeconds, toleranceSeconds: 0,
    definition: 'Synthetic contiguous scene boundaries, including tails'},
});
const refs = () => [reference('scene', 0, 0, 10), reference('scene', 1, 10, 30), reference('production', null, 0, 30)];
const candidate = (references, id = 'unchanged-core', kind = 'existing-model') => ({
  id, kind, version: 'runtime-analysis/1', configurationId: 'default-config-unfitted',
  provenance: 'Synthetic test only, not a measured quality claim',
  predictions: references.map((r, i) => ({productionId: r.productionId, revision: r.revision,
    cutId: r.cutId, scope: r.scope, ...(r.scope === 'scene' ? {sceneId: r.sceneId} : {}),
    seconds: [12, 19, 31][i]})),
});

test('paired scene/total comparison separates scopes and computes reproducible cumulative errors', () => {
  const references = refs(), c = candidate(references), before = JSON.stringify({references, c});
  const report = compareMeasurements(references, [c, {...c, id: 'word-only', kind: 'word-baseline', version: 'words/1'}]);
  assert.equal(report.dataKind, 'synthetic');
  assert.equal(report.probabilisticValidation, false);
  const result = report.reports[0];
  assert.equal(result.groups[0].scope, 'scene');
  assert.equal(result.groups[0].maeSeconds, 1.5);
  assert.equal(result.groups[0].biasSeconds, .5);
  assert.equal(result.groups[0].productionBalancedMaeSeconds, 1.5);
  assert.equal(result.groups[1].maeSeconds, 1);
  assert.deepEqual(result.cumulative.map(r => r.errorSeconds), [2, 1]);
  assert.equal(result.rows[0].relativeError, .2);
  assert.equal(JSON.stringify({references, c}), before);
});

test('reject mismatched cuts, revisions, incomplete pairs, duplicate identities and split leakage', () => {
  const variants = [
    (r, c) => { c.predictions[0].cutId = 'another-cut'; },
    (r, c) => { c.predictions[0].revision = 'another-script'; },
    (r, c) => { c.predictions.pop(); },
    (r, c) => { c.predictions.push(c.predictions[0]); },
    r => { r.push(r[0]); },
    r => { r[1].split = 'train'; },
    r => { r[0].actualSeconds = 11; },
    r => { r[0].measurement.status = 'approximate'; },
    r => { r[0].measurement.status = 'measured'; },
    r => { r[1].sceneIndex = 0; },
  ];
  for (const change of variants) {
    const r = refs(), c = candidate(r); change(r, c);
    assert.throws(() => compareMeasurements(r, [c]));
  }
});

test('cumulative comparison stays unavailable for partial scenes or overlapping boundaries', () => {
  for (const r of [[reference('scene', 1, 10, 30)],
    [reference('scene', 0, 0, 10), reference('scene', 1, 9, 20)]]) {
    const report = compareMeasurements(r, [candidate(r)]).reports[0];
    assert.equal(report.cumulative.at(-1).available, false);
    assert.equal(report.cumulative.at(-1).errorSeconds, null);
    assert.ok(report.cumulative.at(-1).reason);
  }
});

test('executable synthetic comparison example emits metrics; invalid inputs stay private', () => {
  const root = fileURLToPath(new URL('../', import.meta.url));
  const ok = spawnSync(process.execPath, ['examples/compare-measurements.mjs',
    'fixtures/measurement-example.json', 'fixtures/candidate-example.json'], {cwd: root, encoding: 'utf8'});
  assert.equal(ok.status, 0);
  const report = JSON.parse(ok.stdout);
  assert.equal(report.dataKind, 'synthetic');
  assert.equal(report.reports.length, 2);
  const bad = spawnSync(process.execPath, ['examples/compare-measurements.mjs', 'SYNTHETIC-PRIVATE-PATH',
    'SYNTHETIC-PRIVATE-PATH'], {cwd: root, encoding: 'utf8'});
  assert.equal(bad.status, 1);
  assert.equal(bad.stdout, '');
  assert.ok(!bad.stderr.includes('PRIVATE-PATH'));
});
