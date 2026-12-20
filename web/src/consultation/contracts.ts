import type { IdeaEntry } from '../model';

export const feedbackFormat='stromscript.feedback';
export const storeFormat='stromscript.idea-consultation';
export const limits={responseBytes:240000,storeBytes:2500000,requests:80,replies:40,selected:100,suggestions:100};
export type Task='discuss'|'develop'|'structure'|'question';
export type Extent='short'|'normal'|'long';
export interface Snapshot {id:string;alias:string;text:string;extra:Record<string,unknown>}
export interface Suggestion {id:string;advisor:'George'|'Steven'|'Gemeinsam';type:'add'|'revise'|'comment';target_ids:string[];text:string;reason:string}
export interface Feedback {format:typeof feedbackFormat;version:1;request_id:string;consultation:{George:string;Steven:string};suggestions:Suggestion[];questions:string[]}
export interface Applied {ideaIds:string[];mode:'normal'|'alternative';at:string}
export interface Reply {id:string;source:string;receivedAt:string;raw:string;outside:string;feedback:Feedback;applied:Record<string,Applied>;duplicateOf?:string}
export interface Request {id:string;version:1;templateVersion:1;feedbackVersion:1;projectId:string;createdAt:string;snapshot:Snapshot[];task:Task;question:string;extent:Extent;sequence:boolean;planning:Record<string,unknown>;model:Record<string,unknown>|null;prompt:string;replies:Reply[]}
export interface ConsultationStore {format:typeof storeFormat;version:1;projectId:string;requests:Request[]}
export interface Choice {replyId:string;suggestionId:string;mode:'normal'|'alternative'}
export const record=(v:unknown):v is Record<string,any>=>!!v&&typeof v==='object'&&!Array.isArray(v);
function fail(message:string):never{throw Error(message);}
const size=(v:unknown)=>new TextEncoder().encode(typeof v==='string'?v:JSON.stringify(v)).length;
const text=(v:unknown,label:string,max=10000,empty=false):string=>typeof v==='string'&&v.length<=max&&(empty||!!v.trim())?v:fail(`${label}: Text fehlt oder ist zu lang.`);
const identifier=(v:unknown,label:string)=>{const s=text(v,label,100);if(!/^[A-Za-z0-9._-]+$/.test(s)||['__proto__','constructor','prototype'].includes(s))fail(`${label}: ungültige Kennung.`);return s;};
function safeJSON(v:unknown,depth=0,budget={left:30000}) {
 if(--budget.left<0||depth>32)fail('Die Daten sind zu tief verschachtelt oder zu umfangreich.');
 if(Array.isArray(v))for(const item of v)safeJSON(item,depth+1,budget);
 else if(record(v))for(const [key,value]of Object.entries(v)){
  if(['__proto__','constructor','prototype'].includes(key))fail('Nicht unterstütztes Datenfeld.');safeJSON(value,depth+1,budget);
 }
}
function fields(v:Record<string,unknown>,allowed:string[],label:string){if(Object.keys(v).some(k=>!allowed.includes(k)))fail(`${label}: unbekanntes Feld. Zusatzhinweise bitte im Text oder in der Begründung erhalten.`);}
export function validateFeedback(value:unknown,request:Request):Feedback {
 if(!record(value))fail('Die Antwort muss ein Datenobjekt enthalten.');
 const v=value as Record<string,any>;
 fields(v,['format','version','request_id','consultation','suggestions','questions'],'Antwort');
 if(v.format!==feedbackFormat||v.version!==1)fail('Dieses Antwortformat oder seine Version wird nicht unterstützt. Erwartet wird stromscript.feedback, Version 1.');
 if(v.request_id!==request.id)fail('Die Antwort gehört zu einem anderen Auftrag. Bitte die passende Auftragskennung wählen.');
 if(!record(v.consultation))fail('Die vollständige Beratung von George und Steven fehlt.');
 fields(v.consultation,['George','Steven'],'Beratung');
 const consultation={George:text(v.consultation.George,'George',90000),Steven:text(v.consultation.Steven,'Steven',90000)};
 if(!Array.isArray(v.suggestions)||v.suggestions.length>limits.suggestions)fail('Die Vorschlagsliste fehlt oder ist zu groß.');
 const seen=new Set<string>(),targets=new Set(request.snapshot.map(s=>s.alias));
 const suggestions:Suggestion[]=v.suggestions.map((s:unknown)=>{
  if(!record(s))return fail('Ein Vorschlag ist beschädigt.');
  fields(s,['id','advisor','type','target_ids','text','reason'],'Vorschlag');
  const id=identifier(s.id,'Vorschlagskennung');if(seen.has(id))fail('Vorschlagskennungen müssen innerhalb einer Antwort eindeutig sein.');seen.add(id);
  if(!['George','Steven','Gemeinsam'].includes(s.advisor)||!['add','revise','comment'].includes(s.type))fail('Unbekannter Berater oder Vorschlagstyp.');
  if(!Array.isArray(s.target_ids)||s.target_ids.length>limits.selected||s.target_ids.some((id:unknown)=>typeof id!=='string'||!targets.has(id))||new Set(s.target_ids).size!==s.target_ids.length)fail('Ein Vorschlag enthält unbekannte oder doppelte Ideenkennungen.');
  if(s.type==='revise'&&s.target_ids.length!==1)fail('Eine Alternativfassung muss genau eine Ausgangsidee nennen.');
  if(s.type==='comment'&&!s.target_ids.length)fail('Ein Kommentar muss mindestens eine Ausgangsidee nennen.');
  return {id,advisor:s.advisor,type:s.type,target_ids:[...s.target_ids],text:text(s.text,'Vorschlag',12000),reason:text(s.reason,'Begründung',16000)} as Suggestion;
 });
 if(!Array.isArray(v.questions)||v.questions.length>20)fail('Die Rückfragen fehlen oder sind zu umfangreich.');
 return {format:feedbackFormat,version:1,request_id:request.id,consultation,suggestions,questions:v.questions.map((q:unknown)=>text(q,'Rückfrage',5000))};
}
/** No execution, HTML parsing, guessing, or partial import. Preserve raw input. */
export function parseFeedback(raw:string,request:Request):{feedback:Feedback;outside:string} {
 if(size(raw)>limits.responseBytes)fail('Die Antwort ist zu groß (höchstens 240 KB).');
 const input=raw.trim().replace(/^\uFEFF/,'');let json=input,outside='';
 const blocks=[...input.matchAll(/```([^\r\n]*)\r?\n([\s\S]*?)```/g)].filter(m=>m[1].trim().toLowerCase()==='json'||(!m[1].trim()&&/^[\s]*[\[{]/.test(m[2])));
 if(blocks.length>1)fail('Mehrere Datenblöcke sind mehrdeutig. Bitte genau eine vollständige Antwort einfügen.');
 if(blocks.length===1){const block=blocks[0];json=block[2];outside=(input.slice(0,block.index)+input.slice(block.index!+block[0].length)).trim();}
 let data:unknown;try{data=JSON.parse(json);}catch{fail('Die Antwort ist beschädigt. Bitte vollständigen Antwortblock kopieren; nichts wurde übernommen.');}
 safeJSON(data);
 return {feedback:validateFeedback(data,request),outside};
}
export function readStore(value:unknown,projectId:string):ConsultationStore {
 if(value===undefined)return {format:storeFormat,version:1,projectId,requests:[]};
 if(!record(value)||value.format!==storeFormat||value.version!==1)fail('Vorhandene Beratungsdaten haben ein anderes Format. Sie bleiben unverändert erhalten.');
 validateStore(value);return value as ConsultationStore;
}
export function validateStore(value:unknown):asserts value is ConsultationStore {
 safeJSON(value);if(size(value)>limits.storeBytes)fail('Die gespeicherten Beratungen sind zu groß (höchstens 2,5 MB).');
 if(!record(value)||value.format!==storeFormat||value.version!==1||!Array.isArray(value.requests)||value.requests.length>limits.requests)fail('Beschädigte Beratungsablage.');
 const projectId=identifier(value.projectId,'Projektkennung'),requests=new Set<string>();
 for(const r of value.requests){
  if(!record(r)||r.version!==1||r.templateVersion!==1||r.feedbackVersion!==1||r.projectId!==projectId)fail('Ein Beratungsauftrag hat keine passende Version oder Projektzugehörigkeit.');
  const id=identifier(r.id,'Auftragskennung');if(requests.has(id))fail('Doppelte Auftragskennung.');requests.add(id);
  text(r.createdAt,'Erstellungszeit',100);text(r.prompt,'Auftrag',200000);text(r.question,'Eigene Frage',16000,true);
  if(!['discuss','develop','structure','question'].includes(r.task)||!['short','normal','long'].includes(r.extent)||typeof r.sequence!=='boolean'||!record(r.planning)||!(r.model===null||record(r.model)))fail('Beschädigte Auftragsoptionen.');
  if(!Array.isArray(r.snapshot)||!r.snapshot.length||r.snapshot.length>limits.selected)fail('Die gespeicherte Ideenauswahl ist beschädigt.');
  const ids=new Set<string>(),aliases=new Set<string>();
  for(const s of r.snapshot){if(!record(s)||!record(s.extra))fail('Beschädigter Ausgangsschnappschuss.');identifier(s.id,'Ideenkennung');identifier(s.alias,'Promptkennung');text(s.text,'Ausgangsidee',100000,true);if(ids.has(s.id)||aliases.has(s.alias))fail('Doppelte Ausgangsidee.');ids.add(s.id);aliases.add(s.alias);}
  if(!Array.isArray(r.replies)||r.replies.length>limits.replies)fail('Die Antwortablage ist beschädigt oder zu groß.');
  const replies=new Set<string>();
  for(const reply of r.replies){
   if(!record(reply))fail('Beschädigte Antwort.');identifier(reply.id,'Antwortkennung');if(replies.has(reply.id))fail('Doppelte Antwortkennung.');replies.add(reply.id);
   text(reply.source,'Quelle',200,true);text(reply.receivedAt,'Eingangszeit',100);text(reply.raw,'Originalantwort',limits.responseBytes);text(reply.outside,'Begleittext',limits.responseBytes,true);
   validateFeedback(reply.feedback,r as Request);
   if(!record(reply.applied)||Object.keys(reply.applied).some(id=>!reply.feedback.suggestions.some((s:Suggestion)=>s.id===id)))fail('Beschädigter Übernahmestand.');
   for(const a of Object.values(reply.applied))if(!record(a)||!Array.isArray(a.ideaIds)||!a.ideaIds.length||a.ideaIds.some((id:unknown)=>typeof id!=='string')||!['normal','alternative'].includes(a.mode)||typeof a.at!=='string')fail('Beschädigter Übernahmenachweis.');
  }
 }
}
export function snapshots(entries:IdeaEntry[],ids:Set<string>):Snapshot[]{return entries.filter(e=>ids.has(e.id)).map(({id,text,...extra},index)=>({id,text,alias:`I${index+1}`,extra:structuredClone(extra)}));}
const canonical=(value:unknown):string=>JSON.stringify(value,(_k,v)=>record(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
export function addReply(store:ConsultationStore,requestId:string,raw:string,source:string,id:string=crypto.randomUUID(),explicitDuplicate=false):{store:ConsultationStore;replyId:string;duplicate:boolean}{
 const request=store.requests.find(r=>r.id===requestId)??fail('Auftrag nicht mehr vorhanden.');
 const parsed=parseFeedback(raw,request),signature=canonical(parsed.feedback);
 const old=request.replies.find(r=>canonical(r.feedback)===signature);
 if(old&&!explicitDuplicate)return {store,replyId:old.id,duplicate:true};
 const next=structuredClone(store),target=next.requests.find(r=>r.id===requestId)!;
 target.replies.push({id,source:text(source,'Quelle',200,true),receivedAt:new Date().toISOString(),raw,outside:parsed.outside,feedback:parsed.feedback,applied:{},...(old?{duplicateOf:old.id}:{})});
 validateStore(next);return {store:next,replyId:id,duplicate:false};
}
export function conflicts(request:Request,suggestion:Suggestion,entries:IdeaEntry[]):string[]{
 return suggestion.target_ids.flatMap(alias=>{
  const before=request.snapshot.find(s=>s.alias===alias);if(!before)return [`${alias}: unbekannter Bezug`];
  const now=entries.find(e=>e.id===before.id);if(!now)return [`${alias}: Ausgangsidee gelöscht`];
  const {id:_id,text:current,...extra}=now;
  return canonical({text:current,extra})===canonical({text:before.text,extra:before.extra})?[]:[`${alias}: Ausgangsidee inzwischen bearbeitet`];
 });
}
/** Preserve occupied foreign fields, including future versions of our metadata. */
export function withOrigin(entry:IdeaEntry,origin:Record<string,unknown>):IdeaEntry {
 let field='stromscriptFeedback',index=0,prior:unknown[]=[],envelope:Record<string,unknown>={};
 while(entry[field]!==undefined){const value=entry[field];if(record(value)&&value.format==='stromscript.idea-feedback'&&value.version===1&&Array.isArray(value.items)){prior=value.items;envelope=value;break;}field=`stromscriptFeedback$${++index}`;}
 return {...entry,[field]:{...envelope,format:'stromscript.idea-feedback',version:1,items:[...prior,origin]}};
}
export function origins(entry:IdeaEntry):Record<string,unknown>[] {return Object.entries(entry).filter(([k,v])=>/^stromscriptFeedback(?:\$\d+)?$/.test(k)&&record(v)&&v.format==='stromscript.idea-feedback'&&v.version===1&&Array.isArray(v.items)).flatMap(([,v])=>(v as any).items.filter(record));}
/** Validate the entire batch before making any change. One caller transaction
 * commits both ideas and applied receipts; undo restores both together. */
export function applySuggestions(store:ConsultationStore,requestId:string,entries:IdeaEntry[],choices:Choice[],makeId:()=>string=()=>crypto.randomUUID()):{store:ConsultationStore;entries:IdeaEntry[]}{
 if(!choices.length)fail('Bitte konkrete Vorschläge auswählen.');
 const request=store.requests.find(r=>r.id===requestId)??fail('Auftrag nicht mehr vorhanden.');
 const seen=new Set<string>(),revising=new Set<string>();
 const actions=choices.map(choice=>{
  const key=choice.replyId+'/'+choice.suggestionId;if(seen.has(key))fail('Ein Vorschlag wurde mehrfach ausgewählt.');seen.add(key);
  const reply=request.replies.find(r=>r.id===choice.replyId)??fail('Antwort nicht mehr vorhanden.');
  const suggestion=reply.feedback.suggestions.find(s=>s.id===choice.suggestionId)??fail('Vorschlag nicht mehr vorhanden.');
  if(Object.hasOwn(reply.applied,suggestion.id))fail('Dieser Vorschlag wurde bereits übernommen.');
  if(!['normal','alternative'].includes(choice.mode))fail('Ungültige Übernahmeart.');
  if(conflicts(request,suggestion,entries).length&&choice.mode!=='alternative')fail('Ausgangsidee verändert oder gelöscht. Bitte als neue Alternative übernehmen.');
  if(suggestion.type==='revise'&&choice.mode==='normal'){const target=suggestion.target_ids[0];if(revising.has(target))fail('Mehrere Fassungen derselben Idee: bitte nur eine überarbeiten und weitere ausdrücklich als neue Alternative übernehmen.');revising.add(target);}
  return {choice,reply,suggestion};
 });
 let nextEntries=structuredClone(entries);const next=structuredClone(store),nextRequest=next.requests.find(r=>r.id===requestId)!;
 for(const {choice,reply,suggestion:s}of actions){
  const targetIds=s.target_ids.map(alias=>request.snapshot.find(s=>s.alias===alias)!.id);
  const origin={requestId,replyId:reply.id,suggestionId:s.id,source:reply.source,advisor:s.advisor,type:s.type,text:s.text,reason:s.reason,targetIds,mode:choice.mode,at:new Date().toISOString()};
  let affected:string[];
  if(s.type==='add'||choice.mode==='alternative'){
   const id=makeId();nextEntries.push(withOrigin({id,text:s.text},origin));affected=[id];
  }else{
   affected=targetIds;
   nextEntries=nextEntries.map(entry=>!targetIds.includes(entry.id)?entry:withOrigin({...entry,...(s.type==='revise'?{text:s.text}:{})},origin));
  }
  nextRequest.replies.find(r=>r.id===reply.id)!.applied[s.id]={ideaIds:affected,mode:choice.mode,at:origin.at};
 }
 validateStore(next);return {store:next,entries:nextEntries};
}
