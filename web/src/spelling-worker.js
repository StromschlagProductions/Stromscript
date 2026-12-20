// Only spelling is loaded: no thesaurus, search, replacement or native paths.
import { createHunspellEngine } from './hunspell.js';
import { SpellChecker } from './spelling.js';
import { DictionaryStore } from './dictionaries.js';
let checker, store, fingerprint = '', previousDocument;
let queue = Promise.resolve();
self.onmessage = ({ data }) => {
  queue = queue.then(async () => {
    try {
      let result;
      if (data.op === 'init') {
        const [aff, dic] = await Promise.all(['de.aff', 'de.dic'].map(async name => {
          const response = await fetch(new URL(name, import.meta.url));
          if (!response.ok) throw Error();
          return response.text();
        }));
        const engine = await createHunspellEngine({ aff, dic, moduleURL: new URL('vendor/dist/Hunspell.js', import.meta.url).href });
        store = new DictionaryStore();
        store.create({ id:'personal', scope:'personal', label:'Persönlich' });
        checker = new SpellChecker({ engine, dictionaries:store, dictionaryIds:['personal'] });
      } else if (!checker) throw Error();
      else if (data.op === 'check') {
        if (previousDocument && previousDocument !== data.documentId) checker.forgetDocument(previousDocument);
        previousDocument = data.documentId;
        const next = JSON.stringify(data.words);
        if (next !== fingerprint) {
          const old = store.snapshot('personal');
          store.importDictionary({ ...old, revision:old.revision+1, entries:data.words.map(word => ({word,caseSensitive:true})) }, {replace:true,expectedRevision:old.revision});
          fingerprint = next;
        }
        result = checker.checkDocument(data.document, { documentId:data.documentId, revision:String(data.revision) });
      } else if (data.op === 'suggest') result = checker.suggestions(data.word);
      else throw Error();
      self.postMessage({ id:data.id, ok:true, result });
    } catch { self.postMessage({ id:data.id, ok:false }); }
  });
};
