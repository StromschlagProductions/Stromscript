import {fold, isObject, fail, validateWord} from './document.js';

function validate(data) {
  if (!isObject(data) || data.schemaVersion !== 1 || typeof data.id !== 'string' || !data.id || data.id.length > 200 ||
      !['personal', 'project', 'series'].includes(data.scope) || data.locale !== 'de-DE' ||
      typeof data.label !== 'string' || !Number.isSafeInteger(data.revision) || data.revision < 0 ||
      !Array.isArray(data.entries) || data.entries.length > 100000 ||
      Object.keys(data).some(k => !['schemaVersion','id','scope','locale','label','revision','entries'].includes(k)))
    fail('Invalid dictionary schema');
  const seen = new Set();
  for (const e of data.entries) {
    if (!isObject(e) || typeof e.caseSensitive !== 'boolean' ||
        Object.keys(e).some(k => !['word','caseSensitive'].includes(k))) fail('Invalid dictionary entry');
    const word = validateWord(e.word);
    const key = JSON.stringify([e.caseSensitive ? word : fold(word), e.caseSensitive]);
    if (seen.has(key)) fail('Duplicate dictionary entry');
    seen.add(key);
  }
  return data;
}

/** Private JSON sidecars. No persistence or sync occurs inside this class. */
export class DictionaryStore {
  #items = new Map();
  #version = 0;
  get version() { return this.#version; }
  create({id, scope, label = '', locale = 'de-DE'}) {
    return this.importDictionary({schemaVersion:1,id,scope,label,locale,revision:0,entries:[]});
  }
  importDictionary(input, {replace = false, expectedRevision} = {}) {
    const data = validate(typeof input === 'string' ? JSON.parse(input) : structuredClone(input));
    const previous = this.#items.get(data.id);
    if (previous && (!replace || expectedRevision !== previous.data.revision)) fail('Dictionary revision conflict');
    data.entries = data.entries.map(e => ({word:validateWord(e.word),caseSensitive:e.caseSensitive}));
    this.#store(data); return data.id;
  }
  #store(data) {
    const exact = new Set(), folded = new Set();
    for (const e of data.entries) (e.caseSensitive ? exact : folded).add(e.caseSensitive ? e.word : fold(e.word));
    this.#items.set(data.id, {data, exact, folded}); this.#version++;
  }
  #get(id) { return this.#items.get(id) ?? fail('Unknown dictionary ID'); }
  snapshot(id) { return structuredClone(this.#get(id).data); }
  exportDictionary(id) {
    const data = this.snapshot(id);
    data.entries.sort((a,b) => a.word < b.word ? -1 : a.word > b.word ? 1 : Number(a.caseSensitive)-Number(b.caseSensitive));
    return JSON.stringify(data, null, 2);
  }
  addWord(id, word, {caseSensitive = true} = {}) {
    word = validateWord(word);
    if (typeof caseSensitive !== 'boolean') fail('Invalid case policy');
    const data = this.snapshot(id), key = caseSensitive ? word : fold(word);
    if (data.entries.some(e => e.caseSensitive === caseSensitive && (caseSensitive ? e.word : fold(e.word)) === key)) return false;
    data.entries.push({word,caseSensitive}); data.revision++;
    validate(data); this.#store(data); return true;
  }
  removeWord(id, word, {caseSensitive = true} = {}) {
    word = validateWord(word);
    if (typeof caseSensitive !== 'boolean') fail('Invalid case policy');
    const data = this.snapshot(id), key = caseSensitive ? word : fold(word), length = data.entries.length;
    data.entries = data.entries.filter(e => e.caseSensitive !== caseSensitive || (caseSensitive ? e.word : fold(e.word)) !== key);
    if (data.entries.length === length) return false;
    data.revision++; this.#store(data); return true;
  }
  accepts(word, ids) {
    const normalized = word.normalize('NFC'), lower = fold(word);
    // Validate every active reference, even if an earlier dictionary accepts the word.
    const active = ids.map(id => this.#get(id));
    return active.some(item => item.exact.has(normalized) || item.folded.has(lower));
  }
}
