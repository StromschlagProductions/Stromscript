/** Pure, offline runtime model. All times are unrounded binary64 seconds.
 * @typedef {{low:number, estimate:number, high:number|null}} Span
 * `high: null` means no defensible upper bound, never zero or Infinity.
 */
export const MODEL_VERSION = 'runtime-analysis/1';
export const DEFAULT_CONFIG = Object.freeze({
  wordsPerMinute: 150,
  slowFactor: 0.75,
  fastFactor: 1.25,
  speechUncertainty: 0.25,
  sentencePause: 0.35,
  clausePause: 0.15,
  roleGap: 0.4,
  sceneGap: 1.5,
  unknownPause: 2,
  unknownSound: 2,
  unknownMusic: 15,
  unknownAtmosphere: 10,
  unknownAction: 4,
});

const fail = message => { throw new TypeError(message); };
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const finite = value => typeof value === 'number' && Number.isFinite(value) && value >= 0;
const exact = n => ({low: n, estimate: n, high: n});
const unknown = n => ({low: 0, estimate: n, high: null});
const zero = () => exact(0);
const add = (a, b) => ({low: a.low + b.low, estimate: a.estimate + b.estimate,
  high: a.high === null || b.high === null ? null : a.high + b.high});
const max = (a, b) => ({low: Math.max(a.low, b.low), estimate: Math.max(a.estimate, b.estimate),
  high: a.high === null || b.high === null ? null : Math.max(a.high, b.high)});
const min = (a, b) => ({low: Math.min(a.low, b.low), estimate: Math.min(a.estimate, b.estimate),
  high: a.high === null ? b.high : b.high === null ? a.high : Math.min(a.high, b.high)});
const sum = spans => spans.reduce(add, zero());

function span(value) {
  if (finite(value)) return exact(value);
  if (!object(value) || !finite(value.low) || !finite(value.estimate) ||
      !(value.high === null || finite(value.high)) || value.low > value.estimate ||
      (value.high !== null && value.estimate > value.high)) fail('Invalid duration span');
  return {low: value.low, estimate: value.estimate, high: value.high};
}

export function configure(overrides = {}) {
  if (!object(overrides)) fail('Invalid configuration');
  const c = {...DEFAULT_CONFIG, ...overrides};
  for (const [key, value] of Object.entries(c)) {
    if (!Object.hasOwn(DEFAULT_CONFIG, key) || !finite(value)) fail(`Invalid configuration: ${key}`);
  }
  if (!c.wordsPerMinute || !c.slowFactor || !c.fastFactor || c.speechUncertainty >= 1)
    fail('Rates must be positive; speechUncertainty must be below 1');
  return c;
}

/** Compatibility tokenizer: NFC, maximal runs of Unicode letters/numbers.
 * Combining marks are retained so decomposed accents do not split words.
 * Hyphenated compounds count as separate words, matching the legacy model.
 */
export const countWords = text => (text.normalize('NFC').match(/[\p{L}\p{N}][\p{L}\p{N}\p{M}]*/gu) ?? []).length;

export function estimateSpeech(text, wordsPerMinute = DEFAULT_CONFIG.wordsPerMinute, config = {}) {
  const c = configure(config);
  if (typeof text !== 'string' || !finite(wordsPerMinute) || !wordsPerMinute) fail('Invalid speech input');
  const words = countWords(text);
  const sentenceStops = (text.match(/[.!?…]+/g) ?? []).length;
  const clauseStops = (text.match(/[,;:]/g) ?? []).length;
  const seconds = words * 60 / wordsPerMinute + sentenceStops * c.sentencePause + clauseStops * c.clausePause;
  return {words, sentenceStops, clauseStops,
    duration: span({low: seconds * (1 - c.speechUncertainty), estimate: seconds,
      high: seconds * (1 + c.speechUncertainty)})};
}

// Only explicit cues are parsed. A number in prose ("in 10 Sekunden") is not a duration.
const amount = '(\\d+(?:[.,]\\d+)?)';
const unit = '(s|sek(?:unde[n]?)?\\.?|min(?:ute[n]?)?\\.?)';
const timePattern = new RegExp(`^${amount}(?:\\s*[-–]\\s*${amount})?\\s*${unit}$`, 'iu');
function time(text) {
  const match = text.trim().match(timePattern);
  if (!match) return undefined;
  const a = Number(match[1].replace(',', '.'));
  const b = match[2] ? Number(match[2].replace(',', '.')) : a;
  const factor = /^min/i.test(match[3]) ? 60 : 1;
  if (b < a || !Number.isFinite(b * factor)) return undefined;
  return {low: a * factor, estimate: (a + b) * factor / 2, high: b * factor};
}
function cue(raw) {
  const text = raw.trim().replace(/^\((.*)\)$/s, '$1').trim();
  const pause = text.match(/^pause\s*:?\s*(.*)$/iu);
  if (pause) return {kind: 'pause', duration: time(pause[1])};
  if (/^(langsam|schnell|normal)$/iu.test(text)) return {kind: 'speed', speed: text.toLowerCase()};
  return undefined;
}

function validateDocument(doc) {
  if (!object(doc) || doc.format !== 'stromscript' || ![1, 2].includes(doc.version) ||
      !Array.isArray(doc.blocks) || !doc.blocks.length || doc.blocks.length > 100000)
    fail('Expected Stromscript version 1 or 2');
  const ids = new Set();
  for (const b of doc.blocks) {
    if (!object(b) || typeof b.id !== 'string' || !b.id || ids.has(b.id) ||
        !Number.isInteger(b.kind) || b.kind < 0 || b.kind > 10 || !Array.isArray(b.runs) ||
        b.runs.some(r => !Array.isArray(r) || ![3, 4].includes(r.length) || typeof r[0] !== 'string' ||
          r.slice(1).some(v => typeof v !== 'boolean') || /[\r\n\u2029]/u.test(r[0])))
      fail('Invalid analysis block');
    if (b.role !== undefined && (typeof b.role !== 'string' || !b.role)) fail('Invalid role ID');
    ids.add(b.id);
  }
  return ids;
}

function validateAnnotations(annotations, ids, roles) {
  if (!object(annotations) || annotations.version !== 1 ||
      Object.keys(annotations).some(k => !['version', 'blocks', 'roleWordsPerMinute'].includes(k)))
    fail('Expected annotations version 1');
  const {blocks = {}, roleWordsPerMinute = {}} = annotations;
  if (!object(blocks) || !object(roleWordsPerMinute)) fail('Invalid annotations');
  for (const [id, rate] of Object.entries(roleWordsPerMinute)) {
    if (!roles.has(id) || !finite(rate) || !rate) fail('Invalid annotated role rate');
  }
  for (const [id, value] of Object.entries(blocks)) {
    if (!ids.has(id) || !object(value) || Object.keys(value).some(k =>
      !['duration', 'placement', 'wordsPerMinute'].includes(k))) fail('Invalid block annotation');
    if (value.duration !== undefined) span(value.duration);
    if (value.wordsPerMinute !== undefined && (!finite(value.wordsPerMinute) || !value.wordsPerMinute))
      fail('Invalid annotated speech rate');
    if (value.placement !== undefined) validatePlacement(value.placement);
  }
  return {blocks, roleWordsPerMinute};
}

function validatePlacement(p) {
  if (!object(p) || !['sequence', 'parallel', 'scene'].includes(p.mode) ||
      Object.keys(p).some(k => !['mode', 'anchorId', 'edge', 'offset'].includes(k)) ||
      (p.offset !== undefined && !finite(p.offset)) ||
      (p.edge !== undefined && !['start', 'end'].includes(p.edge)) ||
      (p.anchorId !== undefined && (typeof p.anchorId !== 'string' || !p.anchorId)) ||
      (p.mode === 'scene' && (p.anchorId !== undefined || p.offset !== undefined || p.edge !== undefined)) ||
      (p.edge !== undefined && p.anchorId === undefined)) fail('Invalid placement');
}

/** Read-only adapter. No project, people, cover, import data or original text in the result.
 * IDs may be arbitrary nonempty strings here; the editor remains the full document validator.
 */
export function normalizeDocument(doc, {config = {}, annotations = {version: 1}} = {}) {
  const c = configure(config);
  const ids = validateDocument(doc);
  const roles = new Set(doc.blocks.filter(b => b.kind === 2 && b.role).map(b => b.role));
  const a = validateAnnotations(annotations, ids, roles);
  const diagnostics = [], scenes = [], takes = [], eventCounts = new Map(), bedDiagnostics = new Map();
  let scene, take, speed = 'normal', number = 0, previousRole;
  const warn = (code, blockId) => {
    const diagnostic = {code, blockId};
    diagnostics.push(diagnostic);
    return diagnostic;
  };
  function newScene(id, implicit = false) {
    scene = {id, implicit, events: []};
    scenes.push(scene);
    take = undefined; speed = 'normal'; previousRole = undefined;
    if (scenes.length > 1 && c.sceneGap) scene.events.push({
      id: `${id}:scene-gap`, sourceBlockId: id, kind: 'transition', trackId: 'timing',
      words: 0, duration: exact(c.sceneGap), placement: {mode: 'sequence'}, evidence: ['scene-gap']});
  }
  function emit(b, kind, duration, placement, extra = {}) {
    const index = eventCounts.get(b.id) ?? 0;
    eventCounts.set(b.id, index + 1);
    const event = {id: `${b.id}:${index}`, sourceBlockId: b.id, kind,
      trackId: kind === 'dialogue' ? `voice:${take?.roleId ?? 'unassigned'}` : kind,
      words: 0, duration, placement, evidence: [], ...extra};
    scene.events.push(event);
    return event;
  }
  for (const b of doc.blocks) {
    const text = b.runs.map(r => r[0]).join('');
    const annotation = Object.hasOwn(a.blocks, b.id) ? a.blocks[b.id] : {};
    if (b.kind === 0) {
      if (Object.keys(annotation).length) fail('Scene headings cannot carry timing annotations');
      newScene(b.id); continue;
    }
    if (!scene) {
      // The first block ID gives an implicit preamble a stable identity.
      newScene(`preamble:${doc.blocks[0].id}`, true);
      warn('implicit-scene', b.id);
    }
    if (b.kind === 2) {
      if (Object.keys(annotation).length) fail('Annotate role rates via roleWordsPerMinute');
      take = undefined; speed = 'normal';
      if (text.trim()) {
        take = {id: b.id, sceneId: scene.id, roleId: b.role ?? null, number: ++number};
        takes.push(take);
        if (!b.role) warn('missing-role-id', b.id);
        if (previousRole && previousRole !== b.role && c.roleGap) emit(b, 'transition', exact(c.roleGap),
          {mode: 'sequence'}, {evidence: ['role-gap']});
        previousRole = b.role;
      }
      continue;
    }
    if (!text.trim() && !Object.keys(annotation).length) continue;
    if (b.kind === 3) {
      if (!take) warn('orphan-dialogue', b.id);
      // Parenthetical speech is retained. Only square-bracket directives are removed.
      const parts = text.split(/(\[[^\[\]]*\])/u).filter(Boolean);
      const isDirective = p => /^\[[^\[\]]*\]$/u.test(p);
      if ((annotation.duration !== undefined || annotation.placement !== undefined) && parts.some(isDirective))
        fail('Dialogue duration/placement annotations require a block without inline directives');
      if (!parts.length && annotation.duration !== undefined) parts.push('');
      if (annotation.placement?.mode === 'scene') fail('Dialogue cannot span the scene as a bed');
      let first = true;
      for (const part of parts) {
        if (isDirective(part)) {
          const parsed = cue(part.slice(1, -1));
          if (parsed?.kind === 'speed') speed = parsed.speed;
          else if (parsed?.kind === 'pause') {
            emit(b, 'pause', parsed.duration ?? unknown(c.unknownPause), {mode: 'sequence'},
              {takeId: take?.id, evidence: [parsed.duration ? 'explicit-pause' : 'unknown-pause']});
            if (!parsed.duration) warn('unknown-duration', b.id);
          } else {
            warn('unrecognized-inline-direction', b.id);
            emit(b, 'action', unknown(0), {mode: 'sequence'},
              {takeId: take?.id, evidence: ['unresolved-direction']});
          }
          continue;
        }
        if (!part.trim() && annotation.duration === undefined) continue;
        const roleRate = Object.hasOwn(a.roleWordsPerMinute, take?.roleId) ? a.roleWordsPerMinute[take.roleId] : undefined;
        const baseRate = annotation.wordsPerMinute ?? roleRate ?? c.wordsPerMinute;
        const rate = baseRate * (speed === 'langsam' ? c.slowFactor : speed === 'schnell' ? c.fastFactor : 1);
        const speech = estimateSpeech(part, rate, c);
        emit(b, 'dialogue', annotation.duration === undefined ? speech.duration : span(annotation.duration),
          first ? (annotation.placement ?? {mode: 'sequence'}) : {mode: 'sequence'},
          {takeId: take?.id, roleId: take?.roleId ?? undefined, words: speech.words,
            wordsPerMinute: rate, evidence: [annotation.duration === undefined ? 'word-model' : 'annotation-duration']});
        first = false;
      }
      continue;
    }
    if (annotation.wordsPerMinute !== undefined) fail('Speech rate annotation requires dialogue');
    if ([4, 10].includes(b.kind)) {
      const parsed = cue(text);
      if (parsed?.kind === 'speed') {
        if (Object.keys(annotation).length) fail('Speed cue cannot carry event annotations');
        speed = parsed.speed;
        if (!take) warn('speed-without-take', b.id);
      } else if (parsed?.kind === 'pause' || annotation.duration !== undefined) {
        const duration = annotation.duration !== undefined ? span(annotation.duration) : parsed?.duration;
        emit(b, 'pause', duration ?? unknown(c.unknownPause), annotation.placement ?? {mode: 'sequence'},
          {takeId: take?.id, evidence: [duration ? 'explicit-pause' : 'unknown-pause']});
        if (!duration) warn('unknown-duration', b.id);
      } else {
        if (annotation.placement) fail('Unresolved direction requires a duration annotation');
        warn('unresolved-direction', b.id);
        emit(b, 'action', unknown(0), {mode: 'sequence'},
          {takeId: take?.id, evidence: ['unresolved-direction']});
      }
      continue;
    }
    if (b.kind === 9) {
      if (Object.keys(annotation).length) fail('Notes cannot carry timing annotations');
      continue;
    }
    const kind = ({1: 'action', 5: 'atmosphere', 6: 'sfx', 7: 'music', 8: 'transition'})[b.kind];
    const matches = [...text.matchAll(/\[Dauer\s*:\s*([^\]]+)\]/giu)];
    let duration = annotation.duration === undefined ? undefined : span(annotation.duration);
    if (!duration && matches.length === 1) duration = time(matches[0][1]);
    if (matches.length > 1 || (matches.length === 1 && !time(matches[0][1]))) warn('ambiguous-duration-cue', b.id);
    const solo = /\[solo\]/iu.test(text), parallel = /\[parallel\]/iu.test(text);
    if (solo && parallel && !annotation.placement) fail('Conflicting placement cues');
    const mode = annotation.placement?.mode ?? (solo ? 'sequence' : parallel ? 'parallel' :
      ['atmosphere', 'music'].includes(kind) && !duration ? 'scene' :
      ['atmosphere', 'music', 'sfx'].includes(kind) ? 'parallel' : 'sequence');
    const placement = annotation.placement ?? {mode};
    if (mode === 'scene' && duration) fail('Scene beds cannot also have an independent duration');
    if (!annotation.placement && !solo && !parallel) warn('assumed-placement', b.id);
    if (!duration && mode !== 'scene') {
      duration = unknown(kind === 'music' ? c.unknownMusic : kind === 'atmosphere' ? c.unknownAtmosphere :
        kind === 'sfx' ? c.unknownSound : c.unknownAction);
      warn('unknown-duration', b.id);
    }
    if (mode === 'scene') bedDiagnostics.set(b.id, warn('assumed-scene-bed', b.id));
    emit(b, kind, mode === 'scene' ? null : duration, placement,
      {evidence: [annotation.duration !== undefined ? 'annotation-duration' : duration && matches.length ? 'explicit-duration' : 'prior']});
  }
  // A scene consisting solely of implicitly inferred beds is an independent
  // acoustic passage, not a zero-second scene. Preserve explicitly requested beds.
  for (const s of scenes) {
    if (s.events.some(e => e.placement.mode !== 'scene' && e.kind !== 'transition')) continue;
    for (const e of s.events) {
      const annotation = Object.hasOwn(a.blocks, e.sourceBlockId) ? a.blocks[e.sourceBlockId] : undefined;
      if (e.placement.mode !== 'scene' || annotation?.placement) continue;
      e.placement = {mode: 'parallel'};
      e.duration = unknown(e.kind === 'music' ? c.unknownMusic : c.unknownAtmosphere);
      e.evidence = ['standalone-passage-prior'];
      bedDiagnostics.get(e.sourceBlockId).code = 'assumed-standalone-passage';
      warn('unknown-duration', e.sourceBlockId);
    }
  }
  return {schemaVersion: 1, modelVersion: MODEL_VERSION, config: c, scenes, takes, diagnostics};
}

/** Schedule a normalized event graph. Anchors must precede the event in the same scene.
 * A parallel event does not advance the sequence cursor; its tail still extends the scene.
 * Scene beds stretch to scene end without extending it. No media or UI dependencies.
 */
export function scheduleTimeline(input) {
  if (!object(input) || input.schemaVersion !== 1 || input.modelVersion !== MODEL_VERSION ||
      !Array.isArray(input.scenes) || !Array.isArray(input.takes) || !Array.isArray(input.diagnostics))
    fail('Invalid normalized timeline');
  const config = configure(input.config);
  if (input.diagnostics.some(d => !object(d) || typeof d.code !== 'string' || typeof d.blockId !== 'string'))
    fail('Invalid diagnostics');
  const scenes = [], events = [], seen = new Set(), sceneIds = new Set();
  let global = zero();
  for (const s of input.scenes) {
    if (!object(s) || typeof s.id !== 'string' || !s.id || sceneIds.has(s.id) || !Array.isArray(s.events))
      fail('Invalid scene');
    sceneIds.add(s.id);
    let cursor = zero(), length = zero();
    const local = [], anchors = new Map(), beds = [];
    for (const e of s.events) {
      if (!object(e) || typeof e.id !== 'string' || !e.id || seen.has(e.id) ||
          !['dialogue', 'pause', 'action', 'atmosphere', 'sfx', 'music', 'transition'].includes(e.kind) ||
          typeof e.trackId !== 'string' || !e.trackId || typeof e.sourceBlockId !== 'string' || !e.sourceBlockId ||
          !Array.isArray(e.evidence) || e.evidence.some(v => typeof v !== 'string') ||
          (e.takeId !== undefined && (typeof e.takeId !== 'string' || !e.takeId)) ||
          (e.roleId !== undefined && (typeof e.roleId !== 'string' || !e.roleId)) ||
          (e.wordsPerMinute !== undefined && (!finite(e.wordsPerMinute) || !e.wordsPerMinute)) ||
          !Number.isInteger(e.words) || e.words < 0)
        fail('Invalid event');
      seen.add(e.id); validatePlacement(e.placement);
      if (e.placement.mode === 'scene') {
        if (e.duration !== null) fail('Scene bed duration must be null');
        beds.push(e); continue;
      }
      const duration = span(e.duration);
      let start = cursor;
      if (e.placement.anchorId) {
        const anchor = anchors.get(e.placement.anchorId);
        if (!anchor) fail('Unknown, forward, cross-scene or scene-bed anchor');
        start = e.placement.edge === 'end' ? anchor.end : anchor.start;
        if (e.placement.mode === 'sequence') start = max(start, cursor);
      }
      start = add(start, exact(e.placement.offset ?? 0));
      const end = add(start, duration);
      const scheduled = {...e, sceneId: s.id, duration, start, end};
      anchors.set(e.id, scheduled);
      local.push(scheduled); length = max(length, end);
      if (e.placement.mode === 'sequence') cursor = max(cursor, end);
    }
    for (const bed of beds) local.push({...bed, sceneId: s.id, start: zero(), end: length, duration: length});
    for (const e of local) events.push({...e, start: add(global, e.start), end: add(global, e.end)});
    scenes.push({id: s.id, implicit: !!s.implicit, start: global, duration: length, end: add(global, length),
      words: local.reduce((n, e) => n + e.words, 0), eventIds: local.map(e => e.id)});
    global = add(global, length);
  }
  const takeIds = new Set(), byTake = new Map();
  for (const e of events) {
    if (e.takeId === undefined) continue;
    if (!byTake.has(e.takeId)) byTake.set(e.takeId, []);
    byTake.get(e.takeId).push(e);
  }
  const takes = input.takes.map(t => {
    if (!object(t) || typeof t.id !== 'string' || !t.id || takeIds.has(t.id) || !sceneIds.has(t.sceneId) ||
        !Number.isInteger(t.number) || t.number < 1 ||
        !(t.roleId === null || (typeof t.roleId === 'string' && t.roleId)))
      fail('Invalid take');
    takeIds.add(t.id);
    const own = byTake.get(t.id) ?? [];
    if (own.some(e => e.sceneId !== t.sceneId)) fail('Event and take scenes differ');
    const start = own.length ? own.map(e => e.start).reduce(min) : null;
    const end = own.length ? own.map(e => e.end).reduce(max) : null;
    // Conservative interval subtraction: correlated start/end uncertainty is not assumed independent.
    const elapsed = own.length === 1 ? own[0].duration : own.length ? {
      low: end.low === start.low && end.estimate === start.estimate && end.high === start.high ? 0 :
        Math.max(0, end.low - (start.high ?? end.low)),
      estimate: end.estimate - start.estimate,
      high: end.high === null ? null : Math.max(0, end.high - start.low),
    } : zero();
    return {...t, start, end, duration: elapsed, words: own.reduce((n, e) => n + e.words, 0),
      speechDuration: sum(own.filter(e => e.kind === 'dialogue').map(e => e.duration)),
      eventIds: own.map(e => e.id)};
  });
  if (events.some(e => e.takeId !== undefined && !takeIds.has(e.takeId))) fail('Unknown event take');
  const unresolvedDirections = input.diagnostics.filter(d =>
    ['unresolved-direction', 'unrecognized-inline-direction'].includes(d.code)).length;
  const output = {schemaVersion: 1, modelVersion: MODEL_VERSION, config,
    total: global, words: events.reduce((n, e) => n + e.words, 0),
    speechDuration: sum(events.filter(e => e.kind === 'dialogue').map(e => e.duration)),
    scenes, takes, events, diagnostics: input.diagnostics.map(d => ({...d})),
    coverage: {unresolvedDirections,
      unknownDurations: events.filter(e => e.placement.mode !== 'scene' && e.duration.high === null).length,
      assumedPlacements: input.diagnostics.filter(d => d.code === 'assumed-placement').length},
    calibrated: false};
  // Unresolved directions could require additional performance time. Their unknown
  // contribution must not be hidden behind a finite upper production estimate.
  if (unresolvedDirections) output.total = {...global, high: null};
  // Reject overflow rather than serializing non-finite times as misleading JSON nulls.
  for (const timing of [output.total, output.speechDuration,
    ...events.flatMap(e => [e.start, e.end, e.duration]),
    ...takes.flatMap(t => [t.start, t.end, t.duration]).filter(Boolean)]) span(timing);
  return output;
}

export function analyze(doc, options) {
  return scheduleTimeline(normalizeDocument(doc, options));
}
