export const textOf = block => block.runs.map(run => run[0]).join('');
export const fold = word => word.normalize('NFC').toLocaleLowerCase('de');
export const fail = message => { throw new TypeError(message); };
export const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);

export function validateDocument(document) {
  if (!isObject(document) || document.format !== 'stromscript' || ![1, 2].includes(document.version) ||
      !Array.isArray(document.blocks) || !document.blocks.length || document.blocks.length > 100000)
    fail('Expected Stromscript document version 1 or 2');
  const ids = new Set();
  for (const b of document.blocks) {
    if (!isObject(b) || typeof b.id !== 'string' || !b.id || ids.has(b.id) ||
        !Number.isInteger(b.kind) || b.kind < 0 || b.kind > 10 || !Array.isArray(b.runs) ||
        b.runs.some(r => !Array.isArray(r) || ![3, 4].includes(r.length) || typeof r[0] !== 'string' ||
          r.slice(1).some(v => typeof v !== 'boolean') || /[\r\n\u2029]/u.test(r[0])) ||
        (b.role !== undefined && (typeof b.role !== 'string' || !b.role))) fail('Invalid document block');
    ids.add(b.id);
  }
  return document;
}

/** Offsets are UTF-16 code units, directly usable by Qt and browser editors. */
export function tokenize(text) {
  if (typeof text !== 'string') fail('Expected text');
  const expression = /[\p{L}\p{N}][\p{L}\p{M}\p{N}]*(?:['’\-][\p{L}\p{N}][\p{L}\p{M}\p{N}]*)*/gu;
  return Array.from(text.matchAll(expression), m => ({word: m[0], from: m.index, to: m.index + m[0].length}));
}

export function documentContext(document) {
  validateDocument(document);
  let sceneId = null, activeRole = null;
  const known = new Set(), blocks = [];
  const addName = name => {
    if (typeof name !== 'string') return;
    for (const token of tokenize(name)) known.add(fold(token.word));
  };
  for (const role of Object.values(document.project?.roles ?? {})) addName(role?.name);
  for (const [index, block] of document.blocks.entries()) {
    const text = textOf(block);
    if (block.kind === 0) {
      sceneId = block.id; activeRole = null;
      addName(text.replace(/^(?:INT\.\/EXT\.|INT\.|EXT\.)\s*/iu, '').split(/\s+[-–—]\s+/u)[0]);
    }
    if (block.kind === 2) {
      activeRole = text.trim() ? block.role ?? null : null;
      if (text.trim()) addName(text);
    }
    blocks.push({block, index, text, sceneId,
      roleId: [2, 3, 4].includes(block.kind) ? activeRole : null});
  }
  return {blocks, known, entityVersion: JSON.stringify([...known].sort())};
}

export function validateWord(word) {
  if (typeof word !== 'string' || !word.trim() || word !== word.trim() || word.length > 128 ||
      /[\s\p{Cc}]/u.test(word)) fail('Invalid dictionary word');
  return word.normalize('NFC');
}
