import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {analyze, normalizeDocument, scheduleTimeline, estimateSpeech, countWords, configure} from '../index.js';
import {evaluateReferences} from '../calibration.js';

const block = (id, kind, text = '', extra = {}) => ({id, kind, runs: [[text, false, false]], ...extra});
const doc = (...blocks) => ({format: 'stromscript', version: 2, blocks});
const scene = () => block('scene', 0, 'SYNTHETISCH');
const role = (id = 'take', name = 'Ada', roleId = 'ada') => block(id, 2, name, {role: roleId});
const dialogue = (text = 'Eins zwei drei.', id = 'speech') => block(id, 3, text);
const base = () => doc(scene(), role(), dialogue());
const exactConfig = {speechUncertainty: 0, roleGap: 0, sceneGap: 0};
const options = blocks => ({config: exactConfig, annotations: {version: 1, blocks}});
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} != ${b}`);
const event = (a, id) => a.events.find(e => e.sourceBlockId === id);

test('word tokenizer handles NFC, German, digits and soft breaks', () => {
  assert.equal(countWords('Öl E\u0301lan Straße 12\u2028S-Bahn'), 6);
  assert.equal(countWords(''), 0);
  assert.equal(countWords('हिन्दी'), 1);
  near(estimateSpeech('Hallo, Welt!').duration.estimate, 1.3);
});
test('synthetic file produces speech, pauses, scenes, takes and open uncertainty', () => {
  const d = JSON.parse(readFileSync(new URL('../fixtures/synthetic.json', import.meta.url)));
  const before = JSON.stringify(d);
  const a = analyze(d);
  assert.equal(a.words, 9);
  assert.equal(a.takes.length, 2);
  assert.equal(a.scenes.length, 2);
  assert.equal(a.total.high, null);
  assert.ok(a.diagnostics.some(d => d.code === 'unknown-duration'));
  near(a.total.estimate, 49.5);
  assert.equal(JSON.stringify(d), before);
  assert.ok(!JSON.stringify(a).includes('Die Figuren'));
});
test('legacy v1 runs, split styling and unknown project fields have no effect', () => {
  const d = base(); d.version = 1;
  d.blocks[2].runs = [['Eins ', true, false], ['zwei drei.', false, true]];
  d.project = {people: {secret: 'DO NOT EXPORT'}};
  const a = analyze(d);
  assert.deepEqual(a, analyze(base()));
  assert.ok(!JSON.stringify(a).includes('DO NOT EXPORT'));
});
test('slow/fast cues reset at next role; role-specific rates are supported', () => {
  const d = doc(scene(), role(), block('speed', 4, '(langsam)'), dialogue('eins zwei'),
    role('take2', 'Ben', 'ben'), dialogue('eins zwei', 'speech2'));
  const a = analyze(d, {config: exactConfig, annotations: {version: 1, roleWordsPerMinute: {ada: 120}}});
  near(event(a, 'speech').duration.estimate, 2 * 60 / 90);
  near(event(a, 'speech2').duration.estimate, 0.8);
  const b = analyze(doc(scene(), role(), dialogue('[schnell] eins zwei')));
  near(b.speechDuration.estimate, 2 * 60 / 187.5);
});
test('inline pause occurs between speech fragments without spoken direction words', () => {
  const a = analyze(doc(scene(), role(), dialogue('Hallo [Pause: 2 s] Welt')), {config: exactConfig});
  assert.equal(a.words, 2);
  near(a.total.estimate, 2.8);
  assert.deepEqual(a.events.map(e => e.kind), ['dialogue', 'pause', 'dialogue']);
  near(a.events[2].start.estimate, 2.4);
  near(a.takes[0].duration.estimate, 2.8);
});
test('parenthetical speech remains spoken; unrecognized inline directions are diagnosed', () => {
  const a = analyze(doc(scene(), role(), dialogue('Hallo (ja wirklich) [flüstert] Welt')));
  assert.equal(a.words, 4);
  assert.ok(a.diagnostics.some(d => d.code === 'unrecognized-inline-direction'));
  assert.equal(analyze(doc(scene(), role(), dialogue('Eine [offene Klammer'))).words, 3);
});
test('pause parsing supports decimals, ranges and minutes', () => {
  const a = analyze(doc(scene(), block('p', 10, 'Pause: 0,5 min'), block('p2', 4, '(Pause 2–4 Sekunden)')));
  assert.deepEqual(a.total, {low: 32, estimate: 33, high: 34});
});
test('bare and invalid pauses have explicit unknown upper duration', () => {
  for (const text of ['Pause', 'Pause: lange', 'Pause: 4-2 s', 'Pause: -2 s']) {
    const a = analyze(doc(scene(), block('p', 4, text)));
    assert.deepEqual(a.total, {low: 0, estimate: 2, high: null});
  }
});
test('numbers in directions or dialogue are never accidentally interpreted as timing', () => {
  const a = analyze(doc(scene(), block('d', 10, 'In 10 Sekunden geht die Tür auf.'), role(), dialogue('10 Sekunden!')));
  near(a.total.estimate, 1.15);
  assert.ok(a.diagnostics.some(d => d.code === 'unresolved-direction'));
  assert.equal(a.total.high, null);
  assert.equal(a.coverage.unresolvedDirections, 1);
});
test('scene atmosphere and music beds follow dialogue and do not add runtime', () => {
  const d = base(); const baseline = analyze(d);
  d.blocks.splice(1, 0, block('atmo', 5, 'Wind'), block('music', 7, 'Leise Musik'));
  const a = analyze(d);
  assert.deepEqual(a.total, baseline.total);
  assert.deepEqual(event(a, 'atmo').duration, a.total);
  assert.equal(event(a, 'music').placement.mode, 'scene');
});
test('parallel explicit sound contributes only its tail beyond speech', () => {
  const a = analyze(doc(scene(), block('sfx', 6, 'Ton [parallel] [Dauer: 10 s]'), role(), dialogue()),
    {config: exactConfig});
  assert.deepEqual(a.total, {low: 10, estimate: 10, high: 10});
  assert.equal(event(a, 'speech').start.estimate, 0);
});
test('standalone sound, action and music form sequential acoustic passages', () => {
  const a = analyze(doc(scene(), block('sfx', 6, 'Schritte [solo] [Dauer: 4 s]'),
    block('action', 1, 'Tür öffnen [Dauer: 2 s]'), block('music', 7, 'Musik [solo] [Dauer: 6 s]')));
  assert.equal(a.total.estimate, 12);
  assert.deepEqual(a.events.map(e => e.kind), ['sfx', 'action', 'music']);
});
test('unknown action and sound use visible priors, override resolves duration and placement', () => {
  const d = doc(scene(), block('action', 1, 'Sie laufen.'), block('sfx', 6, 'Krach'));
  assert.equal(analyze(d).total.high, null);
  const a = analyze(d, options({action: {duration: 3}, sfx: {duration: 4, placement: {mode: 'sequence'}}}));
  assert.deepEqual(a.total, {low: 7, estimate: 7, high: 7});
});
test('explicit anchors support overlapping voices and offsets on independent tracks', () => {
  const d = doc(scene(), role(), dialogue('Eins zwei drei vier fünf.', 'a'),
    role('take2', 'Ben', 'ben'), dialogue('Ja.', 'b'));
  const a = analyze(d, options({a: {duration: 10}, b: {duration: 4,
    placement: {mode: 'parallel', anchorId: 'a:0', edge: 'start', offset: 2}}}));
  assert.equal(a.total.estimate, 10);
  assert.equal(event(a, 'b').start.estimate, 2);
  assert.notEqual(event(a, 'a').trackId, event(a, 'b').trackId);
  assert.equal(a.speechDuration.estimate, 14);
  assert.equal(a.takes[1].duration.estimate, 4);
});
test('parallel tail does not delay sequence cursor, next scene follows tail', () => {
  const a = analyze(doc(scene(), block('sfx', 6, 'Ton [Dauer: 10 s]'), role(), dialogue(),
    block('scene2', 0, 'WEITER'), role('take2'), dialogue('Ja.', 'b')), {config: exactConfig});
  assert.equal(event(a, 'speech').start.estimate, 0);
  assert.equal(a.scenes[1].start.estimate, 10);
});
test('empty roles create no take; named empty take stays numbered; effects do not end take', () => {
  const a = analyze(doc(scene(), role(), block('empty', 2), dialogue(), role('take2'),
    block('effect', 6, 'Ton [Dauer: 1 s]'), dialogue('Ja.', 'b'), role('take3', 'Ben', 'ben')));
  assert.equal(a.takes.length, 3);
  assert.equal(a.takes[0].words, 0);
  assert.equal(a.takes[1].words, 1);
  assert.equal(a.takes[2].duration.estimate, 0);
  assert.equal(a.words, 4);
  assert.ok(a.diagnostics.some(d => d.code === 'orphan-dialogue'));
});
test('multiple scenes accumulate unrounded durations; takes retain stable role-block IDs', () => {
  const d = doc(scene(), role(), dialogue(), block('s2', 0, 'ZWEI'), role('t2'), dialogue('Ja.', 'b'));
  const a = analyze(d);
  near(a.total.estimate, 3.8);
  assert.equal(a.takes[1].id, 't2');
  assert.equal(a.takes[1].number, 2);
  near(a.scenes[1].start.estimate, 1.55);
});
test('preamble and documents without speech still have explicit scene results', () => {
  const a = analyze(doc(block('action', 1, 'Warten [Dauer: 4 s]')));
  assert.equal(a.total.estimate, 4);
  assert.equal(a.scenes[0].implicit, true);
  assert.equal(analyze(doc(scene())).total.estimate, 0);
});
test('single take duration remains known after unknown preceding action', () => {
  const a = analyze(doc(scene(), block('unknown', 1, 'Warten'), role(), dialogue()), options({speech: {duration: 3}}));
  assert.equal(a.total.high, null);
  assert.deepEqual(a.takes[0].duration, {low: 3, estimate: 3, high: 3});
});
test('read-only normalization and scheduling are separate, deterministic and JSON safe', () => {
  const normalized = normalizeDocument(base());
  const copy = JSON.stringify(normalized);
  assert.deepEqual(scheduleTimeline(normalized), analyze(base()));
  assert.equal(JSON.stringify(normalized), copy);
  assert.deepEqual(JSON.parse(JSON.stringify(analyze(base()))), analyze(base()));
});
test('bad configuration, document shape, stale annotations and unknown fields fail', () => {
  for (const c of [{wordsPerMinute: 0}, {speechUncertainty: 1}, {unknownSound: -1}, {bogus: 3}, {wordsPerMinute: NaN}])
    assert.throws(() => configure(c));
  for (const d of [{}, {...base(), version: 3}, doc(scene(), scene()), doc(block('x', 11)),
    doc({...scene(), runs: [['bad', 1, false]]})]) assert.throws(() => analyze(d));
  for (const blocks of [{missing: {duration: 1}}, {speech: {duration: -1}},
    {speech: {duration: {low: 5, estimate: 2, high: 10}}}, {speech: {duraton: 4}},
    {speech: {placement: {mode: 'parallel', offset: -1}}}]) assert.throws(() => analyze(base(), options(blocks)));
});
test('forward/cross-scene/bed anchors, conflicts and inapplicable annotations fail', () => {
  assert.throws(() => analyze(base(), options({speech: {placement: {mode: 'parallel', anchorId: 'future'}}})));
  assert.throws(() => analyze(doc(scene(), block('x', 6, '[solo] [parallel]'))));
  assert.throws(() => analyze(doc(scene(), block('x', 5, 'Wind')), options({x: {duration: 3, placement: {mode: 'scene'}}})));
  assert.throws(() => analyze(doc(scene(), role(), dialogue('Ja [Pause 2 s]')), options({speech: {duration: 3}})));
  assert.throws(() => analyze(doc(scene(), block('x', 9, 'Notiz')), options({x: {duration: 4}})));
  const n = normalizeDocument(base()); n.scenes[0].events[0].duration = Infinity;
  assert.throws(() => scheduleTimeline(n));
});
test('large synthetic document avoids recursive graph traversal and preserves all words', () => {
  const blocks = [scene()];
  for (let i = 0; i < 5000; i++) blocks.push(role(`t${i}`), dialogue('Ja.', `d${i}`));
  const a = analyze(doc(...blocks));
  assert.equal(a.words, 5000);
  assert.equal(a.takes.length, 5000);
});
test('CLI returns JSON and hides input/error details', () => {
  const script = fileURLToPath(new URL('../cli.js', import.meta.url));
  const result = spawnSync(process.execPath, [script], {input: JSON.stringify({document: base()}), encoding: 'utf8'});
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(JSON.parse(result.stdout).result, analyze(base()));
  const bad = spawnSync(process.execPath, [script], {input: 'PRIVATE SCRIPT TEXT', encoding: 'utf8'});
  assert.equal(bad.status, 1);
  assert.equal(bad.stdout, '');
  assert.ok(!bad.stderr.includes('PRIVATE'));
});

const reference = (extra = {}) => ({schemaVersion: 1, productionId: 'synthetic', revision: 'v1',
  scope: 'scene', sceneId: 'a', actualSeconds: 100, split: 'test', ...extra});
const prediction = (extra = {}) => ({productionId: 'synthetic', revision: 'v1', scope: 'scene', sceneId: 'a',
  modelVersion: 'runtime-analysis/1', seconds: 110, ...extra});
test('reference evaluation separates scene and production metrics, supports revisions', () => {
  const r = evaluateReferences([reference(), reference({scope: 'production', sceneId: undefined, actualSeconds: 200})],
    [prediction(), prediction({scope: 'production', sceneId: undefined, seconds: 180})]);
  assert.equal(r.groups.length, 2);
  assert.equal(r.groups.find(g => g.scope === 'scene').maeSeconds, 10);
  assert.equal(r.groups.find(g => g.scope === 'production').biasSeconds, -20);
});
test('reference evaluation prevents leakage, duplicates and mismatched revisions', () => {
  assert.throws(() => evaluateReferences([reference(), reference({sceneId: 'b', split: 'train'})],
    [prediction(), prediction({sceneId: 'b'})]));
  assert.throws(() => evaluateReferences([reference()], [prediction({revision: 'v2'})]));
  assert.throws(() => evaluateReferences([reference(), reference()], [prediction()]));
  assert.throws(() => evaluateReferences([reference({actualSeconds: 0})], [prediction()]));
});

test('direct normalized events can represent explicit independent tracks without editor data', () => {
  const n = normalizeDocument(doc(scene()));
  n.scenes[0].events.push({id:'tone',sourceBlockId:'external-local-cue',kind:'sfx',trackId:'foley:1',words:0,
    duration:{low:8,estimate:10,high:12}, placement:{mode:'parallel'},evidence:['local-measurement']});
  n.scenes[0].events.push({id:'other',sourceBlockId:'external-local-cue2',kind:'music',trackId:'score:1',words:0,
    duration:{low:1,estimate:2,high:3}, placement:{mode:'parallel',anchorId:'tone',edge:'end',offset:1},evidence:[]});
  assert.deepEqual(scheduleTimeline(n).total, {low:10,estimate:13,high:16});
});
test('anchors cannot cross scenes or refer to scene beds', () => {
  assert.throws(() => analyze(doc(scene(), dialogue('Ja.', 'first'), block('s2',0,'ZWEI'), dialogue('Ja.','second')),
    options({second:{placement:{mode:'parallel',anchorId:'first:0'}}})));
  assert.throws(() => analyze(doc(scene(), block('bed',5,'Wind'), dialogue()),
    options({speech:{placement:{mode:'parallel',anchorId:'bed:0'}}})));
});
test('unresolved direction opens scene and global uncertainty; empty take is unlocated', () => {
  const a = analyze(doc(scene(), role(), block('direction',4,'lacht')));
  assert.equal(a.scenes[0].duration.high, null);
  assert.equal(a.total.high, null);
  assert.equal(a.coverage.unresolvedDirections, 1);
  const empty = analyze(doc(scene(), role()));
  assert.equal(empty.takes[0].start, null);
  assert.equal(empty.takes[0].end, null);
});
test('overflow is rejected and source IDs resembling object properties remain valid', () => {
  assert.throws(() => estimateSpeech('Ja.', Number.MIN_VALUE));
  assert.throws(() => configure({constructor:2}));
  const a = analyze(doc(scene(), dialogue('Ja.', 'constructor')));
  assert.equal(a.words, 1);
  assert.equal(a.events[0].sourceBlockId, 'constructor');
});

test('missing role reference is diagnosed without losing audible words', () => {
  const a = analyze(doc(scene(), block('take',2,'Ada'), dialogue()));
  assert.equal(a.words, 3);
  assert.equal(a.takes[0].roleId, null);
  assert.ok(a.diagnostics.some(d => d.code === 'missing-role-id'));
});

test('scenes with only implicit beds become uncertain independent acoustic passages', () => {
  const a = analyze(doc(scene(), block('music',7,'Instrumentale Passage'), block('atmo',5,'Regen')));
  assert.deepEqual(a.total, {low:0,estimate:15,high:null});
  assert.ok(a.diagnostics.some(d => d.code === 'assumed-standalone-passage'));
  assert.equal(analyze(doc(scene(), block('atmo',5,'Regen'))).total.estimate, 10);
  const explicit = analyze(doc(scene(), block('music',7,'Musik')), options({music:{placement:{mode:'scene'}}}));
  assert.equal(explicit.total.estimate, 0);
});
