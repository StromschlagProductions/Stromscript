import {fail} from './document.js';

/** Actual Hunspell, not a homemade approximation. A moduleURL allows unbundled workers. */
export async function createHunspellEngine({aff, dic, moduleURL} = {}) {
  const decode = value => typeof value === 'string' ? value :
    value instanceof Uint8Array ? new TextDecoder('utf-8', {fatal:true}).decode(value) : fail('Expected UTF-8 dictionary');
  const affixes = decode(aff), dictionary = decode(dic);
  if (!/^SET\s+UTF-8\s*$/mu.test(affixes) || !/^\d+\s*$/mu.test(dictionary.split('\n')[0]))
    fail('Expected UTF-8 Hunspell affix and dictionary pair');
  const library = moduleURL ? await import(moduleURL) : await import('hunspell-wasm');
  const hunspell = await library.createHunspellFromStrings(affixes, dictionary);
  let disposed = false;
  const word = input => {
    if (disposed) fail('Spell engine disposed');
    if (typeof input !== 'string' || !input || input.length > 128 || /[\s\p{Cc}]/u.test(input)) fail('Invalid spell token');
    return input.normalize('NFC').replaceAll('’', "'");
  };
  return {
    id:'hunspell-wasm/0.3.0',
    check: input => hunspell.testSpelling(word(input)),
    suggest: (input, limit = 8) => {
      if (!Number.isInteger(limit) || limit < 0 || limit > 32) fail('Invalid suggestion limit');
      return hunspell.getSpellingSuggestions(word(input)).slice(0,limit);
    },
    stems: input => hunspell.stemWord(word(input)),
    analyze: input => hunspell.analyzeWord(word(input)),
    generate: (lemma, example) => hunspell.generateByExample(word(lemma),word(example)),
    dispose() { if (!disposed) { hunspell.dispose(); disposed = true; } },
  };
}
