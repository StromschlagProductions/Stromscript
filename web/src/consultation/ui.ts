import {coreEnabled,coreLifetime} from '../extensions/core';
import type {Ideas} from '../ideas';
import type {IdeaEntry} from '../model';
import {activeEntry,currentView,persistWorkspace} from '../workspace';
import {el,button,modal,choose,area,input} from '../dialog';
import {registerDialogGuard} from '../dialog-guards';
import {showStoryPortraits} from '../story-assistants';
import {models,getModel} from '../narrative-timeline/models';
import {readPreferences} from '../narrative-timeline/preferences';
import {readStore,validateStore,snapshots,addReply,applySuggestions,conflicts,withOrigin,origins,limits,type Request,type Choice,type Task,type Extent,type Reply} from './contracts';
import {composePrompt,taskLabels,extentLabels} from './prompt';
import './consultation.css';

const controllers=new WeakMap<Ideas,ReturnType<typeof controller>>();
function instance(ideas:Ideas){let c=controllers.get(ideas);if(!c){c=controller(ideas);controllers.set(ideas,c);}return c;}
export const askIdeas=(ideas:Ideas,task:Task='discuss')=>{if(coreEnabled('assistants'))instance(ideas).ask(task);};
export function initializeIdeaConsultation(ideas:Ideas){
 const c=instance(ideas);
 coreLifetime('assistants',()=>{const handler=(event:Event)=>{const detail=(event as CustomEvent).detail;if(detail?.owner!==activeEntry()?.id)return;if(detail.action==='notes')c.annotations(detail.ideaId);else c.ask('discuss');};window.addEventListener('strom-idea-consultation',handler);return()=>{window.removeEventListener('strom-idea-consultation',handler);c.close();};});
}
/** Exactly the requested compact accesses, beside the existing portraits. */
export function mountConsultationAccess(parent:HTMLElement,ideas:Ideas){
 if(!coreEnabled('assistants'))return;
 const host=el('div',parent);host.className='consultation-access';
 button(host,'George & Steven fragen …',()=>askIdeas(ideas));
}
function controller(ideas:Ideas){
 let current:HTMLDialogElement|undefined,generation=0;
 const entries=():IdeaEntry[]=>{const list=ideas.entries().map(({id,text,extra})=>({...extra,id,text}));return list.length===1&&!list[0].text?[]:list;};
 const store=()=>readStore(ideas.consultationData(),ideas.projectId());
 const persist=async()=>{ideas.flush();await persistWorkspace(false);};
 const errorText=(error:unknown)=>error instanceof Error?error.message:String(error);
 function close(){current?.close();current=undefined;generation++;}
 window.addEventListener('strom-document-changed',()=>{if(current&&(current as any).consultationOwner!==activeEntry())close();});
 window.addEventListener('strom-document-replaced',close);
 function open(title:string){
  close();const owner=activeEntry(),token=++generation;
  if(!owner||!ideas.enabled()||!coreEnabled('assistants'))throw Error('Bitte zuerst ein Projekt öffnen.');
  const d=modal(title);current=d;d.classList.add('consultation-dialog');(d as any).consultationOwner=owner;
  const valid=()=>current===d&&d.isConnected&&generation===token&&activeEntry()===owner&&ideas.enabled();
  registerDialogGuard(d,valid);
  const status=el('p',d);status.className='consultation-status';status.role='status';
  const say=(message:string,error=false)=>{if(!valid())return;status.textContent=message;status.role=error?'alert':'status';};
  let busy=false,idle:(()=>void)|undefined;
  const run=async(work:()=>void|Promise<void>)=>{if(!valid()||busy)return;busy=true;d.setAttribute('aria-busy','true');try{await work();}catch(e){say(errorText(e),true);}finally{busy=false;if(valid()){d.removeAttribute('aria-busy');idle?.();}}};
  const action=(parent:Element,label:string,work:()=>void|Promise<void>)=>{const b=button(parent,label,()=>void run(work));b.type='button';return b;};
  d.addEventListener('close',()=>{if(current===d){current=undefined;generation++;}});
  return {d,owner,valid,say,run,action,busy:()=>busy,onIdle(fn:()=>void){idle=fn;}};
 }
 function ask(task:Task='discuss'){
  if(!activeEntry())return;
  const c=open('George & Steven fragen');const {d}=c;
  showStoryPortraits(d);
  el('p',d,'STROMSCRIPT stellt deinen Auftrag zusammen. Du kopierst ihn selbst in eine externe KI und bringst die Antwort zurück. An eine KI wird nichts automatisch übertragen. Deine bestehenden Projekt-Speicherwege gelten weiter.');
  try{store();}catch(e){c.say(errorText(e),true);return;}
  const history=el('div',d);history.className='consultation-actions';
  c.action(history,'Antwort mitbringen …',()=>bring());c.action(history,'Aufträge & Notizen öffnen',()=>requests());
  const fields=el('fieldset',d);el('legend',fields,'Auftrag zusammenstellen');
  const selection=el('section',fields);el('h3',selection,'Ideen für diesen Auftrag');
  el('p',selection,'Übergabereihenfolge: Reihenfolge der ausgewählten Ideen im Pool. Keine Sortierung nach Zeitposition.');
  const selectionActions=el('div',selection);selectionActions.className='consultation-actions';
  const list=el('ol',selection);list.className='consultation-selection';
  const count=el('p',selection);count.role='status';
  const ids=ideas.selection.ids();let anchor:string|undefined,draft:Request|undefined,saved=false,edited=false,stale=false,ownChange=false;
  const id=crypto.randomUUID();
  const taskField=choose(fields,'Aufgabe',Object.entries(taskLabels) as [string,string][],task,()=>update());
  const question=area(fields,'Eigene Frage','',()=>update());question.maxLength=16000;question.oninput=()=>update();
  const modelField=choose(fields,'Erzählmodell',[['none','Ohne Modell'],...models.map(m=>[m.id,m.name] as [string,string])],'none',()=>update());
  const extent=choose(fields,'Antwortumfang',Object.entries(extentLabels) as [string,string][],'normal',()=>update());
  const sequenceLabel=el('label',fields);const sequence=el('input',sequenceLabel);sequence.type='checkbox';el('span',sequenceLabel,'Diese Reihenfolge ist meine geplante Handlungsabfolge');sequence.onchange=()=>update();
  const hint=el('p',d);hint.className='consultation-hint';
  const preview=area(d,'Vollständige bearbeitbare Prompt-Vorschau','',()=>{});preview.className='consultation-prompt';
  preview.oninput=()=>{edited=true;};
  c.action(d,'Vorschau neu erstellen (manuelle Änderungen ersetzen)',()=>{edited=false;stale=false;generate();});
  const copy=c.action(d,'Prompt kopieren',async()=>{
   if(!draft||stale)throw Error('Bitte Auswahl und Auftrag prüfen und die Vorschau neu erstellen.');
   if(!preview.value.includes(id)||new TextEncoder().encode(preview.value).length>200000)throw Error('Die Auftragskennung muss im Prompt erhalten bleiben; höchstens 200 KB.');
   if(!saved){
    const next=structuredClone(store());if(next.requests.length>=limits.requests)throw Error('Die Beratungsablage hat ihre Auftragsgrenze erreicht.');
    draft.prompt=preview.value;next.requests.push(draft);validateStore(next);ownChange=true;ideas.commitConsultation(next);ownChange=false;
    saved=true;fields.disabled=true;preview.readOnly=true;
   }
   await persist();if(!c.valid())return;
   try{if(!navigator.clipboard?.writeText)throw Error();await navigator.clipboard.writeText(preview.value);if(c.valid())c.say('Auftrag lokal gespeichert und Prompt kopiert.');}
   catch{if(c.valid()){preview.focus();preview.select();c.say('Auftrag lokal gespeichert. Automatisches Kopieren ist nicht verfügbar: markierten Prompt mit Strg+C oder der Kopierfunktion deines Geräts kopieren.');}}
  });
  c.action(d,'Antwort zu diesem Auftrag mitbringen …',async()=>{if(!saved)throw Error('Bitte den Auftrag zuerst mit „Prompt kopieren“ speichern.');await persist();if(c.valid())bring(id);});
  function chooseIds(next:Iterable<string>){ids.clear();for(const id of next)ids.add(id);ideas.selection.set(ids);refreshChecks();update();}
  c.action(selectionActions,'Alle Ideen auswählen',()=>chooseIds(entries().map(e=>e.id)));
  c.action(selectionActions,'Keine Ideen auswählen',()=>chooseIds([]));
  function refreshChecks(){for(const box of list.querySelectorAll<HTMLInputElement>('input[type=checkbox]'))box.checked=ids.has(box.dataset.id!);count.textContent=`${ids.size} Ideen ausgewählt`;}
  function renderSelection(){
   list.replaceChildren();const pool=entries();const known=new Set(pool.map(e=>e.id));for(const id of ids)if(!known.has(id))ids.delete(id);
   if(!pool.length)el('p',list,'Der Ideenpool ist leer. Schreibe zuerst einen Gedanken im Ideenpool.');
   for(const [index,entry]of pool.entries()){
    const item=el('li',list),label=el('label',item),box=el('input',label);box.type='checkbox';box.dataset.id=entry.id;box.setAttribute('aria-label',`Idee ${index+1} für Auftrag auswählen`);
    el('span',label,entry.text||'(leerer Gedanke)');
    const context={category:entry.category??null,planning:entry.plan??null,modelRole:entry.modelRole??null};
    if(Object.values(context).some(v=>v!==null))el('small',item,'Getrennter Kontext: '+JSON.stringify(context));
    box.onclick=e=>{const start=pool.findIndex(e=>e.id===anchor);const range=e.shiftKey&&start>=0?pool.map(e=>e.id).slice(Math.min(start,index),Math.max(start,index)+1):[entry.id];for(const at of range)if(box.checked)ids.add(at);else ids.delete(at);anchor=entry.id;ideas.selection.set(ids);refreshChecks();update();};
   }refreshChecks();
  }
  function generate(){
   if(saved)return;try{
    const snapshot=snapshots(entries(),ids);if(!snapshot.length){draft=undefined;preview.value='';hint.textContent='Bitte Ideen auswählen. Ohne Auswahl wird niemals der ganze Pool übergeben.';copy.disabled=true;return;}
    if(snapshot.length>limits.selected||JSON.stringify(snapshot).length>125000)throw Error('Die Auswahl ist zu umfangreich. Bitte weniger Ideen übergeben (höchstens 100 / 125.000 Zeichen einschließlich Metadaten).');
    if(taskField.value==='question'&&!question.value.trim())throw Error('Bitte eine eigene Frage eingeben.');
    const model=modelField.value==='none'?null:structuredClone(getModel(modelField.value,readPreferences(currentView().narrativeTimeline).custom)) as unknown as Record<string,unknown>;
    draft={id,version:1,templateVersion:1,feedbackVersion:1,projectId:store().projectId,createdAt:new Date().toISOString(),snapshot,task:taskField.value as Task,question:question.value,extent:extent.value as Extent,sequence:sequence.checked,planning:structuredClone(ideas.plan()),model,prompt:'',replies:[]};
    draft.prompt=composePrompt(draft);preview.value=draft.prompt;stale=false;copy.disabled=false;hint.textContent='„Prompt kopieren“ speichert diesen Auftrag. Die Vorschau enthält den vollständigen Prompt. Externe KIs können Umfangs- und Qualitätswünsche verfehlen.';
   }catch(e){draft=undefined;copy.disabled=true;hint.textContent=errorText(e);}
  }
  function update(){if(saved)return;if(edited){stale=true;copy.disabled=true;hint.textContent='Auswahl oder Optionen geändert. Die manuell bearbeitete Vorschau bleibt erhalten; bitte bewusst neu erstellen.';}else generate();}
  renderSelection();generate();
  let content=ideas.view.state.doc.content;
  const unsubscribe=ideas.onChange(()=>{if(!c.valid()||saved||ownChange||content===ideas.view.state.doc.content)return;content=ideas.view.state.doc.content;renderSelection();stale=true;copy.disabled=true;hint.textContent='Der Ideenpool wurde geändert. Bitte Auswahl prüfen und Vorschau neu erstellen.';});
  d.addEventListener('close',unsubscribe,{once:true});
 }
 function requests(){
  const c=open('Aufträge & Notizen');showStoryPortraits(c.d);
  try{const data=store();if(!data.requests.length)el('p',c.d,'Noch kein Beratungsauftrag gespeichert. Wähle Ideen und kopiere zuerst einen Prompt.');
   for(const r of [...data.requests].reverse()){
    const row=el('section',c.d);el('h3',row,`${taskLabels[r.task]} · ${r.snapshot.length} Ideen`);el('p',row,`${r.createdAt} · ${r.replies.length} Antworten · ${r.id}`);
    c.action(row,'Notizen öffnen',()=>notebook(r.id));c.action(row,'Antwort mitbringen …',()=>bring(r.id));
    const detail=el('details',row);el('summary',detail,'Gespeicherten Auftrag vollständig ansehen');const p=area(detail,'Gespeicherter Prompt',r.prompt,()=>{});p.readOnly=true;
   }
   c.action(c.d,'Neuer Auftrag',()=>ask());
  }catch(e){c.say(errorText(e),true);}
 }
 function bring(requestId?:string){
  const c=open('Antwort mitbringen');const {d}=c;
  let data;try{data=store();}catch(e){c.say(errorText(e),true);return;}
  if(!data.requests.length){el('p',d,'Noch kein Auftrag gespeichert. Bitte zuerst Ideen auswählen und einen Prompt kopieren.');c.action(d,'Auftrag erstellen',()=>ask());return;}
  el('p',d,'Wähle den ursprünglichen Auftrag und füge die vollständige Antwort ein. Format und Bezüge werden geprüft; die inhaltliche Vollständigkeit oder Qualität einer KI-Antwort kann STROMSCRIPT nicht bestätigen.');
  const target=choose(d,'Auftrag',data.requests.map(r=>[r.id,`${taskLabels[r.task]} · ${r.createdAt} · ${r.id}`]),requestId??data.requests.at(-1)!.id,()=>{});
  const source=input(d,'Quelle (optional)','',()=>{});source.maxLength=200;
  const raw=area(d,'Vollständige Antwort einfügen','',()=>{});raw.className='consultation-response';
  el('p',d,'Ein einzelner Antwortblock oder reiner Datentext wird erkannt. Zusätzlicher Chattext bleibt als Original zugänglich und wird nicht automatisch zu Vorschlägen.');
  let duplicateId:string|undefined;
  const existing=c.action(d,'Vorhandene Antwort öffnen',async()=>{if(!duplicateId)return;await persist();if(c.valid())notebook(target.value,duplicateId);});existing.hidden=true;
  const explicit=c.action(d,'Identische Rückgabe bewusst als weitere Antwort speichern',()=>accept(true));explicit.hidden=true;
  c.action(d,'Antwort prüfen und speichern',()=>accept(false));
  async function accept(force:boolean){
   const result=addReply(store(),target.value,raw.value,source.value,crypto.randomUUID(),force);
   if(result.duplicate){duplicateId=result.replyId;existing.hidden=false;explicit.hidden=false;c.say('Diese Vorschläge sind für den Auftrag bereits vorhanden. Nichts wurde doppelt übernommen. Der eingefügte Originaltext bleibt hier; zum Speichern als getrennte Antwort ist eine bewusste Entscheidung nötig.');return;}
   ideas.commitConsultation(result.store);await persist();if(c.valid())notebook(target.value,result.replyId);
  }
 }
 function notebook(requestId:string,focusReply?:string){
  const c=open('Notizen von George & Steven');const {d}=c;showStoryPortraits(d);d.classList.add('consultation-notebook');
  const top=el('div',d);top.className='consultation-actions';
  c.action(top,'Antwort mitbringen …',()=>bring(requestId));c.action(top,'Andere Aufträge',requests);
  c.action(top,'Rückgängig',async()=>{ideas.history('undo');await persist();if(c.valid())render();});
  c.action(top,'Wiederholen',async()=>{ideas.history('redo');await persist();if(c.valid())render();});
  c.action(top,'Lokal sichern',async()=>{await persist();c.say('Notizen lokal gespeichert.');});
  const filter=choose(d,'Antwort anzeigen',[['all','Alle Antworten']],focusReply??'all',()=>render());
  let initialReply=focusReply??'all';
  const selectedCount=el('p',d);selectedCount.role='status';
  const reading=el('div',d);reading.className='consultation-reading';
  const selected=new Map<string,Choice>();let selectedText='',selectedReply='';
  const own=c.action(top,'Als eigene Idee übernehmen …',()=>{
   const selection=getSelection();if(!selectedText&&selection?.rangeCount){const range=selection.getRangeAt(0),ancestor=range.commonAncestorContainer instanceof Element?range.commonAncestorContainer:range.commonAncestorContainer.parentElement;const prose=ancestor?.closest<HTMLElement>('.consultation-prose');if(prose&&reading.contains(prose)){selectedText=selection.toString();selectedReply=prose.dataset.reply!;}}
   if(!selectedText.trim())throw Error('Bitte zuerst Beratungstext im Lesebereich markieren.');
   ownIdea(requestId,selectedReply,selectedText);
  });
  own.onpointerdown=()=>{selectedText='';selectedReply='';const selection=getSelection();if(!selection?.rangeCount)return;const range=selection.getRangeAt(0),ancestor=range.commonAncestorContainer instanceof Element?range.commonAncestorContainer:range.commonAncestorContainer.parentElement;const prose=ancestor?.closest<HTMLElement>('.consultation-prose');if(prose&&reading.contains(prose)){selectedText=selection.toString();selectedReply=prose.dataset.reply!;}};
  const apply=c.action(d,'Ausgewählte Änderungen übernehmen',async()=>{
   const result=applySuggestions(store(),requestId,entries(),[...selected.values()]);ideas.commitConsultation(result.store,result.entries);selected.clear();await persist();if(c.valid()){render();c.say('Ausgewählte Änderungen lokal gespeichert. Rückgängig und Wiederholen bleiben verfügbar.');}
  });
  let lastData:unknown,lastContent:unknown;
  function render(){
   if(!c.valid())return;reading.replaceChildren();lastData=ideas.consultationData();lastContent=ideas.view.state.doc.content;
   try{
    const request=store().requests.find(r=>r.id===requestId);if(!request){el('p',reading,'Dieser Auftrag wurde rückgängig gemacht oder ist nicht mehr vorhanden.');apply.disabled=true;return;}
    const value=filter.value||initialReply;initialReply='all';filter.replaceChildren(new Option('Alle Antworten','all'),...request.replies.map(r=>new Option(r.source||`Antwort vom ${r.receivedAt}`,r.id)));filter.value=request.replies.some(r=>r.id===value)?value:'all';
    if(!request.replies.length)el('p',reading,'Noch keine Antwort vorhanden. Mit „Antwort mitbringen …“ fügst du eine externe Antwort hinzu.');
    const available=new Set<string>();
    for(const reply of request.replies){
     for(const s of reply.feedback.suggestions)if(!Object.hasOwn(reply.applied,s.id))available.add(reply.id+'/'+s.id);
     if(filter.value!=='all'&&filter.value!==reply.id)continue;
     const article=el('article',reading);article.className='consultation-answer';
     el('h3',article,reply.source||'Antwort ohne Quellenbezeichnung');el('p',article,reply.receivedAt);
     c.action(article,'Quelle bearbeiten …',()=>editSource(requestId,reply));
     if(reply.duplicateOf)el('p',article,'Identische Rückgabe ausdrücklich als weitere Antwort gespeichert. Vorschläge haben getrennte Antwortkennungen.');
     const prose=el('section',article);prose.className='consultation-prose';prose.dataset.reply=reply.id;
     for(const advisor of ['George','Steven'] as const){el('h4',prose,advisor);el('p',prose,reply.feedback.consultation[advisor]);}
     if(reply.feedback.questions.length){el('h4',article,'Rückfragen');const q=el('ul',article);for(const question of reply.feedback.questions)el('li',q,question);}
     if(reply.outside)el('p',article,'Zusätzlicher Text außerhalb des Antwortblocks ist im vollständigen Original erhalten. Er wird nicht automatisch zu Vorschlägen.');
     const original=el('details',article);el('summary',original,'Vollständige Originalantwort und Begleittext');const raw=area(original,'Originalantwort',reply.raw,()=>{});raw.readOnly=true;
     el('h4',article,'Konkrete Vorschläge');
     for(const suggestion of reply.feedback.suggestions){
      const card=el('section',article);card.className='consultation-suggestion';const key=reply.id+'/'+suggestion.id,chosen=selected.has(key);
      const label=el('label',card),check=el('input',label);check.type='checkbox';check.checked=chosen;check.disabled=Object.hasOwn(reply.applied,suggestion.id);check.setAttribute('aria-label',`${reply.source||'Antwort'} · ${suggestion.id} auswählen`);
      el('strong',label,`${suggestion.advisor} · ${{add:'Neue Idee',revise:'Alternativfassung',comment:'Anmerkung'}[suggestion.type]}`);
      const changed=conflicts(request,suggestion,entries());
      if(check.disabled){el('p',card,'Bereits übernommen');selected.delete(key);}
      if(changed.length){const warning=el('p',card,changed.join(' · ')+'. Der aktuelle Autorentext wird nicht überschrieben.');warning.className='consultation-conflict';}
      if(suggestion.type==='revise'){
       const before=request.snapshot.find(s=>s.alias===suggestion.target_ids[0])!;
       el('h5',card,'Ursprüngliche Fassung');el('p',card,before.text);el('h5',card,'Aktuelle Fassung');el('p',card,entries().find(e=>e.id===before.id)?.text??'(gelöscht)');el('h5',card,'Vorgeschlagene Fassung');
      }else for(const alias of suggestion.target_ids){const before=request.snapshot.find(s=>s.alias===alias)!;el('p',card,`Bezug ${alias}: ${before.text}`);}
      el('p',card,suggestion.text);el('h5',card,'Begründung, Vorbehalte & Recherche');el('p',card,suggestion.reason);
      const mode=choose(card,'Übernahmeart',[['normal',suggestion.type==='comment'?'Als Anmerkung erhalten':suggestion.type==='revise'?'Vorhandene Idee überarbeiten':'Neue Idee anlegen'],['alternative','Als neue alternative Idee anlegen']],selected.get(key)?.mode??'normal',()=>{if(selected.has(key))selected.set(key,{replyId:reply.id,suggestionId:suggestion.id,mode:mode.value as Choice['mode']});});mode.disabled=check.disabled;
      check.onchange=()=>{if(check.checked)selected.set(key,{replyId:reply.id,suggestionId:suggestion.id,mode:mode.value as Choice['mode']});else selected.delete(key);apply.disabled=!selected.size;selectedCount.textContent=`${selected.size} Vorschläge ausgewählt`;};
     }
    }
    for(const key of selected.keys())if(!available.has(key))selected.delete(key);apply.disabled=!selected.size;selectedCount.textContent=`${selected.size} Vorschläge ausgewählt`;
   }catch(e){c.say(errorText(e),true);apply.disabled=true;}
  }
  render();
  c.onIdle(()=>{if(lastData!==ideas.consultationData()||lastContent!==ideas.view.state.doc.content)render();});
  const unsubscribe=ideas.onChange(()=>{if(c.valid()&&!c.busy()&&(lastData!==ideas.consultationData()||lastContent!==ideas.view.state.doc.content))render();});d.addEventListener('close',unsubscribe,{once:true});
 }
 function editSource(requestId:string,reply:Reply){
  const c=open('Quelle bearbeiten');const source=input(c.d,'Quellenbezeichnung',reply.source,()=>{});source.maxLength=200;
  c.action(c.d,'Quelle speichern',async()=>{const next=structuredClone(store()),target=next.requests.find(r=>r.id===requestId)?.replies.find(r=>r.id===reply.id);if(!target||target.source!==reply.source)throw Error('Die Antwort wurde inzwischen geändert. Bitte erneut öffnen.');target.source=source.value;ideas.commitConsultation(next);await persist();if(c.valid())notebook(requestId,reply.id);});
 }
 function ownIdea(requestId:string,replyId:string,text:string){
  if(text.length>12000)throw Error('Bitte höchstens 12.000 Zeichen Beratungstext markieren.');
  const c=open('Als eigene Idee übernehmen');el('p',c.d,'Bewusst markierter Beratungstext, keine automatische Extraktion. Du kannst ihn vor der Übernahme bearbeiten.');
  const value=area(c.d,'Text der eigenen Idee',text,()=>{});value.maxLength=12000;
  c.action(c.d,'Eigene Idee anlegen',async()=>{if(!value.value.trim()||value.value.length>12000)throw Error('Bitte einen Ideentext mit höchstens 12.000 Zeichen eingeben.');const data=store(),reply=data.requests.find(r=>r.id===requestId)?.replies.find(r=>r.id===replyId);if(!reply)throw Error('Antwort nicht mehr vorhanden.');const next=[...entries(),withOrigin({id:crypto.randomUUID(),text:value.value},{requestId,replyId,source:reply.source,advisor:'Eigene Auswahl',type:'excerpt',text,reason:'Vom Autor markierter und gegebenenfalls bearbeiteter Beratungstext.'})];ideas.commitConsultation(data,next);await persist();if(c.valid())notebook(requestId,replyId);});
 }
 function annotations(id:string){
  if(!activeEntry())return;const c=open('Anmerkungen & Herkunft');const idea=entries().find(e=>e.id===id);if(!idea){c.say('Die Idee ist nicht mehr vorhanden.',true);return;}
  c.d.classList.add('consultation-notebook');el('h3',c.d,idea.text||'(leere Idee)');
  let known:Request[]=[];try{known=store().requests;}catch{/* Foreign/future project values stay untouched; copied annotations remain readable. */}
  for(const origin of origins(idea)){
   const item=el('section',c.d);el('h4',item,[origin.source,origin.advisor].filter(v=>typeof v==='string').join(' · ')||'Herkunft');
   if(typeof origin.text==='string')el('p',item,origin.text);if(typeof origin.reason==='string')el('p',item,origin.reason);
   if(typeof origin.requestId==='string'&&known.some(r=>r.id===origin.requestId))c.action(item,'Zugehörige Notizen öffnen',()=>notebook(origin.requestId as string,origin.replyId as string));
  }
 }
 return {ask,annotations,close};
}
