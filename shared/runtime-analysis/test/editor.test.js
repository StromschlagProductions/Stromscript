import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {analyze} from '../index.js';
import {analyzeForEditor, locateCursor} from '../editor.js';
import {analysisSnapshot} from '../worker-client.js';
import {shortDocument, longDocument, syntheticId as id, syntheticBlock as b} from '../fixtures/editor-synthetic.js';

const config = {wordsPerMinute: 120, speechUncertainty: 0, roleGap: 0, sceneGap: 0};
const document = text => ({format: 'stromscript', version: 2, blocks: [
  b(1, 0), b(2, 2, 'Ada', {role: id(90)}), b(3, 3, text),
]});
const near = (a, v) => assert.ok(Math.abs(a - v) < 1e-8, `${a} != ${v}`);
const at = (d, a, offset, blockId = id(3)) => locateCursor(d, a, {blockId, offset});
function freeze(value) {
  if (value && typeof value === 'object') { Object.values(value).forEach(freeze); Object.freeze(value); }
  return value;
}

test('cursor interpolates existing word weights, punctuation and exact endpoints', () => {
  const d = document('Hallo Welt!'), a = analyze(d, {config});
  for (const [offset, expected] of [[0, 0], [2, .2], [5, .5], [6, .5], [8, .75], [10, 1], [11, 1.35]])
    near(at(d, a, offset).position.estimate, expected);
  assert.deepEqual(at(d, a, 11).position, a.events[0].end);
  assert.equal(at(d, a, 2).method, 'word-model-prefix/1');
});

test('UTF-16 spans concatenate runs without NFC changes; reject half-surrogate offsets', () => {
  const d = document('');
  d.blocks[2].runs = [['Öl e', true, false], ['\u0301 😀 ', false, true, true], ['Ende.', false, false]];
  const text = d.blocks[2].runs.map(r => r[0]).join(''), a = analyze(d, {config});
  assert.equal(text.indexOf('😀'), 6);
  assert.throws(() => at(d, a, 7), /surrogate/);
  near(at(d, a, 4).position.estimate, .75);
  near(at(d, a, 5).position.estimate, 1);
  near(at(d, a, 8).position.estimate, 1);
  assert.deepEqual(at(d, a, text.length).position, a.events[0].end);
  for (const offset of [-1, text.length + 1, .5, NaN]) assert.throws(() => at(d, a, offset));
  assert.throws(() => at(d, a, 0, 'missing'));
});

test('inline pauses are consumed at closing bracket, speeds persist and unknown bounds stay open', () => {
  const text = '[langsam] Ja [Pause: 2 s] [schnell] Nein.', d = document(text), a = analyze(d, {config});
  const start = text.indexOf('[Pause'), end = text.indexOf(']', start) + 1;
  near(at(d, a, 0).position.estimate, 0);
  near(at(d, a, start).position.estimate, 2 / 3);
  near(at(d, a, end - 1).position.estimate, 2 / 3);
  near(at(d, a, end).position.estimate, 2 + 2 / 3);
  assert.deepEqual(at(d, a, text.length).position, a.events.at(-1).end);
  const u = document('Ja [flüstert] Nein [Pause] Ende'), t = analyze(u);
  assert.equal(at(u, t, u.blocks[2].runs[0][0].length).position.high, null);
});

test('role rate, uncertainty and duration override use the existing scheduled event', () => {
  const d = document('Hallo Welt');
  const a = analyze(d, {annotations: {version: 1, roleWordsPerMinute: {[id(90)]: 60}}});
  assert.deepEqual(at(d, a, 5).position, {low: .75, estimate: 1, high: 1.25});
  const fixed = analyze(d, {config, annotations: {version: 1,
    blocks: {[id(3)]: {duration: {low: 8, estimate: 10, high: null}}}}});
  assert.deepEqual(at(d, fixed, 0).position, {low: 0, estimate: 0, high: 0});
  assert.deepEqual(at(d, fixed, 5).position, {low: 4, estimate: 5, high: null});
  assert.deepEqual(at(d, fixed, 10).position, fixed.events[0].end);
});

test('parallel tails, scene gaps and empty dialogue do not add sound duration to cursor', () => {
  const d = document('Ja');
  d.blocks.splice(2, 0, b(4, 6, 'Ton [parallel] [Dauer: 10 s]'));
  d.blocks.push(b(5, 3, ''), b(6, 0, 'Zwei'), b(7, 3, 'Hier'));
  const a = analyze(d, {config: {...config, sceneGap: 1.5}});
  near(at(d, a, 2).position.estimate, .5);
  near(at(d, a, 0, id(5)).position.estimate, .5);
  near(at(d, a, 0, id(7)).position.estimate, 11.5);
  near(a.scenes[0].duration.estimate, 10);
  assert.equal(at(d, a, 0, id(4)).available, false);
});

test('speed-only, whitespace, annotated empty and preamble dialogue have defined positions', () => {
  for (const text of ['[schnell]', '   ', '']) {
    const d = document(text), a = analyze(d, {config});
    near(at(d, a, text.length).position.estimate, 0);
  }
  const d = document(''), a = analyze(d, {annotations: {version: 1, blocks: {[id(3)]: {duration: 2}}}});
  near(at(d, a, 0).position.estimate, 0); // no source content has been consumed
  d.blocks.shift();
  const p = analyze(d);
  assert.equal(at(d, p, 0).sceneId, `preamble:${id(2)}`);
});

test('source snapshot including identities, styles and unknown data is never changed', () => {
  const d = freeze(shortDocument()), before = JSON.stringify(d);
  const result = analyzeForEditor(d, {cursor: {blockId: id(4), offset: 4}});
  assert.deepEqual(result.timeline, analyze(d));
  assert.equal(JSON.stringify(d), before);
  const snapshot = analysisSnapshot(d);
  assert.deepEqual(analyze(snapshot), result.timeline);
  assert.deepEqual(snapshot.blocks[3].runs, d.blocks[3].runs);
  assert.ok(!JSON.stringify(snapshot).includes('SYNTHETIC-PRIVATE'));
  assert.ok(!JSON.stringify(result).includes('Hallo'));
  assert.equal(result.summary.totalDuration.high, null);
  assert.equal(result.summary.scenes[1].duration.high, null);
  assert.deepEqual(result.summary.totalDuration, result.timeline.total);
});

test('5000 takes / 50000 words retain total, scene and final cursor endpoints', () => {
  const d = longDocument(), result = analyzeForEditor(d, {config,
    cursor: {blockId: id(15000), offset: d.blocks.find(b => b.id === id(15000)).runs[0][0].length}});
  assert.equal(result.timeline.words, 50000);
  assert.equal(result.timeline.takes.length, 5000);
  near(result.summary.totalDuration.estimate, 26751);
  near(result.summary.cursor.position.estimate, 26750);
  assert.deepEqual(result.summary.scenes[0].duration, result.summary.totalDuration);
});

test('current shared native fixtures preserve IDs, roles, styles and all source fields', () => {
  for (const name of ['studio-v1.json', 'studio-042.json', 'workflow-06.json', 'legacy-roles-v1.json']) {
    const d = freeze(JSON.parse(readFileSync(new URL(`../../fixtures/${name}`, import.meta.url))));
    const before = JSON.stringify(d), core = analyze(d), projection = analysisSnapshot(d);
    assert.deepEqual(analyze(projection), core, name);
    const first = d.blocks.find(b => b.kind === 3);
    const result = analyzeForEditor(d, {cursor: {blockId: first.id, offset: 0}});
    assert.deepEqual(result.timeline, core, name);
    assert.ok(result.summary.cursor.available, name);
    assert.equal(JSON.stringify(d), before, name);
    assert.deepEqual(projection.blocks.map(b => b.id), d.blocks.map(b => b.id));
    assert.deepEqual(projection.blocks.map(b => b.role), d.blocks.map(b => b.role));
  }
});

test('all valid UTF-16 boundaries are monotonic within a dialogue and bounded by its endpoints', () => {
  const text = 'Ä e\u0301 😀 Wort?! [Pause: 2-4 s] [(schnell)] Ende, ja.', d = document(text), a = analyze(d);
  let previous = -1;
  for (let offset = 0; offset <= text.length; offset++) {
    if (offset > 0 && /[\uD800-\uDBFF]/u.test(text[offset - 1]) && /[\uDC00-\uDFFF]/u.test(text[offset] ?? '')) continue;
    const position = at(d, a, offset).position;
    assert.ok(position.estimate >= previous);
    assert.ok(position.low <= position.estimate);
    assert.ok(position.high === null || position.high >= position.estimate);
    assert.ok(position.estimate <= a.events.at(-1).end.estimate);
    previous = position.estimate;
  }
  assert.deepEqual(at(d, a, text.length).position, a.events.at(-1).end);
});
