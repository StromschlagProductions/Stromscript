import test from 'node:test';
import assert from 'node:assert/strict';
import { analyze } from '../index.js';
import { applyTempo, TEMPO_MODEL_VERSION, DEFAULT_TEMPO } from '../tempo.js';
import { reorderDocument } from '../fixtures/reorder-synthetic.js';

const timed = document => applyTempo(document, analyze(document));
const facts = result => Object.fromEntries(result.scenes.map(scene => [scene.id, { words: scene.words, duration: scene.duration }]));
const events = result => Object.fromEntries(result.events.filter(event => event.evidence.some(value => value === 'explicit-duration' || value === 'explicit-pause' || value === 'annotation-duration')).map(event => [event.id, { scene: event.sceneId, duration: event.duration, placement: event.placement, evidence: event.evidence }]));
const material = document => Object.fromEntries(document.blocks.map(block => [block.id, block]));

test('B29: all six whole-scene orders preserve material, scene-local acoustic relationships and total without an end boundary', () => {
  const { document, groups } = reorderDocument(), original = structuredClone(document), baseline = timed(document), core = analyze(document);
  for (const order of [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]) {
    const changed = { ...document, blocks: order.flatMap(index => groups[index]) }, result = timed(changed);
    assert.deepEqual(material(changed), material(original));
    assert.equal(new Set(changed.blocks.map(block => block.id)).size, original.blocks.length);
    assert.deepEqual(facts(result), facts(baseline)); assert.deepEqual(events(analyze(changed)), events(core));
    assert.ok(Math.abs(result.total.estimate - baseline.total.estimate) < 1e-9);
    assert.ok(Math.abs(analyze(changed).total.estimate - core.total.estimate) < 1e-9);
    assert.equal(result.modelVersion, TEMPO_MODEL_VERSION); assert.equal(result.tempo.wordsPerMinute, DEFAULT_TEMPO.wordsPerMinute);
  }
  assert.deepEqual(document, original);
  console.log('B29_UNCHANGED_MATERIAL', JSON.stringify({ permutations: 6, blocks: original.blocks.length, seconds: baseline.total.estimate, scenes: facts(baseline) }));
});

test('B29: reordering included scenes before THE END preserves total and the excluded post-credit scene', () => {
  const { document, groups } = reorderDocument(true, [122, 61, 244, 30]), before = timed(document);
  // Swap two included scenes; the marker and post-credit scene remain last.
  const within = { ...document, blocks: [...groups[1], ...groups[0], ...groups[2], ...groups[3]] };
  const result = timed(within);
  assert.deepEqual(result.total, before.total); assert.deepEqual(result.afterStory, before.afterStory);
});

test('B29: moving the marker scene changes the included material under the existing THE END rule, not its scene durations', () => {
  const { document, groups } = reorderDocument(true), baseline = timed(document);
  for (const order of [[1, 0, 2], [0, 2, 1]]) {
    const changed = { ...document, blocks: order.flatMap(index => groups[index]) }, result = timed(changed);
    assert.deepEqual(material(changed), material(document)); assert.deepEqual(facts(result), facts(baseline));
    const marker = order.indexOf(1), included = order.slice(0, marker + 1).map(index => groups[index][0].id);
    const expected = result.scenes.filter(scene => included.includes(scene.id)).reduce((sum, scene) => sum + scene.duration.estimate, 0);
    assert.equal(result.total.estimate, expected);
    assert.deepEqual(result.scenes.filter(scene => scene.afterStory).map(scene => scene.id), order.slice(marker + 1).map(index => groups[index][0].id));
    console.log('B29_END_BOUNDARY', JSON.stringify({ order, included, seconds: result.total.estimate, afterStory: result.afterStory }));
  }
});
