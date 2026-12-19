// Hörspieltempo projection (`hoerspieltempo/1`) for the normal runtime display.
//
// The frozen core (`runtime-analysis/1`, index.js) stays byte-identical and
// remains the comparison baseline. This layer re-times its result:
//
//   scene duration = spoken words * 60 / wordsPerMinute
//                  + explicit sequential durations ([Dauer: …], "(Pause: 5 Sek.)")
//
// The default tempo of 122 words per minute is an all-inclusive production
// tempo: speech, pauses, transitions, intro music and atmospheres between the
// spoken words are contained in it. It was derived from two finished productions
// of the main user (GARWINDEL 11 151 words / 92:25, CALVARIA 13 925 words /
// 113:20, each measured up to the last spoken line before "THE END"). Cross-check:
// calibrating on one predicted the other within 1.8 %. Two productions are a
// small basis; the bands below are assumptions, not validated intervals.
//
// A standalone line "THE END", "ENDE", "CREDITS" or "ABSPANN" ends the story.
// Later scenes (post-credit scenes) are timed after the story end, flagged as
// `afterStory`, and excluded from `total`.

export const TEMPO_MODEL_VERSION = 'hoerspieltempo/1';
export const DEFAULT_TEMPO = Object.freeze({
  wordsPerMinute: 122,
  totalUncertainty: 0.03,
  sceneUncertainty: 0.10,
});

const END_MARKER = /^(?:the\s+end|ende|credits|abspann)[.!]?$/iu;
const EXPLICIT = new Set(['explicit-pause', 'explicit-duration', 'annotation-duration']);

function blockText(block) {
  return block.runs.map(run => run[0]).join('').trim();
}

/** Index of the first standalone end marker that is not spoken text. */
export function storyEndBlock(document) {
  return document.blocks.findIndex(block => block.kind !== 2 && block.kind !== 3 && END_MARKER.test(blockText(block)));
}

const span = (estimate, uncertainty) => ({
  low: estimate * (1 - uncertainty), estimate, high: estimate * (1 + uncertainty),
});

/** Re-time a frozen-core result. Pure; returns a new object, input untouched. */
export function applyTempo(document, timeline, options = {}) {
  const config = { ...DEFAULT_TEMPO, ...options };
  if (!(config.wordsPerMinute > 0) || !Number.isFinite(config.wordsPerMinute)) throw new RangeError('Positive wordsPerMinute required');
  const endIndex = storyEndBlock(document);
  // Scene owning the end marker: every later scene follows the story.
  let endSceneId;
  if (endIndex >= 0) {
    endSceneId = `preamble:${document.blocks[0].id}`;
    for (let i = endIndex; i >= 0; i--) if (document.blocks[i].kind === 0) { endSceneId = document.blocks[i].id; break; }
  }
  const endSceneIndex = endSceneId === undefined ? -1 : timeline.scenes.findIndex(scene => scene.id === endSceneId);
  const events = new Map();
  for (const event of timeline.events) {
    let list = events.get(event.sceneId);
    if (!list) events.set(event.sceneId, list = []);
    list.push(event);
  }
  let cursor = 0, storySeconds = null, open = false, storyOpen = false;
  const mapping = new Map();
  // Cumulative bands; an unknown upper bound (kept sound-only scene) stays unknown.
  const band = estimate => ({ ...span(estimate, config.totalUncertainty), ...(open ? { high: null } : {}) });
  const scenes = timeline.scenes.map((scene, index) => {
    const own = events.get(scene.id) ?? [];
    const explicit = own.filter(event => event.placement?.mode === 'sequence' && event.evidence?.some(e => EXPLICIT.has(e)) && event.kind !== 'dialogue')
      .reduce((sum, event) => sum + (event.duration?.estimate ?? 0), 0);
    const spoken = scene.words * 60 / config.wordsPerMinute;
    const oldDuration = scene.duration.estimate;
    // A scene without words or explicit times keeps the core's sound estimate.
    const timed = spoken + explicit > 0;
    const duration = timed ? spoken + explicit : oldDuration;
    const factor = oldDuration > 0 ? duration / oldDuration : 0;
    const start = cursor, startBand = band(start);
    mapping.set(scene.id, { oldStart: scene.start.estimate, start, factor });
    cursor += duration;
    if (!timed && scene.duration.high === null) open = true;
    const afterStory = endSceneIndex >= 0 && index > endSceneIndex;
    if (!afterStory) storyOpen = open;
    if (index === endSceneIndex) storySeconds = cursor;
    return { ...scene, start: startBand, duration: timed ? span(duration, config.sceneUncertainty) : { ...scene.duration },
      end: band(cursor), ...(afterStory ? { afterStory: true } : {}) };
  });
  const remap = (value, map) => value == null ? value : {
    low: map.start + (value.low - map.oldStart) * map.factor,
    estimate: map.start + (value.estimate - map.oldStart) * map.factor,
    high: value.high === null ? null : map.start + (value.high - map.oldStart) * map.factor,
  };
  const rescale = (value, factor) => value == null ? value : {
    low: value.low * factor, estimate: value.estimate * factor, high: value.high === null ? null : value.high * factor,
  };
  const retime = item => {
    const map = mapping.get(item.sceneId);
    if (!map) return item;
    return { ...item, start: remap(item.start, map), end: remap(item.end, map), duration: rescale(item.duration, map.factor) };
  };
  const story = storySeconds ?? cursor;
  const after = cursor - story;
  return {
    ...timeline,
    modelVersion: TEMPO_MODEL_VERSION,
    coreModelVersion: timeline.modelVersion,
    tempo: { wordsPerMinute: config.wordsPerMinute, basis: 'GARWINDEL und CALVARIA, je bis zum letzten Satz vor THE END',
      storyEndBlockId: endIndex >= 0 ? document.blocks[endIndex].id : null },
    calibrated: false,
    total: { ...span(story, config.totalUncertainty), ...(storyOpen ? { high: null } : {}) },
    afterStory: after > 0 ? { seconds: after, sceneIds: scenes.filter(scene => scene.afterStory).map(scene => scene.id) } : null,
    scenes,
    events: timeline.events.map(retime),
    takes: timeline.takes.map(retime),
  };
}
