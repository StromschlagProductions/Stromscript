import {fold, fail} from './document.js';

const displayCase = (term, query) => {
  const letters = query.replace(/[^\p{L}]/gu,'');
  if (letters && letters === letters.toLocaleUpperCase('de')) return term.toLocaleUpperCase('de');
  if (/^\p{Lu}/u.test(query)) return term[0]?.toLocaleUpperCase('de') + term.slice(1);
  return term;
};

/** Each OpenThesaurus source line remains a separate sense group. */
export class SynonymIndex {
  #groups = []; #index = new Map(); #source;
  constructor(text, {sourceId = 'openthesaurus', version, license = 'LGPL-2.1-or-later'} = {}) {
    if (typeof text !== 'string' || text.length > 32*1024*1024 || typeof version !== 'string' || !version ||
        typeof sourceId !== 'string' || !sourceId) fail('Expected bounded thesaurus text and source version');
    this.#source = {id:sourceId,version,license};
    const lines = text.replace(/^\uFEFF/u,'').split(/\r?\n/u);
    if (lines.length > 200000) fail('Thesaurus too large');
    for (let i=0;i<lines.length;i++) {
      const line = lines[i].trim();
      if (!line || line.startsWith('#')) continue;
      const terms = line.split(';').map(value => {
        const sourceText = value.trim();
        let text = sourceText, qualifiers = [];
        let suffix;
        while ((suffix = /\s+\(([^()]*)\)$/u.exec(text))) {
          if (!/^(?:Hauptform|Nebenform|ugs\.|geh\.|fachspr\.|fig\.|poetisch|literarisch|veraltet|veraltend|abwertend|salopp|derb|regional|Eigenname|Abkürzung|[\p{L}]+\.)/u.test(suffix[1])) break;
          qualifiers.unshift(suffix[1]); text = text.slice(0,suffix.index).trim();
        }
        if (!text || text.length > 1000) fail('Invalid thesaurus term');
        return {text,sourceText,qualifiers};
      });
      if (terms.length < 2) continue;
      const group = {id:`${sourceId}:${i+1}`,terms};
      const groupIndex = this.#groups.push(group)-1;
      for (const key of new Set(terms.map(t => fold(t.text)))) {
        if (!this.#index.has(key)) this.#index.set(key,[]);
        this.#index.get(key).push(groupIndex);
      }
    }
  }
  get size() { return this.#groups.length; }
  lookup(query, {engine, enabled = true, maxGroups = 12, maxTerms = 20} = {}) {
    if (typeof query !== 'string' || !query.trim() || query.length > 1000 || typeof enabled !== 'boolean' ||
        !Number.isInteger(maxGroups) || maxGroups < 1 || maxGroups > 100 ||
        !Number.isInteger(maxTerms) || maxTerms < 1 || maxTerms > 100) fail('Invalid synonym query');
    query = query.normalize('NFC').trim();
    if (!enabled) return {query,source:{...this.#source},match:'none',groups:[],truncated:false};
    let keys = [fold(query)], match = 'exact';
    let indices = this.#index.get(keys[0]) ?? [];
    if (!indices.length && engine && !/\s/u.test(query) && query.length <= 128 && engine.check(query)) {
      // Compound analyses can expose a fragment (Hörspielskript -> spiel), which
      // must never become a synonym query for the entire compound.
      const analyses = typeof engine.analyze === 'function' ? engine.analyze(query) : [];
      const supported = new Set(analyses.filter(a => !/\bpa:/u.test(a))
        .flatMap(a => [...a.matchAll(/\bst:([^\s]+)/gu)].map(m => fold(m[1]))));
      keys = [...new Set(engine.stems(query).map(fold))].filter(key => supported.has(key) && this.#index.has(key));
      indices = [...new Set(keys.flatMap(key => this.#index.get(key)))]; match = 'stem';
    }
    let truncated = indices.length > maxGroups;
    const groups = indices.slice(0,maxGroups).map(index => {
      const source = this.#groups[index];
      const alternatives = source.terms.filter(t => !keys.includes(fold(t.text)) && fold(t.text) !== fold(query));
      if (alternatives.length > maxTerms) truncated = true;
      const terms = alternatives.slice(0,maxTerms).map(term => {
        let forms = [], inflection = match === 'stem' ? 'unavailable' : 'base';
        if (match === 'stem' && engine && !/\s/u.test(term.text) && term.text.length <= 128 && engine.check(term.text)) {
          forms = [...new Set(engine.generate(term.text,query))].filter(form => form.length <= 128 && !/\s/u.test(form) && engine.check(form));
          if (forms.length) inflection = 'generated';
        }
        return {...term,qualifiers:[...term.qualifiers],display:displayCase(term.text,query),
          forms:forms.map(form => displayCase(form,query)),inflection};
      });
      return {id:source.id,matchedTerms:source.terms.filter(t => keys.includes(fold(t.text))).map(t => t.text),terms};
    });
    return {query,source:{...this.#source},match:indices.length ? match : 'none',groups,truncated};
  }
}
