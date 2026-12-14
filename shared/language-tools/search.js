import {documentContext, textOf, validateDocument, fail} from './document.js';

const escape = text => text.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const wordCharacter = char => char !== '' && /[\p{L}\p{M}\p{N}_'’\-]/u.test(char);
function before(text, offset) {
  if (!offset) return '';
  const last = text.charCodeAt(offset-1);
  return String.fromCodePoint(text.codePointAt(last >= 0xDC00 && last <= 0xDFFF && offset > 1 ? offset-2 : offset-1));
}
const after = (text, offset) => offset < text.length ? String.fromCodePoint(text.codePointAt(offset)) : '';
function filters(options) {
  for (const key of Object.keys(options)) if (!['caseSensitive','wholeWords','regex','kinds','roleIds','sceneIds','enabled','maxMatches'].includes(key))
    fail('Unknown search option');
  for (const key of ['caseSensitive','wholeWords','regex','enabled']) if (options[key] !== undefined && typeof options[key] !== 'boolean')
    fail('Invalid search option');
  for (const key of ['kinds','roleIds','sceneIds']) if (options[key] !== undefined && (!Array.isArray(options[key]) ||
    options[key].some(value => key === 'kinds' ? !Number.isInteger(value) || value < 0 || value > 10 : typeof value !== 'string' || !value)))
    fail('Invalid search filter');
  if (options.maxMatches !== undefined && (!Number.isInteger(options.maxMatches) || options.maxMatches < 1 || options.maxMatches > 100000))
    fail('Invalid search match limit');
}

export function findAll(document, query, options = {}) {
  filters(options);
  const context = documentContext(document), matches = [];
  if (typeof query !== 'string' || !query || query.length > 2000) fail('Expected bounded nonempty search query');
  if (options.enabled === false) return matches;
  const expression = new RegExp(options.regex ? query : escape(query), `gu${options.caseSensitive ? '' : 'i'}`);
  const maxMatches = options.maxMatches ?? 100000;
  for (const {block,index,text,roleId,sceneId} of context.blocks) {
    if (options.kinds && !options.kinds.includes(block.kind) || options.roleIds && !options.roleIds.includes(roleId) ||
        options.sceneIds && !options.sceneIds.includes(sceneId)) continue;
    expression.lastIndex = 0;
    let m;
    while ((m = expression.exec(text))) {
      const from = m.index, to = from + m[0].length;
      if (!options.wholeWords || !wordCharacter(before(text,from)) && !wordCharacter(after(text,to))) {
        if (matches.length >= maxMatches) throw new RangeError('Search match limit exceeded');
        matches.push({blockId:block.id,blockIndex:index,kind:block.kind,roleId,sceneId,from,to,text:m[0],
          captures:m.slice(1),groups:m.groups ? {...m.groups} : null});
      }
      if (!m[0].length) {
        if (expression.lastIndex >= text.length) break;
        expression.lastIndex += String.fromCodePoint(text.codePointAt(expression.lastIndex)).length;
      }
    }
  }
  return matches;
}

export function navigateMatch(matches, {blockIndex,offset}, {direction = 'forward',wrap = true} = {}) {
  if (!['forward','backward'].includes(direction) || typeof wrap !== 'boolean' ||
      !Number.isInteger(blockIndex) || blockIndex < 0 || !Number.isInteger(offset) || offset < 0) fail('Invalid search cursor');
  const ordered = direction === 'forward' ? matches : [...matches].reverse();
  const found = ordered.find(m => direction === 'forward' ? m.blockIndex > blockIndex || m.blockIndex === blockIndex && m.from >= offset :
    m.blockIndex < blockIndex || m.blockIndex === blockIndex && m.to <= offset);
  return {match:found ?? (wrap ? ordered[0] ?? null : null),wrapped:!found && wrap && ordered.length > 0};
}

function expand(replacement, m) {
  return replacement.replace(/\$(\$|&|\d{1,2}|<[^>]+>)/gu, (original, key) => {
    if (key === '$') return '$';
    if (key === '&') return m.text;
    if (key.startsWith('<')) return m.groups ?
      (Object.hasOwn(m.groups,key.slice(1,-1)) ? m.groups[key.slice(1,-1)] ?? '' : '') : original;
    const number = Number(key);
    if (number >= 1 && number <= m.captures.length) return m.captures[number-1] ?? '';
    const first = Number(key[0]);
    if (key.length === 2 && first >= 1 && first <= m.captures.length) return (m.captures[first-1] ?? '')+key[1];
    return original;
  });
}

/** Applying a reviewable replacement plan is a separate, explicit operation. */
export function planReplacement(document, query, replacement, {selection, ...options} = {}) {
  if (typeof replacement !== 'string' || /[\r\n\u2029]/u.test(replacement)) fail('Replacement cannot create paragraphs');
  const matches = findAll(document,query,options);
  if (selection !== undefined && (!selection || typeof selection.blockId !== 'string' ||
      !Number.isInteger(selection.from) || !Number.isInteger(selection.to))) fail('Invalid replacement selection');
  const selected = selection ? matches.filter(m => m.blockId === selection.blockId && m.from === selection.from && m.to === selection.to) : matches;
  if (selection && selected.length !== 1) fail('Selected match is stale or absent');
  const edits = [], skipped = [];
  for (const match of selected) {
    if (match.kind === 2) { skipped.push({...match,reason:'semantic-role-heading'}); continue; }
    const block = document.blocks[match.blockIndex];
    edits.push({...match,expectedText:textOf(block),replacement:options.regex ? expand(replacement,match) : replacement});
  }
  return {schemaVersion:1,edits,skipped};
}

function sliceRuns(runs, from, to) {
  let offset = 0;
  const result = [];
  for (const run of runs) {
    const end = offset + run[0].length;
    const a = Math.max(from,offset), b = Math.min(to,end);
    if (b > a) result.push([run[0].slice(a-offset,b-offset),...run.slice(1)]);
    offset = end;
  }
  return result;
}
function styleAt(runs, position) {
  let offset = 0;
  for (const run of runs) { offset += run[0].length; if (offset > position) return run.slice(1); }
  return runs.at(-1)?.slice(1) ?? [false,false];
}

export function applyReplacementPlan(document, plan) {
  validateDocument(document);
  if (!plan || plan.schemaVersion !== 1 || !Array.isArray(plan.edits) || !Array.isArray(plan.skipped)) fail('Invalid replacement plan');
  const context = documentContext(document), byId = new Map(context.blocks.map(b => [b.block.id,b])), grouped = new Map();
  for (const e of plan.edits) {
    const current = byId.get(e.blockId);
    if (!current || current.block.kind === 2 || current.text !== e.expectedText || current.block.kind !== e.kind ||
        current.roleId !== e.roleId || current.sceneId !== e.sceneId ||
        !Number.isInteger(e.from) || !Number.isInteger(e.to) || e.from < 0 || e.to < e.from || e.to > current.text.length ||
        current.text.slice(e.from,e.to) !== e.text || typeof e.replacement !== 'string' || /[\r\n\u2029]/u.test(e.replacement))
      fail('Stale or protected replacement target');
    if (!grouped.has(e.blockId)) grouped.set(e.blockId,[]);
    grouped.get(e.blockId).push(e);
  }
  for (const edits of grouped.values()) {
    edits.sort((a,b) => b.from-a.from || b.to-a.to);
    for (let i=1;i<edits.length;i++) if (edits[i].to > edits[i-1].from || edits[i].from === edits[i-1].from)
      fail('Overlapping replacement edits');
  }
  const result = structuredClone(document);
  for (const block of result.blocks) {
    for (const e of grouped.get(block.id) ?? []) {
      const length = textOf(block).length;
      block.runs = [...sliceRuns(block.runs,0,e.from),
        ...(e.replacement ? [[e.replacement,...styleAt(block.runs,e.from)]] : []),...sliceRuns(block.runs,e.to,length)];
    }
  }
  return result;
}
