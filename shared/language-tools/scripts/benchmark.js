import {performance} from 'node:perf_hooks';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import os from 'node:os';
import dictionary from 'dictionary-de';
import {createHunspellEngine} from '../hunspell.js';
import {SpellChecker,SynonymIndex,findAll,planReplacement,applyReplacementPlan,tokenize} from '../index.js';
const t0=performance.now(),engine=await createHunspellEngine({aff:readFileSync(new URL('../generated/de.aff',import.meta.url)),dic:dictionary.dic}),loadMs=performance.now()-t0;
try {
  const roots=dictionary.dic.toString().split('\n').slice(1).map(l=>l.split('/')[0]).filter(w=>/^\p{L}{3,30}$/u.test(w)).slice(0,6000);
  const blocks=[{id:'scene',kind:0,runs:[['INT. SYNTHETISCHER WALD - TAG',false,false]]}];
  for(let i=0;i<6000;i++) blocks.push({id:`r${i}`,kind:2,role:'qyra',runs:[['Qyra',false,false]]},
    {id:`d${i}`,kind:3,runs:[[`Qyra sieht das Haus an der Straße. ${roots[i%roots.length]} Fehla.`,false,false]]});
  const document={format:'stromscript',version:2,blocks};
  const measures={coldCheck:[],unchangedCheck:[],oneBlockEdit:[],search:[],replacePlanAndApply:[],synonymLookup:[]};
  let stats;
  const parseStart=performance.now();
  const index=new SynonymIndex(gunzipSync(readFileSync(new URL('../data/openthesaurus.txt.gz',import.meta.url))).toString(),{version:'2026-12-13 23:20'});
  const thesaurusInitMs=performance.now()-parseStart;
  const measure=(key,fn)=>{const start=performance.now(),result=fn();measures[key].push(performance.now()-start);return result;};
  for(let run=0;run<7;run++) {
    const checker=new SpellChecker({engine});
    measure('coldCheck',()=>checker.checkDocument(document,{documentId:'benchmark'}));
    measure('unchangedCheck',()=>checker.checkDocument(document,{documentId:'benchmark'}));
    const changed=structuredClone(document);changed.blocks[102].runs[0][0]+=' Ein Fenster.';
    stats=measure('oneBlockEdit',()=>checker.checkDocument(changed,{documentId:'benchmark'})).stats;
    if (stats.checkedBlocks !== 1) throw Error('Incremental benchmark must check one dialogue block');
    measure('search',()=>findAll(document,'Haus',{kinds:[3]}));
    measure('replacePlanAndApply',()=>applyReplacementPlan(document,planReplacement(document,'Haus','Gebäude',{kinds:[3]})));
    measure('synonymLookup',()=>index.lookup('Bank'));
  }
  const summary=Object.fromEntries(Object.entries(measures).map(([key,values])=>{
    values.sort((a,b)=>a-b);return [key,{medianMs:+values[3].toFixed(2),p95Ms:+values[6].toFixed(2)}];
  }));
  console.log(JSON.stringify({environment:{node:process.version,platform:process.platform,arch:process.arch,cpu:os.cpus()[0]?.model},
    sample:{blocks:blocks.length,dialogues:6000,tokens:blocks.reduce((n,b)=>n+tokenize(b.runs[0][0]).length,0),runs:7},
    hunspellInitMs:+loadMs.toFixed(2),thesaurusInitMs:+thesaurusInitMs.toFixed(2),thesaurusGroups:index.size,
    measurements:summary,oneBlockEditStats:stats},null,2));
} finally {engine.dispose();}
