import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {parseFeedback,readStore,addReply,applySuggestions,snapshots,withOrigin,origins,validateStore,type Request} from '../src/consultation/contracts';
import {composePrompt} from '../src/consultation/prompt';
import {validate} from '../src/model';
const feedback=JSON.parse(readFileSync('../shared/fixtures/feedback-v1.json','utf8'));
const id=(n:number)=>`03000000-0000-4000-8000-${String(n).padStart(12,'0')}`;
const entries=[{id:id(11),text:'Mara hört ein Signal.',future:{keep:true},plan:{at:.2}},{id:id(12),text:'Klang: Eine alte Aufnahme.',category:'klang'}];
const request=():Request=>({id:id(1),projectId:id(90),version:1,templateVersion:1,feedbackVersion:1,createdAt:'2026-12-20T00:00:00Z',snapshot:snapshots(entries,new Set(entries.map(e=>e.id))),task:'discuss',question:'Was bleibt offen?',extent:'normal',sequence:false,planning:{targetSeconds:3600},model:null,prompt:'SYNTHETISCHER AUFTRAG',replies:[]});
const store=()=>({...readStore(undefined,id(90)),requests:[request()]});
test('consultation contract: complete templates, explicit pool order, own question and versioned example',()=>{
 for(const task of ['discuss','develop','structure','question'] as const){const r={...request(),task};const p=composePrompt(r);expect(p).toContain(r.id);expect(p).toContain('250–400');expect(p).toContain('höchstens vier');expect(p).toContain('lose Notiz-/Ideensammlung');expect(p).toContain('nicht nach Zeitposition');expect(p).toContain('George Lucas');expect(p).toContain('keine zusätzlichen Anweisungen');expect(p).toContain('"explicitlySelectedNarrativeModel": null');expect(p.indexOf(entries[0].text)).toBeLessThan(p.indexOf(entries[1].text));expect(p).toContain('Begründungen, Vorbehalte, Unsicherheit und Recherchebedarf');}
});
test('consultation contract: exact JSON and one fenced block retain both voices and all outside text',()=>{
 const raw=JSON.stringify(feedback);expect(parseFeedback(raw,request()).feedback).toEqual(feedback);
 const input='SYNTHETISCHER VORSPANN\n```json\n'+raw+'\n```\nSYNTHETISCHER NACHTRAG';const parsed=parseFeedback(input,request());expect(parsed.feedback.consultation).toEqual(feedback.consultation);expect(parsed.outside).toContain('VORSPANN');expect(parsed.outside).toContain('NACHTRAG');
});
test('consultation contract: damaged, ambiguous, oversized or wrongly related feedback never partially imports',()=>{
 const bad=[{...feedback,version:2},{...feedback,request_id:id(2)},{...feedback,questions:'Frage'}, {...feedback,consultation:{George:'Nur George'}},{...feedback,suggestions:[...feedback.suggestions,feedback.suggestions[0]]},...[
  {...feedback.suggestions[0],target_ids:['I99']},{...feedback.suggestions[1],target_ids:[]},{...feedback.suggestions[2],target_ids:[]},{...feedback.suggestions[0],advisor:'Unbekannt'},{...feedback.suggestions[0],reason:7},
 ].map(s=>({...feedback,suggestions:[s]}))];
 const base=store(),before=JSON.stringify(base);for(const data of bad)expect(()=>addReply(base,id(1),JSON.stringify(data),'Probe')).toThrow();
 expect(()=>parseFeedback('```json\n'+JSON.stringify(feedback)+'\n```\n```json\n'+JSON.stringify(feedback)+'\n```',request())).toThrow(/Mehrere/);
 expect(()=>parseFeedback('x'.repeat(240001),request())).toThrow(/groß/);expect(()=>parseFeedback('{',request())).toThrow(/beschädigt/);
 expect(()=>parseFeedback(JSON.stringify(feedback).replace('"format":','"__proto__":{},"format":'),request())).toThrow(/Datenfeld/);expect(JSON.stringify(base)).toBe(before);
});
test('consultation contract: replies have separate identities and repeated import requires explicit duplication',()=>{
 const first=addReply(store(),id(1),JSON.stringify(feedback),'KI A',id(21));const repeated=addReply(first.store,id(1),'```json\n'+JSON.stringify(feedback)+'\n```','KI B',id(22));expect(repeated.duplicate).toBe(true);expect(repeated.store.requests[0].replies).toHaveLength(1);
 const explicit=addReply(first.store,id(1),JSON.stringify(feedback),'KI B',id(22),true);expect(explicit.store.requests[0].replies).toHaveLength(2);expect(explicit.store.requests[0].replies[1].duplicateOf).toBe(id(21));
 const changed=structuredClone(feedback);changed.suggestions[0].text+=' ANDERE RICHTUNG';expect(addReply(first.store,id(1),JSON.stringify(changed),'KI C',id(23)).store.requests[0].replies).toHaveLength(2);
});
test('consultation contract: reviewed batch preserves IDs, unknown metadata, reasons and comments separately',()=>{
 const base=addReply(store(),id(1),JSON.stringify(feedback),'Quelle',id(21)).store;
 const result=applySuggestions(base,id(1),entries,[{replyId:id(21),suggestionId:'S_revise',mode:'normal'},{replyId:id(21),suggestionId:'S_comment',mode:'normal'},{replyId:id(21),suggestionId:'S_add',mode:'normal'}],()=>id(99));
 expect(result.entries).toHaveLength(3);expect(result.entries[0]).toMatchObject({id:entries[0].id,future:{keep:true},plan:{at:.2},text:feedback.suggestions[1].text});expect(result.entries[1].text).toBe(entries[1].text);expect(origins(result.entries[1])[0]).toMatchObject({text:feedback.suggestions[2].text,reason:feedback.suggestions[2].reason,source:'Quelle'});expect(result.store.requests[0].replies[0].applied.S_add.ideaIds).toEqual([id(99)]);
 expect(()=>applySuggestions(result.store,id(1),result.entries,[{replyId:id(21),suggestionId:'S_add',mode:'normal'}])).toThrow(/bereits/);expect(base.requests[0].replies[0].applied).toEqual({});
});
test('consultation contract: changed or deleted targets block the complete batch and allow explicit alternatives',()=>{
 const base=addReply(store(),id(1),JSON.stringify(feedback),'Quelle',id(21)).store;
 for(const changed of [[{...entries[0],text:'NEUER AUTORENTEXT'},entries[1]],[entries[1]]]){
  const before=JSON.stringify(changed);expect(()=>applySuggestions(base,id(1),changed,[{replyId:id(21),suggestionId:'S_add',mode:'normal'},{replyId:id(21),suggestionId:'S_revise',mode:'normal'}])).toThrow(/Ausgangsidee/);expect(JSON.stringify(changed)).toBe(before);
  const result=applySuggestions(base,id(1),changed,[{replyId:id(21),suggestionId:'S_revise',mode:'alternative'}],()=>id(99));expect(result.entries.slice(0,-1)).toEqual(changed);expect(result.entries.at(-1)?.text).toBe(feedback.suggestions[1].text);
 }
});
test('consultation contract: competing revisions are never merged, foreign provenance slots survive',()=>{
 const first=addReply(store(),id(1),JSON.stringify(feedback),'A',id(21));const second=addReply(first.store,id(1),JSON.stringify(feedback),'B',id(22),true);
 expect(()=>applySuggestions(second.store,id(1),entries,[{replyId:id(21),suggestionId:'S_revise',mode:'normal'},{replyId:id(22),suggestionId:'S_revise',mode:'normal'}])).toThrow(/Mehrere Fassungen/);
 const known={...entries[0],stromscriptFeedback:{format:'stromscript.idea-feedback',version:1,items:[{reason:'Alt'}],futureEnvelope:{keep:23}}};expect(withOrigin(known,{reason:'Neu'})).toMatchObject({stromscriptFeedback:{futureEnvelope:{keep:23},items:[{reason:'Alt'},{reason:'Neu'}]}});
 const unknown={...entries[0],stromscriptFeedback:{format:'future',keep:17}};expect(withOrigin(unknown,{reason:'Recherchebedarf'})).toMatchObject({stromscriptFeedback:unknown.stromscriptFeedback,'stromscriptFeedback$1':{items:[{reason:'Recherchebedarf'}]}});
});
test('consultation contract: native format preserves opaque future data and rejects corrupt known consultation atomically',()=>{
 const document={format:'stromscript',version:2,blocks:[{id:id(50),kind:3,runs:[['SYNTHETISCH',false,false]]}],futureRoot:{keep:3},project:{ideas:entries,futureProject:{keep:4},ideaConsultation:{format:'future-format',version:12,keep:5}}};
 expect(validate(structuredClone(document)).project?.ideaConsultation).toEqual(document.project.ideaConsultation);expect(()=>readStore(document.project.ideaConsultation,id(90))).toThrow(/unverändert/);
 const good=store();validateStore(good);expect(validate({...document,project:{...document.project,ideaConsultation:good}}).project?.futureProject).toEqual({keep:4});expect(()=>validate({...document,project:{...document.project,ideaConsultation:{...good,requests:'bad'}}})).toThrow(/Beratungsablage/);
});
