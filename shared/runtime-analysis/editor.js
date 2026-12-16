import {analyze} from './index.js';

const zero = () => ({low: 0, estimate: 0, high: 0});
const add = (a, b) => ({low: a.low + b.low, estimate: a.estimate + b.estimate,
  high: a.high === null || b.high === null ? null : a.high + b.high});
const scale = (s, f) => f === 0 ? zero() : ({low: s.low * f, estimate: s.estimate * f,
  high: s.high === null ? null : s.high * f});

// Match the existing v1 grammar outside the calculation core. No changed timing/model output.
function dialogueSegments(text, events) {
  const parts = text.split(/(\[[^\[\]]*\])/u).filter(Boolean);
  if (!parts.length && events.length) parts.push('');
  const segments = [];
  let start = 0;
  for (const part of parts) {
    const end = start + part.length;
    const directive = /^\[[^\[\]]*\]$/u.test(part);
    const speed = directive && /^(langsam|schnell|normal)$/iu.test(
      part.slice(1, -1).trim().replace(/^\((.*)\)$/s, '$1').trim());
    if (!speed && (directive || part.trim() ||
        events[segments.length]?.evidence.includes('annotation-duration')))
      segments.push({start, end});
    start = end;
  }
  if (segments.length !== events.length) throw new RangeError('Cursor grammar/model mismatch');
  return events.map((e, i) => ({...e, sourceRange: segments[i]}));
}

// Interpolate the existing word model within words, without normalizing source offsets.
// Sentence pauses are consumed at the END of each punctuation group.
function speechFraction(text, offset, rate, config) {
  let total = 0, prefix = 0;
  const consume = (start, end, weight, interpolate) => {
    total += weight;
    if (offset >= end) prefix += weight;
    else if (offset > start && interpolate)
      prefix += weight * Array.from(text.slice(start, offset)).length /
        Array.from(text.slice(start, end)).length;
  };
  for (const m of text.matchAll(/[\p{L}\p{N}][\p{L}\p{N}\p{M}]*/gu))
    consume(m.index, m.index + m[0].length, 60 / rate, true);
  for (const m of text.matchAll(/[.!?…]+/gu))
    consume(m.index, m.index + m[0].length, config.sentencePause, false);
  for (const m of text.matchAll(/[,;:]/gu))
    consume(m.index, m.index + 1, config.clausePause, false);
  return total ? prefix / total : (text.length ? offset / text.length : 0);
}

/** Use only with a timeline and source snapshot from the SAME revision/options.
 * Offsets are UTF-16 code units in concatenated runs, not normalized text or DOM decoration.
 */
export function locateCursor(document, timeline, cursor) {
  if (!cursor || typeof cursor.blockId !== 'string' || !Number.isInteger(cursor.offset))
    throw new TypeError('Expected blockId and integer UTF-16 offset');
  const index = document.blocks.findIndex(b => b.id === cursor.blockId);
  if (index < 0) throw new RangeError('Unknown cursor block');
  const block = document.blocks[index], text = block.runs.map(r => r[0]).join('');
  const offset = cursor.offset;
  if (offset < 0 || offset > text.length || (offset > 0 && offset < text.length &&
      /[\uD800-\uDBFF]/u.test(text[offset - 1]) && /[\uDC00-\uDFFF]/u.test(text[offset])))
    throw new RangeError('Cursor offset outside text or inside surrogate pair');
  let sceneId = `preamble:${document.blocks[0].id}`;
  for (let i = index; i >= 0; i--) if (document.blocks[i].kind === 0) {
    sceneId = document.blocks[i].id; break;
  }
  const scene = timeline.scenes.find(s => s.id === sceneId);
  if (!scene) throw new RangeError('Timeline does not match document');
  if (block.kind !== 3) return {...cursor, available: false, sceneId, reason: 'not-dialogue'};
  const own = dialogueSegments(text, timeline.events.filter(e => e.sourceBlockId === block.id));
  let position = own[0]?.start;
  for (const e of own) {
    if (offset < e.sourceRange.start) break;
    if (e.sourceRange.start === e.sourceRange.end) { position = e.start; break; }
    if (offset >= e.sourceRange.end) { position = e.end; continue; }
    position = e.start;
    if (e.kind === 'dialogue') {
      const fragment = text.slice(e.sourceRange.start, e.sourceRange.end);
      const fraction = speechFraction(fragment, offset - e.sourceRange.start, e.wordsPerMinute, timeline.config);
      position = add(e.start, scale(e.duration, fraction));
    }
    break;
  }
  // Empty dialogue / only speed cues: the sequence cursor before this block.
  // Parallel sound tails must not move this cursor to the end of the scene.
  if (!position) {
    const preceding = new Set(document.blocks.slice(0, index).map(b => b.id));
    position = scene.start;
    for (const e of timeline.events) if (e.sceneId === sceneId &&
        preceding.has(e.sourceBlockId) && e.placement.mode === 'sequence') position = e.end;
  }
  return {...cursor, available: true, sceneId, position,
    approximate: true, method: 'word-model-prefix/1'};
}

/** Display projection keeps seconds and unknown upper bounds intact. No formatting/rounding. */
export function editorSummary(document, timeline, cursor) {
  const location = cursor == null ? null : locateCursor(document, timeline, cursor);
  const scenes = timeline.scenes.map(s => ({sceneId: s.id, duration: s.duration, start: s.start, end: s.end}));
  return {calibrated: false, totalDuration: timeline.total,
    scenes, currentScene: scenes.find(s => s.sceneId === location?.sceneId) ?? null,
    cursor: location};
}

export function analyzeForEditor(document, {cursor, ...options} = {}) {
  const timeline = analyze(document, options);
  return {timeline, summary: editorSummary(document, timeline, cursor)};
}
