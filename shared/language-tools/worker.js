// Optional dedicated module worker; it is not connected to the production editor.
import {DictionaryStore, SpellChecker, SynonymIndex, findAll, planReplacement} from './index.js';
import {createHunspellEngine} from './hunspell.js';
let engine, checker, synonyms, dictionaries, enabled = true;
// Serialize requests so initialization/disposal cannot race a check.
let queue = Promise.resolve();
self.onmessage = ({data}) => {
  queue = queue.then(async () => {
    try {
      let result;
      if (data.op === 'init') {
        const moduleURL = new URL(data.moduleURL,self.location.href);
        if (moduleURL.origin !== self.location.origin) throw Error('Local module required');
        engine?.dispose(); engine = undefined; checker = undefined; synonyms = undefined;
        engine = await createHunspellEngine({aff:data.aff,dic:data.dic,moduleURL:moduleURL.href});
        dictionaries = new DictionaryStore();
        for (const dictionary of data.dictionaries ?? []) dictionaries.importDictionary(dictionary);
        enabled = data.enabled ?? true;
        checker = new SpellChecker({engine,dictionaries,dictionaryIds:data.dictionaryIds ?? [],enabled});
        if (data.thesaurusText) synonyms = new SynonymIndex(data.thesaurusText,{version:data.thesaurusVersion});
        result = {ready:true,engineId:engine.id};
      } else {
        if (!checker) throw Error('Initialize first');
        switch (data.op) {
          case 'check': result = checker.checkDocument(data.document,{documentId:data.documentId,revision:data.revision}); break;
          case 'suggest': result = checker.suggestions(data.word,data.limit); break;
          case 'synonyms': result = synonyms?.lookup(data.word,{...data.options,engine,enabled:enabled && data.options?.enabled !== false}) ?? null; break;
          case 'search': result = findAll(data.document,data.query,{...data.options,enabled:enabled && data.options?.enabled !== false}); break;
          case 'plan': result = planReplacement(data.document,data.query,data.replacement,{...data.options,enabled:enabled && data.options?.enabled !== false}); break;
          case 'ignoreOnce': checker.ignoreOnce(data.issue); result = true; break;
          case 'ignoreDocumentWord': checker.ignoreDocumentWord(data.documentId,data.word,data.options); result = true; break;
          case 'clearIgnores': checker.clearIgnores(data.documentId); result = true; break;
          case 'dictionaryIds': checker.setDictionaryIds(data.dictionaryIds); result = true; break;
          case 'createDictionary': result = dictionaries.create(data.dictionary); break;
          case 'importDictionary': result = dictionaries.importDictionary(data.dictionary,data.options); break;
          case 'addWord': result = dictionaries.addWord(data.dictionaryId,data.word,data.options); break;
          case 'removeWord': result = dictionaries.removeWord(data.dictionaryId,data.word,data.options); break;
          case 'exportDictionary': result = dictionaries.exportDictionary(data.dictionaryId); break;
          case 'enabled': checker.setEnabled(data.enabled); enabled = data.enabled; result = true; break;
          case 'forget': checker.forgetDocument(data.documentId); result = true; break;
          default: throw Error('Unknown language operation');
        }
      }
      self.postMessage({id:data.id,revision:data.revision,ok:true,result});
    } catch {
      // Do not leak original script/dictionary text through an exception or log.
      self.postMessage({id:data?.id,revision:data?.revision,ok:false,error:'language-operation-failed'});
    }
  });
};
