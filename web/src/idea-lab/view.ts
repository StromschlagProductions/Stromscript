import {appendExtensionContext} from '../extensions/surfaces';
import {coreEnabled} from '../extensions/core';
import {heldBy} from '../pointer-hold';
import {el,button} from '../dialog';
import {presentDialog} from '../window-frame';
import {claimContextMenu} from '../context-menu';
import type {Ideas} from '../ideas';
import {recentEntries} from '../workspace';
import {labService as service} from './service';
import {labSort,type LabDrop} from './sort';
import {copyLabNote} from './project-copy';
import {uuid,primary,dotKey,collectionIds,noteIds,noteDeleted,hasDeletion,writeCollection,writeNote,deleteNote,deleteCollection,restoreNote,restoreCollection,duplicateNote,resolveNote,exportCollection,type LabData,type Note} from './model';
import type {LabSnapshot} from './store';
import './view.css';
import {paneSplitter} from '../pane-splitter';
const positions=new Map<string,{collection?:string;note?:string;start?:number;end?:number;scroll?:number}>();
let lastTextControl:HTMLInputElement|HTMLTextAreaElement|undefined;
/** Menu history follows the plain text field; it must never undo a hidden script. */
export function labHistory(direction:'undo'|'redo'){
 if(!document.body.classList.contains('idea-lab-active'))return false;
 if(lastTextControl?.isConnected&&!lastTextControl.readOnly&&!lastTextControl.disabled){lastTextControl.focus({preventScroll:true});document.execCommand(direction);}
 return true;
}
export function mountLab(host:HTMLElement,ideas:Ideas){
 const root=el('section',host);root.className='idea-lab';root.setAttribute('aria-label','Idea Lab');
 const head=el('div',root);head.className='lab-head';el('h1',head,'Idea Lab');
 const status=el('p',head,'Lokale Ablage wird geöffnet …');status.className='lab-status';status.setAttribute('role','status');
 const layout=el('div',root);layout.className='lab-layout';
 const left=el('section',layout);left.className='lab-sidebar';left.setAttribute('aria-label','Sammlungen und Notizen');
 const controls=el('div',left);controls.className='lab-controls';
 const create=button(controls,'+ Sammlung',()=>void perform(newCollection));
 // Available as soon as the local store has been read; an earlier click had no effect.
 create.disabled=true;
 const trash=button(controls,'Papierkorb',()=>{inTrash=!inTrash;render();});trash.setAttribute('aria-pressed','false');
 const scopeSelect=el('select',left);scopeSelect.className='lab-scope';scopeSelect.setAttribute('aria-label','Idea-Lab-Speicherbereich');scopeSelect.hidden=true;
 const tree=el('div',left);tree.className='lab-tree';tree.setAttribute('aria-label','Sammlungen');
 const newNoteButton=button(left,'+ Neue Notiz',()=>void perform(()=>selectedCollection&&newNote(selectedCollection)));newNoteButton.className='lab-new-note';
 const pane=el('section',layout);pane.className='lab-note';pane.setAttribute('aria-label','Notiz');
 // Divider between list and writing surface, independent of the main navigation.
 const scale=()=>Number(getComputedStyle(document.documentElement).getPropertyValue('--ui-scale'))||1;
 const divider=paneSplitter({parent:left,label:'Breite der Sammlungsliste',key:'stromscript-lab-list-width',width:()=>left.getBoundingClientRect().width,
  bounds:()=>[190*scale(),layout.getBoundingClientRect().width-320*scale()],
  apply:width=>{if(width===undefined)layout.style.removeProperty('--lab-list-width');else layout.style.setProperty('--lab-list-width',width+'px');}});
 const layoutSize=new ResizeObserver(()=>divider.refresh());layoutSize.observe(layout);
 const noteBar=el('div',pane);noteBar.className='lab-note-bar';
 const title=el('input',noteBar);title.type='text';title.setAttribute('aria-label','Notiztitel');title.placeholder='Notiztitel';title.maxLength=4096;
 const more=button(noteBar,'⋯',()=>{if(selectedNote)menu('notes',selectedNote,more);});more.setAttribute('aria-label','Notizaktionen');
 const conflict=button(pane,'Konfliktfassungen',()=>void perform(()=>versions(selectedNote!)));conflict.className='lab-conflicts';conflict.hidden=true;
 const body=el('textarea',pane);body.className='lab-text';body.setAttribute('aria-label','Notiztext');body.placeholder='Gedanken festhalten …';body.spellcheck=true;
 title.onfocus=()=>{lastTextControl=title;};body.onfocus=()=>{lastTextControl=body;};
 const hint=el('p',pane,'Eine Sammlung anlegen oder eine Notiz auswählen.');hint.className='lab-empty';pane.append(status);
 const retry=button(head,'Lokale Sicherung erneut versuchen',()=>void perform(async()=>{await service.flush(undefined,true);await refresh();},true));retry.hidden=true;
 let snapshot:LabSnapshot|undefined,selectedCollection:string|undefined,selectedNote:string|undefined,inTrash=false,disposed=false,dragging=false,revision=0,error='',popup:HTMLElement|undefined;
 let typingUntil=0,refreshTimer:ReturnType<typeof setTimeout>|undefined;
 const dialogs=new Set<HTMLDialogElement>();
 const valid=(scope=snapshot?.space.id)=>{if(disposed||scope!==snapshot?.space.id||scope!==service.activeScope)throw Error('Der Idea-Lab-Bereich wurde inzwischen gewechselt.');};
 const closeMenu=()=>{popup?.remove();popup=undefined;};
 async function perform(action:()=>unknown,retry=false){closeMenu();const scope=snapshot?.space.id;try{if(!retry)await service.flush(scope);valid(scope);await refresh();valid(scope);error='';await action();if(!disposed)await refresh();}catch(e){if(!disposed){error=(e as Error).message;updateStatus();}}}
 async function refresh(){
  const token=++revision;try{await service.ready();const [next,spaces]=await Promise.all([service.store.snapshot(service.activeScope),service.store.spaces()]);if(disposed||token!==revision)return;
   if(snapshot?.space.id!==next.space.id){remember();if(snapshot&&selectedNote)service.forget(snapshot.space.id,selectedNote);service.reconcile(next);const saved=positions.get(next.space.id);selectedCollection=saved?.collection;selectedNote=saved?.note;inTrash=false;}
   snapshot=next;const scopes=spaces.map(space=>[space.label+(space.readOnly?' · Ausgangskopie':''),space.id] as const),scopeKey=JSON.stringify(scopes);
   // An opened selection list must survive a status report as well.
   if(scopeSelect.dataset.content!==scopeKey){scopeSelect.dataset.content=scopeKey;scopeSelect.replaceChildren(...scopes.map(([label,id])=>new Option(label,id)));}
   if(scopeSelect.value!==next.space.id)scopeSelect.value=next.space.id;scopeSelect.hidden=spaces.length<2;render();
  }catch(e){if(!disposed){error=(e as Error).message;updateStatus();}}
 }
 function remember(){if(snapshot)positions.set(snapshot.space.id,{collection:selectedCollection,note:selectedNote,start:body.selectionStart,end:body.selectionEnd,scroll:body.scrollTop});}
 scopeSelect.onchange=()=>{const destination=scopeSelect.value;void perform(async()=>{await service.select(destination);});};
 function updateStatus(){
  const scope=snapshot?.space.id,localFailure=scope&&service.localError(scope),sync=scope&&service.statuses.get(scope);
  const connectionError=service.connectionError?.key===service.connection()?.key?service.connectionError?.error:undefined;
  retry.hidden=!localFailure;status.classList.toggle('lab-error',!!(error||localFailure||sync&&sync.error||connectionError));
  const local=localFailure?'Lokale Sicherung fehlgeschlagen: '+localFailure:service.localPending(scope)?'Wird lokal gesichert …':'Lokal gesichert';
  const c=service.connection(),same=!!c&&snapshot?.space.binding?.root===c.root&&snapshot.space.binding.accountId===c.accountId;
  const outstanding=!!snapshot&&(snapshot.space.pending||service.localPending(scope)||service.latestRevision(scope!)>snapshot.space.revision);
  const drive=connectionError?'Drive-Verbindung: '+connectionError:!snapshot?.space.binding?'Nur auf diesem Gerät':!same?'Drive getrennt · lokale Daten bleiben erhalten':!navigator.onLine?'Offline · Drive-Abgleich ausstehend':sync&&sync.error?'Drive-Abgleich ausstehend: '+sync.error:sync&&sync.busy?'Drive-Abgleich läuft …':outstanding||!snapshot.space.receipt?'Drive-Abgleich ausstehend':'Drive-Stand bestätigt';
  status.textContent=error||(!snapshot?'Idea Lab konnte nicht geöffnet werden.':snapshot.space.readOnly?'Schreibgeschützte lokale Ausgangskopie':local+' · '+drive);
 }
 function render(){
  if(!snapshot)return;const data=snapshot.data,space=snapshot.space;
  create.disabled=!!space.readOnly;newNoteButton.disabled=!!space.readOnly||inTrash||!collectionIds(data).length;trash.setAttribute('aria-pressed',String(inTrash));
  if(selectedCollection&&(!data.collections[selectedCollection]||hasDeletion(data.collections[selectedCollection])!==inTrash))selectedCollection=undefined;
  selectedCollection??=collectionIds(data,inTrash)[0];
  if(selectedNote&&(!data.notes[selectedNote]||noteDeleted(data,selectedNote)!==inTrash))selectedNote=undefined;
  selectedNote??=noteIds(data,selectedCollection,inTrash)[0];
  if(!dragging)renderTree();
  const note=selectedNote?service.note(snapshot,selectedNote):undefined;
  const disabled=!note||inTrash||!!space.readOnly;title.disabled=disabled;body.readOnly=disabled;body.hidden=!note;title.hidden=!note;more.hidden=!note;hint.hidden=!!note;
  if(note){if(title.value!==note.title)title.value=note.title;if(body.value!==note.text){body.value=note.text;const saved=positions.get(space.id);if(saved?.note===selectedNote){body.setSelectionRange(Math.min(saved.start??0,body.value.length),Math.min(saved.end??0,body.value.length));body.scrollTop=saved.scroll??0;}}}
  const r=selectedNote&&data.notes[selectedNote];conflict.hidden=!r||r.values.length<2&&!r.values.some(v=>v.value.alternatives?.length);updateStatus();
 }
 function row(parent:HTMLElement,kind:'notes'|'collections',id:string,label:string){
  const r=el('div',parent);r.className='lab-row';r.dataset.labKind=kind;r.dataset.labId=id;r.classList.toggle('selected',kind==='notes'?id===selectedNote:id===selectedCollection);
  if(!inTrash&&!snapshot?.space.readOnly){const grip=button(r,'⠿',()=>{});grip.dataset.labGrip='';grip.setAttribute('aria-label',label+' verschieben');grip.title='Ziehen oder Aktionen → Nach oben/unten';}
  const icon=el('span',r);icon.className='lab-item-icon';icon.setAttribute('aria-hidden','true');icon.innerHTML=kind==='collections'?'<svg viewBox="0 0 24 24"><path d="M3 7V4h7l3 3h8v13H3z"/></svg>':'<svg viewBox="0 0 24 24"><path d="M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6"/></svg>';
  const select=button(r,label||'Ohne Titel',()=>{remember();if(selectedNote)service.forget(snapshot!.space.id,selectedNote,snapshot!.space.revision);if(kind==='collections'){selectedCollection=id;selectedNote=noteIds(snapshot!.data,id,inTrash)[0];}else{selectedNote=id;selectedCollection=primary(snapshot!.data.notes[id]).value.collectionId;}render();});select.className='lab-item-title';
  select.setAttribute('aria-current',String(kind==='notes'?id===selectedNote:id===selectedCollection));
  const actions=button(r,'⋯',()=>menu(kind,id,actions));actions.setAttribute('aria-label',label+' – Aktionen');
  r.oncontextmenu=e=>{e.preventDefault();menu(kind,id,r,e.clientX,e.clientY);};r.onkeydown=e=>{if(e.key==='ContextMenu'||e.shiftKey&&e.key==='F10'){e.preventDefault();menu(kind,id,r);}};
  return r;
 }
 /** Saving and syncing report several times a minute. Replacing the list then
  * loses a click between pressing and releasing the button, so rows stay in
  * place while only the selection differs, and wait for a pressed pointer. */
 let treeKey='';
 function markSelection(){
  for(const r of tree.querySelectorAll<HTMLElement>('.lab-row')){
   const on=r.dataset.labKind==='notes'?r.dataset.labId===selectedNote:r.dataset.labId===selectedCollection;
   r.classList.toggle('selected',on);r.querySelector('.lab-item-title')?.setAttribute('aria-current',String(on));
  }
 }
 function treeContent(){
  if(!snapshot)return '';const data=snapshot.data,current=snapshot;
  return JSON.stringify([current.space.id,!!current.space.readOnly,inTrash,collectionIds(data,inTrash).map(id=>[id,primary(data.collections[id]).value.title,noteIds(data,id,inTrash).map(note=>[note,service.note(current,note).title])]),
   inTrash?noteIds(data,undefined,true).map(id=>[id,data.notes[id].values.map(v=>v.value.collectionId),primary(data.notes[id]).value.title]):0]);
 }
 function renderTree(){
  const content=treeContent();
  if(content===treeKey){markSelection();return;}
  if(heldBy(tree,()=>{if(!disposed&&!dragging)renderTree();})){markSelection();return;}
  treeKey=content;
  tree.replaceChildren();if(!snapshot)return;const data=snapshot.data;
  for(const id of collectionIds(data,inTrash)){
   const group=el('div',tree);group.className='lab-group';group.dataset.collection=id;const collection=primary(data.collections[id]).value;
   row(group,'collections',id,collection.title);
   for(const note of noteIds(data,id,inTrash))row(group,'notes',note,service.note(snapshot,note).title);
  }
  if(inTrash){const orphans=noteIds(data,undefined,true).filter(id=>!collectionIds(data,true).some(parent=>data.notes[id].values.some(v=>v.value.collectionId===parent)));
   if(orphans.length){const group=el('div',tree);group.className='lab-trash-notes';el('h3',group,'Einzeln gelöschte Notizen');for(const id of orphans)row(group,'notes',id,primary(data.notes[id]).value.title);}}
  if(!tree.childElementCount)el('p',tree,inTrash?'Der Papierkorb ist leer.':'Noch keine Sammlung.');
 }
 function edit(){if(!snapshot||!selectedNote||inTrash||snapshot.space.readOnly)return;typingUntil=performance.now()+240;const r=snapshot.data.notes[selectedNote],note=service.note(snapshot,selectedNote);service.edit(snapshot.space.id,selectedNote,{...note,title:title.value,text:body.value},[dotKey(primary(r).dot)]);updateStatus();}
 title.oninput=edit;body.oninput=edit;
 function ask(label:string,initial='',options?:[string,string][],message?:string):Promise<string|undefined>{
  const scope=snapshot!.space.id,d=el('dialog',document.body);d.className='project-dialog lab-dialog';d.setAttribute('aria-label',label);el('h2',d,label);if(message)el('p',d,message);
  const field=options?el('select',d):el('input',d);field.setAttribute('aria-label',label);if(field instanceof HTMLSelectElement)for(const [id,title]of options!)field.add(new Option(title,id));else{field.type='text';field.maxLength=4096;}field.value=options&&!options.some(([id])=>id===initial)?options[0]?.[0]??'':initial;
  const done=()=>{try{valid(scope);d.close('ok');}catch{d.close();}};button(d,'Übernehmen',done);button(d,'Abbrechen',()=>d.close());field.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();done();}};
  dialogs.add(d);return new Promise(resolve=>{d.addEventListener('close',()=>{dialogs.delete(d);const value=d.returnValue==='ok'?field.value:undefined;d.remove();resolve(value);},{once:true});presentDialog(d);field.focus();if(field instanceof HTMLInputElement)field.select();});
 }
 async function change(action:(data:LabData,device:string)=>LabData){valid();const scope=snapshot!.space.id;if(selectedNote)service.forget(scope,selectedNote,snapshot!.space.revision);service.reconcile(await service.store.mutate(scope,action));}
 async function newCollection(){const scope=snapshot!.space.id,title=await ask('Sammlung benennen','Neue Sammlung');if(title===undefined)return;valid(scope);const id=uuid();await change((data,device)=>writeCollection(data,id,{title,order:collectionIds(data).length*100},device));selectedCollection=id;selectedNote=undefined;}
 async function newNote(collectionId:string){const scope=snapshot!.space.id,title=await ask('Notiz benennen','Neue Notiz');if(title===undefined)return;valid(scope);const id=uuid();await change((data,device)=>{if(hasDeletion(data.collections[collectionId]))throw Error('Die Sammlung liegt inzwischen im Papierkorb.');return writeNote(data,id,{title,text:'',collectionId,order:noteIds(data,collectionId).length*100},device);});selectedCollection=collectionId;selectedNote=id;await refresh();body.focus();}
 async function rename(kind:'notes'|'collections',id:string){const scope=snapshot!.space.id,register=snapshot!.data[kind][id],title=await ask(kind==='notes'?'Notiz umbenennen':'Sammlung umbenennen',primary<any>(register as any).value.title);if(title===undefined)return;valid(scope);await change((data,device)=>{const r=data[kind][id],v=primary<any>(r as any);return kind==='notes'?writeNote(data,id,{...v.value,title},device,[dotKey(v.dot)]):writeCollection(data,id,{...v.value,title},device,[dotKey(v.dot)]);});}
 async function move(target:LabDrop){await change((data,device)=>{
  const order=target.kind==='collections'?collectionIds(data):noteIds(data,target.collectionId);const filtered=order.filter(id=>id!==target.id),at=target.before?filtered.indexOf(target.before):filtered.length;if(at<0)return data;filtered.splice(at,0,target.id);
  let next=data;for(const [i,id]of filtered.entries()){const r=next[target.kind][id],v=primary<any>(r as any);next=target.kind==='collections'?writeCollection(next,id,{...v.value,order:i*100},device,[dotKey(v.dot)]):writeNote(next,id,{...v.value,collectionId:target.collectionId!,order:i*100},device,[dotKey(v.dot)]);}return next;
 });}
 function step(kind:LabDrop['kind'],id:string,direction:number){const collectionId=kind==='notes'?primary(snapshot!.data.notes[id]).value.collectionId:undefined;const list=kind==='notes'?noteIds(snapshot!.data,collectionId):collectionIds(snapshot!.data),index=list.indexOf(id),destination=index+direction;if(destination<0||destination>=list.length)return;return move({kind,id,collectionId,before:direction<0?list[destination]:list[destination+1]});}
 function menu(kind:'notes'|'collections',id:string,anchor:HTMLElement,x?:number,y?:number){
  closeMenu();const scope=snapshot!.space.id;popup=el('div',document.body);popup.className='lab-menu';popup.setAttribute('role','menu');claimContextMenu(popup);
  const add=(label:string,action:()=>unknown)=>{const b=button(popup!,label,()=>void perform(async()=>{valid(scope);return action();}));b.setAttribute('role','menuitem');return b;};
  if(inTrash){if(!snapshot!.space.readOnly){
   const parent=kind==='notes'?primary(snapshot!.data.notes[id]).value.collectionId:undefined;
   if(parent&&hasDeletion(snapshot!.data.collections[parent]))add('Sammlung und Notiz wiederherstellen',()=>change((data,device)=>restoreNote(restoreCollection(data,parent,device),id,device)));
   else add('Wiederherstellen',()=>change((data,device)=>kind==='notes'?restoreNote(data,id,device):restoreCollection(data,id,device)));
  }if(kind==='notes')add('Konfliktfassungen ansehen',()=>versions(id));}
  else{
   if(!snapshot!.space.readOnly){
    if(kind==='collections')add('Neue Notiz',()=>newNote(id));add('Umbenennen',()=>rename(kind,id));
    if(kind==='notes'){
     add('Duplizieren',async()=>{let created='';await change((data,device)=>{const copy=duplicateNote(data,id,device);created=copy.id;return copy.data;});selectedNote=created;});
     add('In Sammlung verschieben …',async()=>{const destination=await ask('Zielsammlung',primary(snapshot!.data.notes[id]).value.collectionId,collectionIds(snapshot!.data).map(c=>[c,primary(snapshot!.data.collections[c]).value.title]));if(destination){valid(scope);await move({kind,id,collectionId:destination});selectedCollection=destination;}});
    }
    add('Nach oben',()=>step(kind,id,-1));add('Nach unten',()=>step(kind,id,1));
   }
   if(kind==='notes'){
    if(coreEnabled('ideas')||coreEnabled('forge'))add('In Projekt übernehmen …',async()=>{const note=structuredClone(service.note(snapshot!,id));const target=await ask('Zielprojekt','new',[['new','Neues Projekt'],...recentEntries().map(e=>[e.id,e.name] as [string,string])],'Titel und vollständiger Text werden als ein Gedanke kopiert. Die Ursprungsnotiz bleibt erhalten.');if(target!==undefined){valid(scope);await copyLabNote(ideas,note,target,()=>valid(scope));}});
    const r=snapshot!.data.notes[id];if(r.values.length>1||r.values.some(v=>v.value.alternatives?.length))add('Konfliktfassungen',()=>versions(id));
   }else{
    add('Sammlung exportieren …',async()=>{const format=await ask('Exportformat','md',[['md','Markdown (.md)'],['txt','Klartext (.txt)']],'Textausgabe in sichtbarer Reihenfolge; kein vollständiges Backup der Verwaltungsdaten.');if(format){valid(scope);const data=(await service.store.snapshot(scope)).data,blob=new Blob([exportCollection(data,id,format==='md')],{type:'text/plain;charset=utf-8'}),url=URL.createObjectURL(blob),a=el('a',document.body);a.href=url;a.download=(primary(data.collections[id]).value.title.replace(/[\\/:*?"<>|\x00-\x1f]/g,'-')||'Sammlung')+'.'+format;a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}});
    if(snapshot!.data.collections[id].values.length>1)add('Sammlungsfassungen ansehen',()=>collectionVersions(id));
   }
   if(!snapshot!.space.readOnly)add(kind==='notes'?'Löschen':'Sammlung löschen',async()=>{const result=await ask(kind==='notes'?'Notiz löschen':'Sammlung löschen','cancel',[['cancel','Abbrechen'],['delete','In den Papierkorb verschieben']],kind==='notes'?'Die Notiz bleibt wiederherstellbar.':`${noteIds(snapshot!.data,id).length} Notizen gehören zur Sammlung. Sammlung und Inhalt bleiben gemeinsam wiederherstellbar.`);if(result==='delete'){valid(scope);await change((data,device)=>kind==='notes'?deleteNote(data,id,device):deleteCollection(data,id,device));}});
  }
  if(kind==='notes'&&!inTrash)appendExtensionContext(popup,()=>!disposed&&scope===snapshot?.space.id,()=>{const note=service.note(snapshot!,id),text=selectedNote===id&&body.selectionStart!==body.selectionEnd?body.value.slice(body.selectionStart,body.selectionEnd):note.text;return {text,title:note.title||text.slice(0,100)||'Notiz',source:{kind:'lab',name:'Idea Lab · '+note.title,scope,noteId:id,excerpt:text}};});
  const rect=anchor.getBoundingClientRect();popup.style.left=Math.max(4,Math.min(x??rect.left,innerWidth-popup.offsetWidth-8))+'px';popup.style.top=Math.max(4,Math.min(y??rect.bottom,innerHeight-popup.offsetHeight-8))+'px';popup.querySelector('button')?.focus();
 }
 async function versions(id:string){
  const scope=snapshot!.space.id,r=snapshot!.data.notes[id],d=el('dialog',document.body);d.className='project-dialog lab-versions';d.setAttribute('aria-label','Konfliktfassungen');el('h2',d,'Konfliktfassungen');el('p',d,'Alle Texte bleiben erhalten. Eine bewusst gewählte Fassung bewahrt die übrigen als Konfliktkopien.');dialogs.add(d);
  const show=(label:string,note:Pick<Note,'title'|'text'>)=>{el('h3',d,label+' · '+note.title);const area=el('textarea',d);area.readOnly=true;area.value=note.text;area.setAttribute('aria-label',label+' – Text');};
  for(const v of r.values){show(v.value.deleted?'Gelöschte Fassung':'Fassung '+dotKey(v.dot),v.value);if(!inTrash&&!snapshot!.space.readOnly)button(d,'Diese Fassung verwenden',()=>void perform(async()=>{valid(scope);await change((data,device)=>resolveNote(data,id,dotKey(v.dot),device));d.close();}));}
  const copies=new Map(r.values.flatMap(v=>(v.value.alternatives??[]).map(copy=>[copy.key,copy] as const)));
  for(const copy of copies.values()){show('Erhaltene Konfliktkopie '+copy.key,copy);if(!snapshot!.space.readOnly)button(d,'Als neue Notiz kopieren',()=>void perform(async()=>{valid(scope);const target=collectionIds(snapshot!.data).includes(copy.collectionId)?copy.collectionId:await ask('Zielsammlung','',collectionIds(snapshot!.data).map(c=>[c,primary(snapshot!.data.collections[c]).value.title]));if(target){valid(scope);const next=uuid();await change((data,device)=>writeNote(data,next,{title:copy.title,text:copy.text,collectionId:target,order:noteIds(data,target).length*100},device));selectedNote=next;inTrash=false;d.close();}}));}
  button(d,'Schließen',()=>d.close());d.addEventListener('close',()=>{dialogs.delete(d);d.remove();},{once:true});presentDialog(d);
 }
 function collectionVersions(id:string){const d=el('dialog',document.body);d.className='project-dialog';d.setAttribute('aria-label','Sammlungsfassungen');el('h2',d,'Sammlungsfassungen');for(const v of snapshot!.data.collections[id].values)el('p',d,`${v.value.title} · ${v.value.deleted?'Papierkorb':'Aktiv'} · ${dotKey(v.dot)}`);button(d,'Schließen',()=>d.close());dialogs.add(d);d.addEventListener('close',()=>{dialogs.delete(d);d.remove();},{once:true});presentDialog(d);}
 const outside=(e:PointerEvent)=>{if(popup&&!popup.contains(e.target as Node))closeMenu();};const keys=(e:KeyboardEvent)=>{if(popup&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();closeMenu();}};
 document.addEventListener('pointerdown',outside,true);document.addEventListener('keydown',keys,true);
 const stopSort=labSort(tree,target=>void perform(()=>move(target)),on=>{dragging=on;if(!on&&snapshot)renderTree();});
 const scheduledRefresh=()=>{
  if(disposed)return;
  const scope=snapshot?.space.id;
  if(scope!==service.activeScope){void refresh();return;}
  if(performance.now()<typingUntil||scope&&service.localPending(scope)&&!service.localError(scope)){updateStatus();clearTimeout(refreshTimer);refreshTimer=setTimeout(scheduledRefresh,260);return;}
  void refresh();
 };
 const unwatch=service.watch(scope=>{if(!scope||scope===snapshot?.space.id||!snapshot)scheduledRefresh();});
 void refresh();
 return()=>{remember();if(snapshot&&selectedNote)service.forget(snapshot.space.id,selectedNote);disposed=true;revision++;layoutSize.disconnect();divider.dispose();clearTimeout(refreshTimer);unwatch();stopSort();closeMenu();for(const d of dialogs)d.close();document.removeEventListener('pointerdown',outside,true);document.removeEventListener('keydown',keys,true);root.remove();};
}
