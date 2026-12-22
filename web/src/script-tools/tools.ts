import { presentDialog } from "../window-frame";
import type {Editor} from '@tiptap/core';
import type {Ideas} from '../ideas';
import {Fragment} from '@tiptap/pm/model';
import {TextSelection,type Transaction} from '@tiptap/pm/state';
import {uppercaseName} from '../name-case';
import {isHistoryTransaction,closeHistory} from '@tiptap/pm/history';
import {Decoration,DecorationSet} from '@tiptap/pm/view';
import {activeEntry} from '../workspace';
import {clearFilter,modes,soloKey} from '../role-solo';
import {currentNotes,changeNotes} from '../script-notes/positions';
import {noteView} from '../script-notes/data';
import {kinds} from '../model';
import {toolKey} from './decorations';
import {focusedScene,revealSceneTarget,sceneFocusKey,setSceneFocus} from '../scene-focus-state';
import {alignSceneViewport,releaseZoomViewport} from '../zoom-anchor';
import {scan,paragraphText,type Finding,type Range,type SearchOptions} from './scan';
import helpText from '../../../docs/hilfe/14-suchen-fehler-finden.md?raw';
import './tools.css';

/** One non-modal surface, bound to the current Entry incarnation. */
export function initializeScriptTools(editor:Editor,ideas:Ideas){
 let panel:HTMLDialogElement|undefined,mode:'search'|'check'|undefined,owner=activeEntry(),epoch=0,timer:ReturnType<typeof setTimeout>|undefined;
 let hits:Finding[]=[],index=-1,visited=false,pending=false,resultDoc=editor.state.doc,range:Range|undefined,position=0,afterReplace:number|undefined;
 let replacementTransaction:Transaction|undefined;
 let rangeMemory:Array<{doc:typeof editor.state.doc;range:Range|undefined}>=[],startVisit=false;
 const colorKey='stromscript-error-mark-color';
 let markColor:'blue'|'orange'='blue';
 const readColor=()=>{try{return localStorage.getItem(colorKey)==='orange'?'orange':'blue';}catch{return 'blue';}};
 let query='',replacement='',caseSensitive=false,wholeWords=false,kind:number|null=null,selectionOnly=false,empty=true,spaces=true,showReplace=false;
 let status:HTMLElement,notice:HTMLElement,scope:HTMLElement,next:HTMLButtonElement,previous:HTMLButtonElement,replace:HTMLButtonElement,all:HTMLButtonElement,role:HTMLButtonElement,selectionCheck:HTMLInputElement,replaceFields:HTMLElement;
 const valid=()=>!!panel?.isConnected&&panel.open&&!!owner&&activeEntry()===owner;
 const fresh=()=>valid()&&!pending&&resultDoc===editor.state.doc;
 const paint=()=>{if(mode==='check')document.documentElement.style.setProperty('--script-error-fill',markColor==='blue'?'#b9ddff':'#ffa64d');
  // Existing mapped decorations stay valid while a new result is pending.
  // A color change must never resolve findings against a different document.
  if(valid()&&resultDoc!==editor.state.doc)return;
  const decorations:Decoration[]=[];if(valid())hits.forEach((h,i)=>{if(h.from===h.to){const at=editor.state.doc.resolve(h.from).before();const n=editor.state.doc.nodeAt(at);if(n)decorations.push(Decoration.node(at,at+n.nodeSize,{class:'script-check-empty error-mark-'+markColor+(i===index?' script-tool-current':'')}));}else decorations.push(Decoration.inline(h.from,h.to,{class:(mode==='search'?'script-search-hit':'script-check-hit error-mark-'+markColor)+(i===index?(mode==='search'?' script-search-current script-tool-current':' script-tool-current'):'')}));});editor.view.dispatch(editor.state.tr.setMeta(toolKey,DecorationSet.create(editor.state.doc,decorations)).setMeta('addToHistory',false));};
 function controls(){if(!valid())return;status.textContent=pending?'Fundstellen werden aktualisiert …':hits.length?`${mode==='search'?'Treffer':'Hinweis'} ${index>=0?index+1:0} von ${hits.length}${mode==='check'&&index>=0?' · Absatz '+hits[index].block+' · '+kinds[hits[index].kind]:''}`:mode==='search'?'Keine Treffer':!empty&&!spaces?'Keine Prüfkategorie ausgewählt.':'Keine weiteren Auffälligkeiten';
  previous.disabled=next.disabled=!fresh()||!hits.length;
  if(mode==='search'){const eligible=hits.filter(h=>h.kind!==2).length;replace.disabled=!fresh()||!editor.isEditable||index<0||hits[index]?.kind===2;all.disabled=!fresh()||!editor.isEditable||!eligible;role.hidden=index<0||hits[index]?.kind!==2;role.disabled=!fresh()||!hits[index]?.role;selectionCheck.disabled=!range||range.from>=range.to;if(!range){selectionOnly=false;selectionCheck.checked=false;}scope.textContent=(selectionOnly?'Gesicherte Skriptauswahl':'Gesamtes Skript einschließlich Solo/Mute')+(kind===null?' · alle Elementarten':' · '+kinds[kind])+` · ${eligible} ersetzbar`+(hits.length>eligible?` · ${hits.length-eligible} Rollentreffer nur über Rollenverwaltung`:'')+(focusedScene(editor.state)?' · Szenenfokus begrenzt die Suche nicht':'');}
  else {scope.textContent=focusedScene(editor.state)?'Gesamtes Skript einschließlich ausgeblendeter Szenen · Hinweise, keine automatische Bereinigung.':'Gesamtes Skript · Hinweise, keine automatische Bereinigung.';if(!hits.length)notice.textContent='';else if(index>=0)notice.textContent=hits[index].type==='empty'?'Echter leerer oder nur mit Leerraum gefüllter Absatz. Nur ein Hinweis – bei Absicht beibehalten.':'Mehrere gewöhnliche Leerzeichen (U+0020). Direkt im Skript korrigieren.';}
 }
 function schedule(delay=160){if(!valid())return;const token=++epoch;clearTimeout(timer);pending=true;controls();timer=setTimeout(async()=>{if(!valid()||token!==epoch)return;const doc=editor.state.doc,currentOwner=owner;const options:SearchOptions|{empty:boolean;spaces:boolean}=mode==='search'?{query,caseSensitive,wholeWords,kind,...(selectionOnly&&range?{range:{...range}}:{})}:{empty,spaces};
  const result=await scan(doc,options,()=>valid()&&epoch===token&&owner===currentOwner&&editor.state.doc===doc);if(!result)return;hits=result;resultDoc=doc;pending=false;
  if(afterReplace!==undefined){index=hits.findIndex(h=>h.from>=afterReplace!);visited=true;afterReplace=undefined;}
  else {index=hits.length?Math.max(0,hits.findIndex(h=>(mode==='check'?h.to:h.from)>=position)):-1;}
  // Correcting the current issue must not skip the next remaining finding.
  if(mode==='check'&&visited)visited=index>=0&&hits[index].from<=position&&hits[index].to>=position;
  controls();paint();if(startVisit){startVisit=false;if(mode==='check'&&index>=0&&panel?.contains(document.activeElement)){visited=true;controls();reveal(hits[index]);}}
 },delay);}
 function reveal(hit:Finding,focus=true){if(!fresh())return;let changed='';const m=modes(editor.state.doc);if(m&&m[editor.state.doc.resolve(hit.from).index(0)]!=='show'){clearFilter();changed='Solo/Mute aufgehoben; vollständiges Skript angezeigt. ';}
  if(noteView(currentNotes(editor.state.doc))==='notes'){changeNotes(editor,s=>({...s,view:'combined',visible:true}));changed+='Skript und Notizen eingeblendet. ';}
  window.dispatchEvent(new Event('strom-open-script'));
  // View changes cannot change the text or the logical finding positions.
  const wasFocused=!!focusedScene(editor.state),tr=editor.state.tr.setMeta(soloKey,true).setSelection(TextSelection.create(editor.state.doc,hit.from,mode==='check'?hit.from:hit.to)).setMeta('addToHistory',false).scrollIntoView();
  if(revealSceneTarget(editor.state,tr,hit.from,hit.to))changed+='Szenenfokus aufgehoben; Ziel im vollständigen Skript angezeigt. ';
  if(wasFocused)releaseZoomViewport(editor.view.dom);editor.view.dispatch(tr);if(focus)editor.view.focus();if(wasFocused)alignSceneViewport(editor.view.dom,hit.from);if(changed)notice.textContent=changed;position=hit.from;paint();
 }
 function navigate(direction:number,focus=true){if(!fresh()||!hits.length)return;let target=visited?(index<0?(direction<0?hits.length-1:hits.length):index+direction):direction>0?Math.max(index,0):index-1;
  if(mode==='check')target=(target%hits.length+hits.length)%hits.length;
  if(target<0||target>=hits.length){notice.textContent=direction>0?'Suchende erreicht. Kein automatischer Umlauf.':'Suchanfang erreicht. Kein automatischer Umlauf.';return;}
  index=target;visited=true;notice.textContent='';controls();reveal(hits[index],focus);
 }
 function erase(batch:boolean){if(!fresh()||!editor.isEditable)return;const source=editor.state.doc,targets=batch?hits.filter(h=>h.kind!==2):index>=0&&hits[index].kind!==2?[hits[index]]:[];if(!targets.length)return;
  const skipped=batch?hits.length-targets.length:0;const tr=editor.state.tr,focus=focusedScene(editor.state);
  const leaveFocus=!!focus&&((batch&&!selectionOnly)||targets.some(h=>h.from<focus.start||h.to>focus.end));
  if(leaveFocus)setSceneFocus(tr,null,'Globale Ersetzung im vollständigen Skript; Szenenfokus aufgehoben.');
  for(const h of [...targets].sort((a,b)=>b.from-a.from)){const marks=source.resolve(h.from).nodeAfter?.marks??[];const nodes=replacement.split(/\r\n?|\n|\u2028|\u2029/).flatMap((text,i)=>[...(i?[editor.schema.nodes.hardBreak.create()]:[]),...(text?[editor.schema.text(text,marks)]:[])]);tr.replaceWith(h.from,h.to,Fragment.fromArray(nodes));}
  // One bounded, immutable match list; replacements are never rescanned in this operation.
  afterReplace=batch?Infinity:tr.mapping.map(targets[0].to,1);position=targets[0].from;visited=true;
  if(leaveFocus&&!batch)tr.setSelection(TextSelection.near(tr.doc.resolve(Math.min(tr.doc.content.size,afterReplace))));
  if(leaveFocus)releaseZoomViewport(editor.view.dom);
  ideas.markFocused('script');editor.view.dispatch(closeHistory(editor.state.tr));replacementTransaction=tr;try{editor.view.dispatch(tr);}finally{replacementTransaction=undefined;}editor.view.dispatch(closeHistory(editor.state.tr));
  if(leaveFocus)alignSceneViewport(editor.view.dom,editor.state.selection.head);
  if(valid())panel!.focus({preventScroll:true});
  notice.textContent=(leaveFocus?'Szenenfokus aufgehoben; Ersetzung im vollständigen Skript. ':'')+`${targets.length} Stelle${targets.length===1?'':'n'} ersetzt.`+(skipped?` ${skipped} Rollentreffer ausgelassen; Rollenverwaltung verwenden.`:'')+(batch?' Kein automatischer Umlauf.':' Suche fährt hinter dem Ersatz fort.');schedule(0);
 }
 function close(focus=false){if(!panel)return;const p=panel;panel=undefined;mode=undefined;epoch++;clearTimeout(timer);hits=[];range=undefined;selectionOnly=false;rangeMemory=[];startVisit=false;p.close();p.remove();editor.view.dispatch(editor.state.tr.setMeta(toolKey,DecorationSet.empty).setMeta('addToHistory',false));if(focus&&owner===activeEntry())editor.view.focus();}
 function open(which:'search'|'check',replacing=false){if(!activeEntry()||document.querySelector('dialog:modal'))return;
  if(valid()&&mode===which){if(which==='search'){showReplace=replacing;replaceFields.hidden=!showReplace;panel!.querySelector<HTMLInputElement>('[aria-label="Suchen nach"]')?.focus();}return;}
  const selected=editor.state.selection;close();owner=activeEntry();range=selected instanceof TextSelection&&!selected.empty?{from:selected.from,to:selected.to}:undefined;selectionOnly=false;visited=false;position=selected.from;index=-1;afterReplace=undefined;mode=which;markColor=readColor();showReplace=replacing;startVisit=which==='check';rangeMemory=[{doc:editor.state.doc,range:range?{...range}:undefined}];
  const p=panel=document.createElement('dialog');p.className='script-tool'+(which==='check'?' script-checker':'');p.tabIndex=-1;p.setAttribute('aria-modal','false');const title=which==='search'?'Suchen und Ersetzen':'Fehler finden';p.setAttribute('aria-label',title);const heading=document.createElement('h2');heading.textContent=title;p.append(heading);
  const add=<K extends keyof HTMLElementTagNameMap>(tag:K,parent:HTMLElement,text?:string)=>{const e=document.createElement(tag);if(text)e.textContent=text;parent.append(e);return e;};
  const button=(parent:HTMLElement,label:string,work:()=>void)=>{const b=add('button',parent,label);b.type='button';b.onclick=()=>{if(valid())work();};return b;};
  const field=(parent:HTMLElement,label:string,value:string,work:(v:string)=>void)=>{const l=add('label',parent,label);l.className='field';const f=add('input',l);f.setAttribute('aria-label',label);f.value=value;f.oninput=()=>{if(valid()){work(f.value);visited=false;afterReplace=undefined;notice.textContent='';schedule();}};return f;};
  const check=(parent:HTMLElement,label:string,value:boolean,work:(v:boolean)=>void)=>{const l=add('label',parent);const c=add('input',l);c.type='checkbox';c.checked=value;l.append(document.createTextNode(label));c.onchange=()=>{if(valid()){work(c.checked);visited=false;afterReplace=undefined;notice.textContent='';schedule(0);}};return c;};
  if(which==='search'){
   const search=field(p,'Suchen nach',query,v=>query=v);search.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();navigate(e.shiftKey?-1:1,false);}};
   const show=button(p,'Ersetzen anzeigen',()=>{showReplace=!showReplace;replaceFields.hidden=!showReplace;show.setAttribute('aria-expanded',String(showReplace));});show.setAttribute('aria-expanded',String(showReplace));
   replaceFields=add('div',p);replaceFields.hidden=!showReplace;field(replaceFields,'Ersetzen durch',replacement,v=>replacement=v);
   const l=add('label',p,'Suchen in');l.className='field';const filter=add('select',l);filter.setAttribute('aria-label','Suchen in');for(const [label,k]of [['Gesamtes Skript',null],['Dialoge',3],['Rollenzeilen',2],['Szenenüberschriften',0],['Spielanweisungen',4],['Handlung',1],['Atmo',5],['SFX',6],['Musik',7]] as const){const o=add('option',filter,label);o.value=k===null?'all':String(k);}filter.value=kind===null?'all':String(kind);filter.onchange=()=>{if(valid()){kind=filter.value==='all'?null:Number(filter.value);visited=false;afterReplace=undefined;notice.textContent='';schedule(0);}};
   const options=add('div',p);options.className='tool-options';check(options,'Groß-/Kleinschreibung beachten',caseSensitive,v=>caseSensitive=v);check(options,'Nur ganze Wörter',wholeWords,v=>wholeWords=v);selectionCheck=check(options,'Nur in markierter Auswahl',false,v=>selectionOnly=v);selectionCheck.disabled=!range;
  }else{const options=add('div',p);options.className='tool-options';check(options,'Leere Absätze',empty,v=>empty=v);check(options,'Mehrfache Leerzeichen',spaces,v=>spaces=v);const label=add('label',p,'Markierungsfarbe');label.className='field tool-mark-color';const color=add('select',label);color.setAttribute('aria-label','Markierungsfarbe');for(const [value,title]of [['blue','Blau'],['orange','Orange']]){const option=add('option',color,title);option.value=value;}color.value=markColor;color.onchange=()=>{if(!valid())return;markColor=color.value==='orange'?'orange':'blue';try{localStorage.setItem(colorKey,markColor);}catch{/* Session choice remains usable. */}paint();};}
  scope=add('p',p,which==='check'?'Gesamtes Skript · Hinweise, keine automatische Bereinigung.':'');status=add('p',p);status.className='tool-status';status.role='status';notice=add('p',p);notice.className='tool-notice';notice.setAttribute('aria-live','polite');
  const actions=add('div',p);actions.className='tool-actions';previous=button(actions,'Vorherige',()=>navigate(-1));next=button(actions,'Nächste',()=>navigate(1));
  // Explicit rename targets Roles, independent of the last retained casting tab.
  if(which==='search'){replace=button(replaceFields,'Ersetzen',()=>erase(false));all=button(replaceFields,'Alle ersetzen',()=>erase(true));role=button(p,'Rolle umbenennen …',()=>{if(!fresh()||index<0)return;const id=hits[index].role;if(!id)return;window.dispatchEvent(new Event('strom-open-casting'));document.querySelector<HTMLButtonElement>('#management-tab-0')?.click();document.querySelector<HTMLButtonElement>(`.management-dialog tr[data-drag-id="${CSS.escape(id)}"] button[aria-label^="Umbenennen:"]`)?.click();});role.hidden=true;}
  button(actions,'Schließen',()=>close(true));if(which==='search'){const help=add('details',p);add('summary',help,'Hilfe und Tastenkürzel');const text=add('div',help);text.className='tool-help';for(const block of helpText.replace(/^---\n[\s\S]*?\n---\n/,'').trim().split(/\n\s*\n/)){const heading=block.match(/^#{1,3} (.*)$/);add(heading?'h3':'p',text,heading?heading[1].replace(/ \{#[a-z0-9-]+\}$/,''):block.replace(/\n/g,' '));}}
  document.body.append(p);presentDialog(p, {modal:false});p.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&!e.altKey&&!(e.target as Element).closest('input,textarea,select,[contenteditable=true]')&&['z','y'].includes(e.key.toLowerCase())){e.preventDefault();ideas.markFocused('script');editor.commands[e.key.toLowerCase()==='y'||e.shiftKey?'redo':'undo']();return;}if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close(true);}});p.addEventListener('cancel',e=>{e.preventDefault();close(true);});p.querySelector<HTMLInputElement>('input')?.focus();schedule(0);
 }
 // B33 appends an uppercase paragraph replacement. Its generic StepMap would
 // collapse positions inside that paragraph; retain the shared prefix mapping.
 const point=(tr:Transaction,at:number,assoc:1|-1,casing:boolean)=>{
  const old=tr.before.resolve(at);
  if(casing&&old.depth&&[0,2].includes(old.parent.attrs.kind)){
   const start=tr.mapping.map(old.start(),-1),next=tr.doc.resolve(start);
   if(next.depth&&next.parent.attrs.id===old.parent.attrs.id){const before=paragraphText(old.parent),after=paragraphText(next.parent);if(before!==after&&uppercaseName(before)===after)return start+uppercaseName(before.slice(0,old.parentOffset)).length;}
  }
  return tr.mapping.map(at,assoc);
 };
 const transaction=({transaction:tr,appendedTransactions=[]}:{transaction:Transaction;appendedTransactions?:Transaction[]})=>{if(!valid())return;const transactions=[tr,...appendedTransactions];if(!transactions.some(t=>t.docChanged)){if(transactions.some(t=>t.getMeta(sceneFocusKey)))controls();return;}
  const restored=transactions.some(isHistoryTransaction)?[...rangeMemory].reverse().find(s=>s.doc.content.eq(editor.state.doc.content)):undefined;
  if(restored)range=restored.range?{...restored.range}:undefined;
  for(const [i,t]of transactions.entries()){
   if(!restored&&range){const from=point(t,range.from,1,i>0),to=point(t,range.to,-1,i>0);range={from,to:Math.max(from,to)};}
   position=point(t,position,1,i>0);
   // This end is already in the explicit replacement transaction's result.
   if(afterReplace!==undefined&&Number.isFinite(afterReplace)&&t!==replacementTransaction)afterReplace=point(t,afterReplace,1,i>0);
  }
  rangeMemory.push({doc:editor.state.doc,range:range?{...range}:undefined});if(rangeMemory.length>100)rangeMemory.shift();schedule();};editor.on('transaction',transaction);
 const changed=()=>{searchCommand.disabled=checkCommand.disabled=!activeEntry();if(panel&&activeEntry()!==owner)close();};const replaced=()=>close();window.addEventListener('strom-document-changed',changed);window.addEventListener('strom-document-replaced',replaced);
 const keyboard=(e:KeyboardEvent)=>{if(e.defaultPrevented||e.isComposing||e.repeat)return;const key=e.key.toLowerCase();if(!e.altKey&&!e.shiftKey&&(e.ctrlKey&&!e.metaKey||e.metaKey&&!e.ctrlKey&&key==='f')&&(key==='f'||key==='h')){e.preventDefault();open('search',key==='h');}else if(e.key==='Escape'&&valid()&&!document.querySelector('dialog:modal')){e.preventDefault();close(true);}};document.addEventListener('keydown',keyboard);
 const menu=(label:string)=>[...document.querySelectorAll('header nav > details')].find(d=>d.querySelector('summary')?.textContent===label)!.querySelector<HTMLElement>('.menu-items')!;
 const edit=menu('Bearbeiten'),searchCommand=document.createElement('button');searchCommand.id='find-replace';searchCommand.textContent='Suchen und Ersetzen …';searchCommand.onclick=()=>{open('search',true);edit.closest('details')!.open=false;};const sep=document.createElement('hr');sep.className='menu-separator';const anchor=edit.querySelector('hr');edit.insertBefore(sep,anchor);edit.insertBefore(searchCommand,anchor);
 const tools=menu('Werkzeuge'),checkCommand=document.createElement('button');checkCommand.id='find-errors';checkCommand.textContent='Fehler finden …';checkCommand.onclick=()=>{open('check');tools.closest('details')!.open=false;};tools.prepend(checkCommand);
 changed();
 const quick=document.querySelector<HTMLButtonElement>('#quick-search')!;quick.onclick=()=>open('search');
 editor.on('destroy',()=>{close();document.removeEventListener('keydown',keyboard);window.removeEventListener('strom-document-changed',changed);window.removeEventListener('strom-document-replaced',replaced);editor.off('transaction',transaction);});
}
