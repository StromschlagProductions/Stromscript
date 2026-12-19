import test from 'node:test';
import assert from 'node:assert/strict';
import { analyze } from '../index.js';
import { locateCursor } from '../editor.js';
import { applyTempo, storyEndBlock, TEMPO_MODEL_VERSION } from '../tempo.js';

// Synthetic only. Kinds: 0 scene, 2 character, 3 dialogue, 4 parenthetical, 5 action.
const uuid = n => `30000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const role = uuid(900);
let n = 0;
const block = (kind, text, extra = {}) => ({ id: uuid(++n), kind, runs: [[text, false, false]], ...extra });
const words = count => Array.from({ length: count }, (_, i) => `wort${i}`).join(' ') + '.';
function documentWith(endMarker) {
  n = 0;
  return { format: 'stromscript', version: 2, blocks: [
    block(0, 'ERSTE SZENE'), block(5, 'Atmo: Wald'), block(2, 'ANNA', { role }), block(3, words(122)), block(5, 'Musik: Übergang'),
    block(0, 'ZWEITE SZENE'), block(2, 'ANNA', { role }), block(3, words(61)), block(5, 'SFX: Tür [Dauer: 20 Sek.] [solo]'),
    ...(endMarker ? [block(5, endMarker)] : []),
    block(0, 'POST CREDIT SCENE'), block(2, 'ANNA', { role }), block(3, words(244)),
  ] };
}

test('scene time is spoken words at the production tempo plus explicit sequential durations', () => {
  const doc = documentWith(null), core = analyze(doc), tempo = applyTempo(doc, core);
  assert.equal(tempo.modelVersion, TEMPO_MODEL_VERSION);
  assert.equal(tempo.coreModelVersion, core.modelVersion);
  assert.deepEqual(tempo.scenes.map(s => Math.round(s.duration.estimate * 1000) / 1000), [60, 50, 120]);
  assert.equal(tempo.total.estimate, 230);
  assert.equal(tempo.afterStory, null);
  assert.ok(Math.abs(tempo.total.low - 230 * 0.97) < 1e-9 && Math.abs(tempo.total.high - 230 * 1.03) < 1e-9);
  // The frozen core result is not modified.
  assert.notEqual(core.total.estimate, tempo.total.estimate);
  assert.equal(core.modelVersion, 'runtime-analysis/1');
});

test('THE END separates the story from later scenes, which are timed but not counted', () => {
  for (const marker of ['THE END', 'Ende', 'CREDITS', 'Abspann.']) {
    const doc = documentWith(marker), tempo = applyTempo(doc, analyze(doc));
    assert.equal(storyEndBlock(doc), 9, marker);
    assert.equal(tempo.total.estimate, 110, marker);
    assert.deepEqual(tempo.afterStory, { seconds: 120, sceneIds: [tempo.scenes[2].id] });
    assert.equal(tempo.scenes[2].afterStory, true);
    assert.equal(tempo.scenes[2].start.estimate, 110);
  }
});

test('spoken lines never end the story, and words inside prose do not count as a marker', () => {
  n = 0;
  const doc = { format: 'stromscript', version: 2, blocks: [
    block(0, 'SZENE'), block(2, 'ANNA', { role }), block(3, 'Ende'), block(5, 'Das ist das Ende vom Lied'),
    block(0, 'ZWEITE'), block(2, 'ANNA', { role }), block(3, words(10)),
  ] };
  assert.equal(storyEndBlock(doc), -1);
  assert.equal(applyTempo(doc, analyze(doc)).afterStory, null);
});

test('events and cursor positions are re-timed consistently inside each scene', () => {
  const doc = documentWith('THE END'), tempo = applyTempo(doc, analyze(doc));
  for (const event of tempo.events.filter(e => e.placement.mode === 'sequence')) {
    const scene = tempo.scenes.find(s => s.id === event.sceneId);
    assert.ok(event.start.estimate >= scene.start.estimate - 1e-9 && event.end.estimate <= scene.end.estimate + 1e-9);
  }
  const dialogue = doc.blocks.filter(b => b.kind === 3)[1];
  const start = locateCursor(doc, tempo, { blockId: dialogue.id, offset: 0 });
  const end = locateCursor(doc, tempo, { blockId: dialogue.id, offset: dialogue.runs[0][0].length });
  assert.ok(start.position.estimate >= 60 && end.position.estimate <= 110 && end.position.estimate > start.position.estimate);
});

test('a scene without words or explicit times keeps the sound estimate of the core', () => {
  n = 0;
  const doc = { format: 'stromscript', version: 2, blocks: [block(0, 'NUR KLANG'), block(5, 'Atmo: Sturm'), block(0, 'DIALOG'), block(2, 'ANNA', { role }), block(3, words(122))] };
  const core = analyze(doc), tempo = applyTempo(doc, core);
  assert.deepEqual(tempo.scenes[0].duration, core.scenes[0].duration);
  // An unknown upper limit of such a scene stays unknown in the total.
  assert.equal(core.scenes[0].duration.high === null, tempo.total.high === null);
  assert.equal(tempo.scenes[1].duration.estimate, 60);
});

test('a custom tempo is accepted and invalid tempos are rejected', () => {
  const doc = documentWith(null), core = analyze(doc);
  assert.equal(applyTempo(doc, core, { wordsPerMinute: 61 }).scenes[0].duration.estimate, 120);
  assert.throws(() => applyTempo(doc, core, { wordsPerMinute: 0 }), RangeError);
});
