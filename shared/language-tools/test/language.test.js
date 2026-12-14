import {test,after} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import dictionary from 'dictionary-de';
import {createHunspellEngine} from '../hunspell.js';
import {DictionaryStore,SpellChecker,SynonymIndex,tokenize,textOf,findAll,navigateMatch,planReplacement,applyReplacementPlan} from '../index.js';

let networkCalls = 0;
const originalFetch = globalThis.fetch;
globalThis.fetch = () => { networkCalls++; throw Error('Offline test'); };
let engine;
try { engine = await createHunspellEngine({aff:readFileSync(new URL('../generated/de.aff',import.meta.url)),dic:dictionary.dic}); } finally { globalThis.fetch = originalFetch; }
after(() => engine.dispose());
const manifest = JSON.parse(readFileSync(new URL('../data/manifest.json',import.meta.url)));
const thesaurusText = gunzipSync(readFileSync(new URL('../data/openthesaurus.txt.gz',import.meta.url))).toString('utf8');
const thesaurus = new SynonymIndex(thesaurusText,{version:manifest.thesaurus.version});
const b = (id,kind,text='',extra={}) => ({id,kind,runs:[[text,false,false]],...extra});
const d = (...blocks) => ({format:'stromscript',version:2,blocks});
const role = (id='role',name='Qyra',roleId='qyra') => b(id,2,name,{role:roleId});
const sample = () => d(b('scene',0,'INT. Zhalûr - NACHT'),role(),b('dialogue',3,'Qyra sieht Häuser an der Straße. Fehla.'));
const checker = options => new SpellChecker({engine,...options});
const check = (c,doc,documentId='doc',revision='1') => c.checkDocument(doc,{documentId,revision});
const words = result => result.issues.map(i => i.word);

for (const word of ['Haus','Häuser','Straße','Öl','Äpfel','Hörspielskript','Donaudampfschifffahrtsgesellschaft','gegangen','Computer','E-Mail','dass','STRAẞE','STRASSE','Straßenbahn','Schifffahrt'])
  test(`real Hunspell accepts ${word}`,() => assert.equal(engine.check(word),true));
for (const word of ['Fehla','Zzyqvzz','Strasse','daß','Straẞe','Schiffahrt'])
  test(`real Hunspell flags ${word}`,() => assert.equal(engine.check(word),false));
test('Hunspell suggestions and stems are real and offline',() => {
  assert.equal(networkCalls,0);
  assert.ok(engine.suggest('Fehla').length > 0);
  assert.ok(engine.stems('Häuser').includes('Haus'));
});
test('UTF-16 token ranges preserve astral symbols, decomposed accents and soft breaks',() => {
  const text = "🎧 O\u0308l Straße\u2028E-Mail geht’s";
  const tokens = tokenize(text);
  assert.deepEqual(tokens.map(t=>t.word),['O\u0308l','Straße','E-Mail','geht’s']);
  for (const t of tokens) assert.equal(text.slice(t.from,t.to),t.word);
  assert.equal(tokens[0].from,3);
});
test('synthetic drama checks all element types without changing document or runs',() => {
  const doc = JSON.parse(readFileSync(new URL('../fixtures/synthetic.json',import.meta.url)));
  const before = JSON.stringify(doc), result = check(checker(),doc);
  assert.deepEqual(words(result),['Fehla','geht’s']);
  assert.equal(JSON.stringify(doc),before);
  assert.equal(result.issues[0].kind,3);
});
test('known role/project names, locations and INT/EXT prefixes are recognized',() => {
  assert.deepEqual(words(check(checker(),sample())),['Fehla']);
  const doc = sample(); doc.project = {roles:{other:{name:'Zzorkynth'}}}; doc.blocks[2].runs[0][0] += ' Zzorkynth in Zhalûr.';
  assert.deepEqual(words(check(checker(),doc)),['Fehla']);
});
test('dialogue colloquialisms are flagged as possibilities, never rewritten',() => {
  const doc = d(b('x',3,"Wie geht’s? Ich hörn dich.")), before=JSON.stringify(doc);
  assert.deepEqual(words(check(checker(),doc)),['geht’s','hörn']);
  assert.equal(JSON.stringify(doc),before);
});
test('incremental checks reuse unchanged blocks; rich-text changes do not rerun spelling',() => {
  const c=checker(),doc=sample(); check(c,doc);
  const same=check(c,doc); assert.equal(same.stats.checkedBlocks,0); assert.equal(same.stats.engineCalls,0);
  doc.blocks[2].runs[0][1]=true; assert.equal(check(c,doc).stats.checkedBlocks,0);
  doc.blocks[2].runs[0][0] += ' Zzyqvzz.';
  const changed=check(c,doc); assert.equal(changed.stats.checkedBlocks,1); assert.equal(changed.stats.reusedBlocks,2);
  assert.ok(words(changed).includes('Zzyqvzz'));
});
test('role/scene entity edits invalidate knowledge while scene moves refresh returned scope',() => {
  const c=checker(),doc=sample(); check(c,doc);
  doc.blocks[1].runs[0][0]='Zzorkynth';
  assert.ok(words(check(c,doc)).includes('Qyra'));
  const doc2=d(b('s1',0,'INT. WALD'),role(),b('a',3,'Fehla'),b('s2',0,'INT. HOF'));
  check(c,doc2,'second'); doc2.blocks.push(doc2.blocks.splice(2,1)[0]);
  const moved=check(c,doc2,'second'); assert.equal(moved.issues[0].sceneId,'s2'); assert.equal(moved.issues[0].roleId,null);
});
test('personal, project and shared series dictionaries are independently selectable',() => {
  const store=new DictionaryStore();
  for (const [id,scope] of [['all','personal'],['one','project'],['ith','series']]) store.create({id,scope,label:id});
  store.addWord('all','Fehla'); store.addWord('one','Zzyqvzz'); store.addWord('ith','Yyqxx');
  const doc=d(b('x',3,'Fehla Zzyqvzz Yyqxx'));
  const c=checker({dictionaries:store,dictionaryIds:['all','ith']});
  assert.deepEqual(words(check(c,doc)),['Zzyqvzz']);
  c.setDictionaryIds(['one']); assert.deepEqual(words(check(c,doc)),['Fehla','Yyqxx']);
});
test('dictionary add/remove invalidates cached issues but never removes standard German words',() => {
  const store=new DictionaryStore();store.create({id:'local',scope:'personal'});
  const c=checker({dictionaries:store,dictionaryIds:['local']}),doc=d(b('x',3,'Fehla Haus'));
  assert.deepEqual(words(check(c,doc)),['Fehla']);
  store.addWord('local','Fehla');assert.deepEqual(words(check(c,doc)),[]);
  store.removeWord('local','Fehla');assert.deepEqual(words(check(c,doc)),['Fehla']);
  store.addWord('local','Haus');store.removeWord('local','Haus');assert.equal(engine.check('Haus'),true);
});
test('dictionary import/export roundtrip, NFC, case policy and revision conflicts',() => {
  const store=new DictionaryStore();store.create({id:'ith',scope:'series'});
  store.addWord('ith','Xyro');store.addWord('ith','Zzorkynth',{caseSensitive:false});
  assert.equal(store.accepts('xyro',['ith']),false);assert.equal(store.accepts('ZZORKYNTH',['ith']),true);
  const json=store.exportDictionary('ith'),other=new DictionaryStore();other.importDictionary(json);
  assert.equal(other.exportDictionary('ith'),json);
  assert.throws(()=>other.importDictionary(json));
  assert.throws(()=>other.importDictionary(json,{replace:true,expectedRevision:0}));
  other.importDictionary(json,{replace:true,expectedRevision:2});
  store.addWord('ith','O\u0308l');assert.equal(store.accepts('Öl',['ith']),true);
  assert.throws(()=>store.addWord('ith','zwei Wörter'));
  assert.throws(()=>store.accepts('Haus',['missing']));
});
test('ignore once suppresses one occurrence and expires after text changes',() => {
  const c=checker(),doc=d(b('x',3,'Fehla Fehla'));
  const first=check(c,doc);c.ignoreOnce(first.issues[0]);
  assert.equal(check(c,doc).issues.length,1);
  doc.blocks[0].runs[0][0]='Fehla Fehla Fehla';assert.equal(check(c,doc).issues.length,3);
  assert.throws(()=>c.ignoreOnce(first.issues[0]));
});
test('document ignore stays local, is removable and respects case policy',() => {
  const c=checker(),doc=d(b('x',3,'Fehla'));
  c.ignoreDocumentWord('one','Fehla');assert.equal(check(c,doc,'one').issues.length,0);
  assert.equal(check(c,doc,'two').issues.length,1);
  c.clearIgnores('one');assert.equal(check(c,doc,'one').issues.length,1);
  c.forgetDocument('one');assert.equal(check(c,doc,'one').issues.length,1);
});
test('optional disabling returns no decorations, and enabling checks current text',() => {
  const c=checker({enabled:false});assert.equal(check(c,sample()).issues.length,0);assert.deepEqual(c.suggestions('Fehla'),[]);
  c.setEnabled(true);assert.deepEqual(words(check(c,sample())),['Fehla']);
  const narrow=checker({kinds:[4]});assert.equal(check(narrow,sample()).issues.length,0);
});
test('oversize tokens are visibly skipped instead of passed to Hunspell',() => {
  const result=check(checker(),d(b('x',3,'z'.repeat(129))));
  assert.equal(result.diagnostics[0].code,'token-too-long');assert.equal(result.stats.engineCalls,0);
});
test('invalid documents/engines/dictionary inputs are rejected',async () => {
  assert.throws(()=>check(checker(),d(b('x',3),b('x',4))));
  assert.throws(()=>check(checker(),d({...b('x',3),runs:[['bad',1,false]]})));
  assert.throws(()=>new SpellChecker({}));assert.throws(()=>new DictionaryStore().importDictionary('{}'));
  await assert.rejects(()=>createHunspellEngine({aff:'SET ISO8859-1',dic:'1\nHaus'}));
});

test('pinned real thesaurus and dictionary hashes match published local manifest',() => {
  const hash=v=>createHash('sha256').update(v).digest('hex');
  assert.equal(hash(thesaurusText),manifest.thesaurus.textSha256);
  assert.equal(hash(readFileSync(new URL('../generated/de.aff',import.meta.url))),manifest.dictionary.preparedAffSha256);
  assert.equal(hash(dictionary.aff),manifest.dictionary.affSha256);assert.equal(hash(dictionary.dic),manifest.dictionary.dicSha256);
  assert.equal(thesaurus.size,48648);
});
test('Bank senses remain grouped; alternatives retain source annotations',() => {
  const result=thesaurus.lookup('Bank');
  assert.ok(result.groups.some(g=>g.terms.some(t=>t.text==='Parkbank')));
  assert.ok(result.groups.some(g=>g.terms.some(t=>t.text==='Finanzinstitut')));
  assert.ok(!result.groups.some(g=>g.terms.some(t=>t.text==='Parkbank') && g.terms.some(t=>t.text==='Finanzinstitut')));
  assert.ok(thesaurus.lookup('laufen').groups.flatMap(g=>g.terms).some(t=>t.qualifiers.includes('ugs.')));
});
test('real multiword thesaurus terms and case-preserving display',() => {
  assert.equal(thesaurus.lookup('auf jeden Fall').match,'exact');
  const result=thesaurus.lookup('BANK');
  assert.ok(result.groups.flatMap(g=>g.terms).some(t=>t.display==='PARKBANK'));
  assert.equal(thesaurus.lookup('Zzyqvzz').groups.length,0);
  assert.equal(thesaurus.lookup('Bank',{enabled:false}).groups.length,0);
});
test('reliable stems find base senses; unavailable inflections remain explicit',() => {
  const result=thesaurus.lookup('Häuser',{engine});assert.equal(result.match,'stem');
  assert.ok(result.groups.some(g=>g.matchedTerms.includes('Haus')));
  assert.ok(result.groups.flatMap(g=>g.terms).every(t=>['generated','unavailable'].includes(t.inflection)));
  assert.equal(thesaurus.lookup('gingen',{engine}).match,'none');
});
test('synonym limits flag truncation without flattening senses',() => {
  const result=thesaurus.lookup('Bank',{maxGroups:1,maxTerms:1});
  assert.equal(result.groups.length,1);assert.equal(result.groups[0].terms.length,1);assert.equal(result.truncated,true);
});

test('literal search, German case, Unicode whole words and soft breaks',() => {
  const doc=d(b('x',3,'Öl öl Ölfass Öl-Tür Öl\u2028Straße STRASSE'));
  assert.equal(findAll(doc,'Öl').length,5);
  assert.equal(findAll(doc,'Öl',{caseSensitive:true}).length,4);
  assert.equal(findAll(doc,'Öl',{wholeWords:true}).length,3);
  assert.equal(findAll(doc,'Straße').length,1); // No unsafe ß/ss length folding.
  assert.equal(findAll(d(b('x',3,'a.b aXb')),'a.b').length,1);
});
test('search filters by dialogue role, scene and kind; effects have no speaker ownership',() => {
  const doc=d(b('s1',0,'WALD'),role(),b('a',3,'Haus'),b('fx',6,'Haus'),role('r2','Ben','ben'),b('b',3,'Haus'),b('s2',0,'HOF'),role('r3'),b('c',3,'Haus'));
  assert.deepEqual(findAll(doc,'Haus',{kinds:[3],roleIds:['qyra'],sceneIds:['s1']}).map(m=>m.blockId),['a']);
  assert.equal(findAll(doc,'Haus',{roleIds:['qyra']}).some(m=>m.blockId==='fx'),false);
});
test('forward/backward navigation and wrap are explicit',() => {
  const matches=findAll(d(b('a',3,'Haus Haus'),b('b',3,'Haus')),'Haus');
  assert.equal(navigateMatch(matches,{blockIndex:0,offset:1}).match.from,5);
  assert.equal(navigateMatch(matches,{blockIndex:1,offset:0},{direction:'backward'}).match.blockId,'a');
  assert.equal(navigateMatch(matches,{blockIndex:1,offset:9}).wrapped,true);
  assert.equal(navigateMatch(matches,{blockIndex:1,offset:9},{wrap:false}).match,null);
});
test('single replacement is planned separately, preserves untouched styles, IDs and private extras',() => {
  const doc=d({...b('a',3),runs:[['Ein ',false,false],['altes',true,false,true],[' Haus.',false,true]],extra:{keep:7}});
  doc.project={roles:{qyra:{name:'Qyra'}}}; const before=JSON.stringify(doc);
  const plan=planReplacement(doc,'altes','neues',{selection:{blockId:'a',from:4,to:9}});
  assert.equal(JSON.stringify(doc),before);
  const result=applyReplacementPlan(doc,plan);
  assert.deepEqual(result.blocks[0].runs,[['Ein ',false,false],['neues',true,false,true],[' Haus.',false,true]]);
  assert.deepEqual(result.project,doc.project);assert.deepEqual(result.blocks[0].extra,{keep:7});assert.equal(result.blocks[0].id,'a');
});
test('replacement across run boundaries inherits first-character style, retains prefix/suffix',() => {
  const doc=d({...b('x',3),runs:[['aa al',true,false],['tes zz',false,true,true]]});
  const result=applyReplacementPlan(doc,planReplacement(doc,'altes','neu'));
  assert.equal(textOf(result.blocks[0]),'aa neu zz');
  assert.deepEqual(result.blocks[0].runs,[['aa ',true,false],['neu',true,false],[' zz',false,true,true]]);
});
test('replace all works from right to left, supports literal dollar and empty deletion',() => {
  const doc=d(b('x',3,'Haus Haus Haus'));
  assert.equal(textOf(applyReplacementPlan(doc,planReplacement(doc,'Haus','$1')).blocks[0]),'$1 $1 $1');
  assert.equal(textOf(applyReplacementPlan(doc,planReplacement(doc,'Haus','')).blocks[0]),'  ');
});
test('role headings are searchable but protected from ordinary replacement',() => {
  const doc=d(role(),b('x',3,'Qyra hört zu.'));
  const plan=planReplacement(doc,'Qyra','Ada');assert.equal(plan.edits.length,1);assert.equal(plan.skipped.length,1);
  const result=applyReplacementPlan(doc,plan);assert.equal(textOf(result.blocks[0]),'Qyra');assert.equal(result.blocks[0].role,'qyra');
});
test('stale text/scope, paragraph insertion and overlapping plans are rejected atomically',() => {
  const doc=sample(),plan=planReplacement(doc,'Fehla','Fehler');
  const changed=structuredClone(doc);changed.blocks[2].runs[0][0]+='!';assert.throws(()=>applyReplacementPlan(changed,plan));
  const moved=structuredClone(doc);moved.blocks.unshift(b('new-scene',0,'ANDERS'));moved.blocks.splice(1,1);assert.throws(()=>applyReplacementPlan(moved,plan));
  assert.throws(()=>planReplacement(doc,'Fehla','neu\nAbsatz'));
  assert.throws(()=>applyReplacementPlan(doc,{...plan,edits:[...plan.edits,...plan.edits]}));
});
test('regex captures, named groups and zero-length matches terminate on Unicode boundaries',() => {
  const doc=d(b('x',3,'Haus 12 Haus 34'));
  const p=planReplacement(doc,'(?<word>Haus) (\\d+)','$<word>-$2-$$',{regex:true});
  assert.equal(textOf(applyReplacementPlan(doc,p).blocks[0]),'Haus-12-$ Haus-34-$');
  const zero=d(b('x',3,'🎧a'));const m=findAll(zero,'(?=.)',{regex:true});assert.deepEqual(m.map(v=>v.from),[0,2]);
  assert.equal(textOf(applyReplacementPlan(zero,planReplacement(zero,'(?=.)','!',{regex:true})).blocks[0]),'!🎧!a');
});
test('search is optional, bounded and rejects unknown options/patterns',() => {
  const doc=d(b('x',3,'Haus Haus'));
  assert.deepEqual(findAll(doc,'Haus',{enabled:false}),[]);
  assert.throws(()=>findAll(doc,'Haus',{maxMatches:1}));assert.throws(()=>findAll(doc,'[',{regex:true}));
  assert.throws(()=>findAll(doc,'Haus',{kind:3}));assert.throws(()=>findAll(doc,''));
});

test('compound fragments do not become unrelated whole-word synonym queries',() => {
  assert.equal(thesaurus.lookup('Hörspielskript',{engine}).match,'none');
  assert.equal(thesaurus.lookup('Donaudampfschifffahrtsgesellschaft',{engine}).match,'none');
});
test('source terms retain grammatical parentheses and unknown named replacements are empty',() => {
  const parsed=new SynonymIndex('hinwegsetzen (über);missachten',{sourceId:'synthetic-parser-case',version:'1'});
  assert.equal(parsed.lookup('missachten').groups[0].terms[0].text,'hinwegsetzen (über)');
  const doc=d(b('x',3,'Haus'));
  const plan=planReplacement(doc,'(?<word>Haus)','$<toString>',{regex:true});
  assert.equal(textOf(applyReplacementPlan(doc,plan).blocks[0]),'');
});

test('forgetting a document also releases the shared token cache',() => {
  const c=checker(),doc=d(b('x',3,'Fehla Haus'));
  check(c,doc);assert.equal(check(c,doc).stats.engineCalls,0);
  c.forgetDocument('doc');assert.ok(check(c,doc).stats.engineCalls > 0);
});
