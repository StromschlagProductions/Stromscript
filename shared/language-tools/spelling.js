import {documentContext, tokenize, fold, fail, validateWord} from './document.js';
import {DictionaryStore} from './dictionaries.js';

const DEFAULT_KINDS = [0,1,2,3,4,5,6,7,8,10];
export class SpellChecker {
  #engine; #store; #ids; #enabled; #kinds; #documents = new Map(); #wordCache = new Map();
  #documentIgnores = new Map(); #once = new Set(); #generation = 0;
  constructor({engine, dictionaries = new DictionaryStore(), dictionaryIds = [], enabled = true, kinds = DEFAULT_KINDS} = {}) {
    if (!engine || typeof engine.check !== 'function' || typeof engine.suggest !== 'function' ||
        !(dictionaries instanceof DictionaryStore) || typeof enabled !== 'boolean' || !Array.isArray(dictionaryIds) ||
        !Array.isArray(kinds) || kinds.some(k => !Number.isInteger(k) || k < 0 || k > 10)) fail('Invalid spell checker options');
    dictionaries.accepts('', dictionaryIds);
    this.#engine = engine; this.#store = dictionaries; this.#ids = [...dictionaryIds];
    this.#enabled = enabled; this.#kinds = new Set(kinds);
  }
  setEnabled(value) { if (typeof value !== 'boolean') fail('Expected boolean'); this.#enabled = value; }
  setDictionaryIds(ids) {
    if (!Array.isArray(ids)) fail('Expected dictionary IDs');
    this.#store.accepts('', ids); this.#ids = [...ids];
    for (const state of this.#documents.values()) state.context = null;
  }
  ignoreDocumentWord(documentId, word, {caseSensitive = true} = {}) {
    word = validateWord(word);
    if (typeof documentId !== 'string' || !documentId || typeof caseSensitive !== 'boolean') fail('Invalid ignore scope');
    if (!this.#documentIgnores.has(documentId)) this.#documentIgnores.set(documentId,new Set());
    this.#documentIgnores.get(documentId).add(JSON.stringify([caseSensitive, caseSensitive ? word : fold(word)]));
    const state = this.#documents.get(documentId); if (state) state.context = null;
  }
  ignoreOnce(issue) {
    const state = this.#documents.get(issue?.documentId), cached = state?.blocks.get(issue?.blockId);
    if (!cached || !cached.issues.some(i => i.occurrenceId === issue.occurrenceId)) fail('Stale spelling occurrence');
    this.#once.add(issue.occurrenceId);
  }
  clearIgnores(documentId) {
    this.#documentIgnores.delete(documentId);
    const state = this.#documents.get(documentId);
    if (state) { for (const b of state.blocks.values()) for (const i of b.issues) this.#once.delete(i.occurrenceId); state.context = null; }
  }
  forgetDocument(documentId) {
    this.clearIgnores(documentId); this.#documents.delete(documentId); this.#wordCache.clear();
  }
  checkDocument(document, {documentId, revision = ''} = {}) {
    if (typeof documentId !== 'string' || !documentId || typeof revision !== 'string') fail('Expected document identity and revision');
    const stats = {checkedBlocks:0,reusedBlocks:0,checkedTokens:0,engineCalls:0};
    const context = documentContext(document), issues = [], diagnostics = [];
    if (!this.#enabled) return {documentId,revision,issues,diagnostics,stats,enabled:false};
    const contextKey = JSON.stringify([context.entityVersion,this.#store.version,this.#ids]);
    let state = this.#documents.get(documentId);
    if (!state) { state = {context:null,blocks:new Map()}; this.#documents.set(documentId,state); }
    const sameContext = state.context === contextKey, next = new Map();
    const ignored = this.#documentIgnores.get(documentId) ?? new Set();
    for (const {block,index,text,sceneId,roleId} of context.blocks) {
      const previous = state.blocks.get(block.id);
      let cached;
      if (sameContext && previous && previous.text === text && previous.kind === block.kind) {
        cached = previous; stats.reusedBlocks++;
      } else {
        const version = previous?.text === text ? previous.version : ++this.#generation;
        cached = {text,kind:block.kind,version,issues:[],diagnostics:[]}; stats.checkedBlocks++;
        if (this.#kinds.has(block.kind)) {
          const prefix = block.kind === 0 ? /^(?:INT\.\/EXT\.|INT\.|EXT\.)\s*/iu.exec(text)?.[0].length ?? 0 : 0;
          for (const token of tokenize(text)) {
            const normalized = token.word.normalize('NFC');
            stats.checkedTokens++;
            if (token.to <= prefix || /^\p{N}+$/u.test(normalized) || context.known.has(fold(normalized)) ||
                ignored.has(JSON.stringify([true,normalized])) || ignored.has(JSON.stringify([false,fold(normalized)])) ||
                this.#store.accepts(normalized,this.#ids)) continue;
            if (normalized.length > 128) {
              cached.diagnostics.push({code:'token-too-long',blockId:block.id,from:token.from,to:token.to}); continue;
            }
            let correct = this.#wordCache.get(normalized);
            if (correct === undefined) {
              correct = this.#engine.check(normalized); stats.engineCalls++;
              if (this.#wordCache.size >= 20000) this.#wordCache.delete(this.#wordCache.keys().next().value);
              this.#wordCache.set(normalized,correct);
            }
            if (!correct) cached.issues.push({...token,documentId,blockId:block.id,
              occurrenceId:JSON.stringify([documentId,block.id,version,token.from,token.to,token.word])});
          }
        }
      }
      next.set(block.id,cached);
      for (const issue of cached.issues) if (!this.#once.has(issue.occurrenceId)) issues.push({...issue,blockIndex:index,kind:block.kind,sceneId,roleId});
      diagnostics.push(...cached.diagnostics);
    }
    // Drop obsolete one-occurrence ignores when their block text changed or was removed.
    for (const cached of state.blocks.values()) {
      if (next.get(cached.issues[0]?.blockId)?.version === cached.version) continue;
      for (const issue of cached.issues) this.#once.delete(issue.occurrenceId);
    }
    state.blocks = next; state.context = contextKey;
    return {documentId,revision,issues,diagnostics,stats,enabled:true};
  }
  suggestions(word, limit = 8) {
    if (!this.#enabled) return [];
    if (!Number.isInteger(limit) || limit < 0 || limit > 32) fail('Invalid suggestion limit');
    return this.#engine.suggest(validateWord(word),limit);
  }
}
