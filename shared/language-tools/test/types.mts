import {DictionaryStore,SpellChecker,SynonymIndex,findAll,planReplacement,applyReplacementPlan,type ScriptDocument,type SpellingIssue} from '../index.js';
import {createHunspellEngine} from '../hunspell.js';
const document:ScriptDocument={format:'stromscript',version:2,blocks:[{id:'scene',kind:0,runs:[]}]};
async function example(aff:Uint8Array,dic:Uint8Array,thesaurusText:string) {
  const engine=await createHunspellEngine({aff,dic});
  const store=new DictionaryStore();store.create({id:'ith',scope:'series'});store.addWord('ith','Ythral');
  const checker=new SpellChecker({engine,dictionaries:store,dictionaryIds:['ith']});
  const result=checker.checkDocument(document,{documentId:'local',revision:'r1'});
  const issue:SpellingIssue|undefined=result.issues[0];if(issue)checker.ignoreOnce(issue);
  new SynonymIndex(thesaurusText,{version:'snapshot'}).lookup('Bank',{engine});
  findAll(document,'Wald',{sceneIds:['scene'],kinds:[3]});
  const changed:ScriptDocument=applyReplacementPlan(document,planReplacement(document,'Wald','Hof'));
  engine.dispose();return changed;
}
void example;
