import {Extension,type Editor} from '@tiptap/core';
import {Plugin,PluginKey,TextSelection,type EditorState} from '@tiptap/pm/state';
import {Decoration,DecorationSet,type EditorView} from '@tiptap/pm/view';
import type {Ideas} from '../ideas';
import type {RuntimeSource} from '../timeline/contracts';
import {activeEntry} from '../workspace';
import {placement,positionText,targetSeconds} from '../forge-plan-data';
import {shownNotes,type NotePosition} from './data';
import {changeNotes,currentNotes,noteBoundary,placeNote,rawNotes,unplaceNote} from './positions';
import './notes.css';

const renderKey=new PluginKey<{token:number;decos:DecorationSet;ids?:Set<string>}>('scriptNotesView');
let token=0;
interface Box {root:HTMLElement;field:HTMLTextAreaElement;time:HTMLElement;done:HTMLButtonElement;lastText?:string;lastTime?:string;lastDone?:boolean;owner?:string;token:number;composing:boolean}
interface Controller {ideas:Ideas;refresh():void;place(id:string):void;focus(id:string):void;scriptAction():void;estimate():number|null}
interface Context {boxes:Map<string,Box>;controller?:Controller;controllerEditor?:Editor;observer?:ResizeObserver;heights:Map<string,number>;entries:Map<string,{id:string;text:string;extra:Record<string,unknown>|null}>;notesSource?:unknown;notes:Map<string,NotePosition>;pendingResize:Set<Box>;resizeFrame?:number}
const contexts=new WeakMap<EditorView,Context>();
function context(view:EditorView){let c=contexts.get(view);if(!c){c={boxes:new Map(),heights:new Map(),entries:new Map(),notes:new Map(),pendingResize:new Set()};contexts.set(view,c);}return c;}
function noteMap(view:EditorView){const c=context(view),source=currentNotes(view.state.doc);if(c.notesSource!==source){c.notesSource=source;c.notes=new Map(source?.items.map(n=>[n.ideaId,n]));}return c.notes;}
const button=(text:string,action:()=>void)=>{const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=action;return b;};
function isCurrent(view:EditorView,box:Box){return activeEntry()?.id===box.owner&&renderKey.getState(view.state)?.token===box.token&&box.root.isConnected;}
function resizeField(box:Box){box.field.style.height='0px';box.field.style.height=Math.max(box.field.scrollHeight,22)+'px';}
function updateBox(view:EditorView,id:string,box:Box){
  const c=context(view),entry=c.entries.get(id);
  const note=noteMap(view).get(id);
  if(!entry||!note)return;
  if(!box.composing&&box.lastText!==entry.text){
    const start=box.field.selectionStart,end=box.field.selectionEnd,focused=document.activeElement===box.field;
    box.field.value=entry.text;box.lastText=entry.text;resizeField(box);
    if(focused)box.field.setSelectionRange(Math.min(start,entry.text.length),Math.min(end,entry.text.length));
  }
  const extra='extra' in entry?entry.extra:entry,at=placement(extra),ideas=c.controller?.ideas;
  const label=at===null?'':`Geplant ${positionText(at,ideas?targetSeconds(ideas.plan()):targetSeconds(view.state.doc.attrs.native?.project?.forgePlan),c.controller?.estimate()??null)}`;
  if(box.lastTime!==label){box.time.textContent=label;box.time.hidden=!label;box.lastTime=label;}
  if(box.lastDone!==!!note.done){box.done.textContent=note.done?'Als offen markieren':'Umgesetzt';box.done.setAttribute('aria-pressed',String(!!note.done));box.root.classList.toggle('is-done',!!note.done);box.lastDone=!!note.done;}
}
function createBox(view:EditorView,id:string,instance:number){
  const c=context(view),root=document.createElement('span');root.className='script-note';root.contentEditable='false';root.dataset.ideaId=id;root.setAttribute('role','group');root.setAttribute('aria-label','Skriptnotiz');
  const tools=document.createElement('span');tools.className='script-note-tools';
  // WebKit does not focus buttons on pointerdown. Keep the chosen field
  // focused so focus-within controls remain present until their click fires.
  tools.addEventListener('pointerdown',event=>{if(event.button===0&&(event.target as Element).closest('button'))event.preventDefault();});
  const field=document.createElement('textarea');field.className='script-note-text';field.setAttribute('aria-label','Text der Skriptnotiz');field.rows=1;field.spellcheck=true;
  const time=document.createElement('span');time.className='script-note-time';time.hidden=true;
  const box:Box={root,field,time,done:button('',()=>{}),owner:activeEntry()?.id,token:instance,composing:false};
  const guarded=(action:()=>void)=>()=>{if(isCurrent(view,box))action();};
  const remove=button('Aus Skript entfernen',guarded(()=>{c.controller?.ideas.flush();unplaceNote(c.controllerEditor!,id);c.controller?.scriptAction();}));
  // The host editor is kept outside serialized project data.
  box.done=button('Umgesetzt',guarded(()=>{changeNotes(c.controllerEditor!,store=>({...store,items:store.items.map(n=>n.ideaId===id?{...n,done:!n.done}:n)}));c.controller?.focus(id);}));
  tools.append(box.done,button('Umplatzieren …',guarded(()=>c.controller?.place(id))),remove,
    button('Umgesetzte ausblenden',guarded(()=>{changeNotes(c.controllerEditor!,store=>({...store,showDone:false}));c.controller?.scriptAction();})));
  root.append(tools,field,time);c.boxes.set(id,box);c.heights.delete(id);domContexts.set(root,c);
  if(!c.controller&&!c.entries.size)for(const e of view.state.doc.attrs.native?.project?.ideas??[]){const{id:ideaId,text,...extra}=e;c.entries.set(ideaId,{id:ideaId,text,extra});}
  field.addEventListener('focus',()=>c.controller?.ideas.markFocused());
  field.addEventListener('compositionstart',()=>{box.composing=true;});
  const save=()=>{if(isCurrent(view,box)&&!box.composing){box.lastText=field.value;c.controller?.ideas.editText(id,field.value);resizeField(box);}};
  field.addEventListener('input',save);field.addEventListener('compositionend',()=>{box.composing=false;save();});
  field.addEventListener('blur',()=>{save();c.controller?.ideas.flush();});
  field.addEventListener('keydown',event=>{
    if((event.ctrlKey||event.metaKey)&&!event.altKey&&['z','y'].includes(event.key.toLowerCase())){
      event.preventDefault();event.stopImmediatePropagation();if(isCurrent(view,box)){const direction=event.key.toLowerCase()==='y'||event.shiftKey?'redo':'undo';if(c.controller?.ideas.focusedLast())c.controller.ideas.history(direction);else {c.controllerEditor!.commands[direction]();c.controller?.focus(id);}}
    }else if(event.key==='Escape'){
      event.preventDefault();event.stopPropagation();const at=currentNotes(view.state.doc)?.items.find(n=>n.ideaId===id)?.position;
      if(at!==null&&at!==undefined){view.dispatch(view.state.tr.setSelection(TextSelection.near(view.state.doc.resolve(at))));view.focus();}
    }
  });
  c.observer??=new ResizeObserver(entries=>{
    let changed=false;
    for(const entry of entries){const el=entry.target as HTMLElement,key=el.dataset.ideaId!,height=el.getBoundingClientRect().height/(Number(getComputedStyle(document.documentElement).getPropertyValue('--view-zoom'))||1);
      if(Math.abs((c.heights.get(key)??-1)-height)>.1){c.heights.set(key,height);changed=true;}}
    if(changed)window.dispatchEvent(new Event('strom-layout'));
  });
  c.observer.observe(root);updateBox(view,id,box);
  c.pendingResize.add(box);c.resizeFrame??=requestAnimationFrame(()=>{c.resizeFrame=undefined;const list=[...c.pendingResize].filter(b=>b.root.isConnected);c.pendingResize.clear();for(const b of list)b.field.style.height='0px';const heights=list.map(b=>Math.max(b.field.scrollHeight,22));list.forEach((b,i)=>{b.field.style.height=heights[i]+'px';});});
  return root;
}
function decorations(state:EditorState,instance:number,ids?:Set<string>){
  const allowed=ids??new Set<string>((state.doc.attrs.native?.project?.ideas??[]).map((e:any)=>e.id));
  return DecorationSet.create(state.doc,shownNotes(currentNotes(state.doc)).filter(n=>allowed.has(n.ideaId)).map((n,index)=>Decoration.widget(noteBoundary(state.doc,n.position!),
    view=>createBox(view,n.ideaId,instance),{key:`script-note-${instance}-${n.ideaId}`,side:-10000+index,
      stopEvent:()=>true,ignoreSelection:true,destroy:dom=>{const c=contextForDOM(dom);if(c){c.observer?.unobserve(dom as Element);for(const[id,box]of c.boxes)if(box.root===dom){c.boxes.delete(id);c.heights.delete(id);}}}})));
}
const domContexts=new WeakMap<Node,Context>();
const contextForDOM=(dom:Node)=>domContexts.get(dom);
export const scriptNoteDecorations=Extension.create({name:'scriptNoteDecorations',addProseMirrorPlugins(){return [new Plugin({
  key:renderKey,
  state:{init:(_config,state)=>{const instance=++token;return {token:instance,decos:decorations(state,instance),ids:undefined as Set<string>|undefined};},apply(tr,old,_state,state){
    const ids=tr.getMeta(renderKey) as Set<string>|undefined;
    const changed=rawNotes(tr.before)!==rawNotes(tr.doc)||tr.before.attrs.native?.project?.ideas!==tr.doc.attrs.native?.project?.ideas;
    return {...old,ids:ids??(changed?undefined:old.ids),decos:changed||ids?decorations(state,old.token,ids):old.decos.map(tr.mapping,tr.doc)};
  }},props:{decorations:state=>renderKey.getState(state)?.decos},
  // A workspace switch rebuilds plugin views AFTER drawing the next document.
  // Individual widget destroy callbacks unregister old DOM. The controller and
  // its newly drawn boxes belong to the EditorView lifetime, not a document.
  view(view){return {update(current,previous){
    if(current.state.doc.attrs.native?.project?.ideas!==previous.doc.attrs.native?.project?.ideas||rawNotes(current.state.doc)!==rawNotes(previous.doc))context(current).controller?.refresh();
  }};},
})];}});

/** Additional SCREEN-only heights. Output and semantic script indexes never read them. */
export function scriptNoteLayout(view:EditorView){
  const c=context(view),items=shownNotes(currentNotes(view.state.doc)),scale=Number(getComputedStyle(document.documentElement).getPropertyValue('--view-zoom'))||1;
  return items.flatMap(note=>{const box=c.boxes.get(note.ideaId);if(!box?.root.isConnected)return[];
    let measured=c.heights.get(note.ideaId);if(measured===undefined){measured=box.root.getBoundingClientRect().height/scale;c.heights.set(note.ideaId,measured);}
    const height=measured+16;
    return [{position:noteBoundary(view.state.doc,note.position!),height,id:note.ideaId}];});
}
export const scriptNoteLayoutKey=(view:EditorView)=>JSON.stringify(scriptNoteLayout(view).map(n=>[n.position,Math.round(n.height*64)/64,n.id]));

export function initializeScriptNotes(editor:Editor,ideas:Ideas,runtime:RuntimeSource){
  const view=editor.view,c=context(view);c.controllerEditor=editor;
  let estimate:number|null=null,releaseRuntime:(()=>void)|undefined,lastIdeaDoc:unknown,refreshing=false,focusEpoch=0,pending:{id:string;owner:string}|undefined;
  const toggle=button('Skriptnotizen',()=>{changeNotes(editor,s=>({...s,visible:s.visible===false}));ideas.markFocused('script');});
  const showDone=button('Umgesetzte anzeigen',()=>{changeNotes(editor,s=>({...s,showDone:true}));ideas.markFocused('script');});showDone.id='script-notes-show-done';showDone.hidden=true;
  toggle.id='script-notes-toggle';toggle.title='Alle Skriptnotizen ein- oder ausblenden';
  document.querySelector('#zoom')?.closest('label')?.after(toggle,showDone);
  const message=document.createElement('span');message.className='script-note-message';message.setAttribute('role','status');document.body.append(message);
  const line=document.createElement('div');line.className='script-note-drop-line';line.hidden=true;document.body.append(line);
  function focus(id:string){const epoch=++focusEpoch,owner=activeEntry()?.id;requestAnimationFrame(()=>{if(epoch!==focusEpoch||pending||owner!==activeEntry()?.id)return;const box=c.boxes.get(id);box?.root.scrollIntoView({block:'nearest'});box?.field.focus();ideas.markFocused('script');});}
  function refresh(){
    if(refreshing)return;refreshing=true;
    try{
      const raw=rawNotes(view.state.doc),store=currentNotes(view.state.doc);
      showDone.hidden=store?.showDone!==false;showDone.disabled=!ideas.enabled();
      toggle.disabled=!ideas.enabled()||(raw!==undefined&&!store);toggle.setAttribute('aria-pressed',String(store?.visible!==false));
      const changed=lastIdeaDoc!==ideas.view.state.doc;
      if(changed)c.entries=new Map(ideas.entries().map(e=>[e.id,e]));
      const needed=store?.visible!==false&&store?.items.some(n=>n.position!==null&&placement(c.entries.get(n.ideaId)?.extra)!==null)&&targetSeconds(ideas.plan())===null;
      if(needed&&!releaseRuntime){releaseRuntime=()=>{};releaseRuntime=runtime.acquire();}else if(!needed&&releaseRuntime){releaseRuntime();releaseRuntime=undefined;}
      if(changed){lastIdeaDoc=ideas.view.state.doc;view.dispatch(view.state.tr.setMeta(renderKey,new Set(c.entries.keys())).setMeta('addToHistory',false));}
      for(const[id,box]of c.boxes)updateBox(view,id,box);
    }finally{refreshing=false;}
  }
  function editableNotes(){const raw=rawNotes(view.state.doc);return raw===undefined||!!currentNotes(view.state.doc);}
  function arm(id:string){if(!editableNotes()){message.textContent='Dieses neuere Skriptnotizformat bleibt unverändert erhalten.';message.hidden=false;return;}ideas.flush();const owner=activeEntry()?.id;if(!owner||!ideas.entries().some(e=>e.id===id))return;
    focusEpoch++;pending={id,owner};window.dispatchEvent(new Event('strom-open-script'));message.textContent='Stelle zwischen Skriptabsätzen wählen oder Enter an der aktuellen Stelle. Escape bricht ab.';message.hidden=false;view.focus();}
  c.controller={ideas,refresh,place:arm,focus,scriptAction:()=>ideas.markFocused('script'),estimate:()=>estimate};
  const valid=()=>editableNotes()&&ideas.enabled()&&!view.dom.closest('[hidden],[inert]')&&!!view.dom.getBoundingClientRect().width;
  function target(x:number,y:number){if(!valid())return undefined;const rect=view.dom.getBoundingClientRect();if(x<rect.left||x>rect.right||y<rect.top||y>rect.bottom)return undefined;
    const pos=view.posAtCoords({left:x,top:y});return pos?noteBoundary(view.state.doc,pos.pos):undefined;}
  function preview(x:number,y:number){const at=target(x,y);line.hidden=at===undefined;if(at!==undefined){const rect=view.dom.getBoundingClientRect(),coords=view.coordsAtPos(at);line.style.cssText=`left:${rect.left}px;top:${coords.top}px;width:${rect.width}px`; }return at;}
  function finish(id:string,at:number){ideas.flush();placeNote(editor,id,at);ideas.flush(true);pending=undefined;line.hidden=true;message.hidden=true;focus(id);}
  const releaseDrop=ideas.setDropTarget({over(x,y){return preview(x,y)!==undefined;},drop(id,x,y){const at=target(x,y);if(at===undefined)return false;finish(id,at);return true;}});
  view.dom.addEventListener('pointermove',event=>{if(pending)preview(event.clientX,event.clientY);});
  view.dom.addEventListener('pointerdown',event=>{if(!pending||event.button!==0||(event.target as Element).closest('.script-note'))return;
    if(pending.owner!==activeEntry()?.id){pending=undefined;return;}const at=target(event.clientX,event.clientY);if(at!==undefined){event.preventDefault();event.stopImmediatePropagation();finish(pending.id,at);}},true);
  view.dom.addEventListener('keydown',event=>{if(!pending)return;if((event.ctrlKey||event.metaKey)&&['Home','End'].includes(event.key)){event.preventDefault();event.stopImmediatePropagation();view.dispatch(view.state.tr.setSelection(event.key==='Home'?TextSelection.atStart(view.state.doc):TextSelection.atEnd(view.state.doc)).scrollIntoView());return;}if(event.key==='Escape'){event.preventDefault();pending=undefined;line.hidden=true;message.hidden=true;}else if(event.key==='Enter'){event.preventDefault();event.stopImmediatePropagation();if(pending.owner===activeEntry()?.id){let at=view.state.selection.head;const selection=view.dom.ownerDocument.getSelection();if(selection?.focusNode&&view.dom.contains(selection.focusNode))try{at=view.posAtDOM(selection.focusNode,selection.focusOffset);}catch{/* Detached browser selection: keep the current editor caret. */}finish(pending.id,noteBoundary(view.state.doc,at));}}},true);
  const offIdeas=ideas.onChange(refresh),offRuntime=runtime.subscribe(snapshot=>{const next=snapshot?.status==='ready'&&snapshot.documentId===activeEntry()?.id?snapshot.analysis.total.estimate:null;
    if(estimate!==next){estimate=next;for(const[id,box]of c.boxes)updateBox(view,id,box);}});
  const documentChanged=()=>{focusEpoch++;pending=undefined;line.hidden=true;message.hidden=true;estimate=null;lastIdeaDoc=undefined;refresh();};
  const addEvent=(event:Event)=>{const request=(event as CustomEvent<{owner:string;position:number}>).detail;
    if(request.owner!==activeEntry()?.id||!ideas.enabled()||!editableNotes())return;
    const id=ideas.createIdea('',{category:'notiz'});if(id)finish(id,request.position);
  };
  const placeEvent=(event:Event)=>{const request=(event as CustomEvent<{owner:string;id:string}>).detail;if(request.owner===activeEntry()?.id)arm(request.id);};
  const endPreview=()=>{line.hidden=true;};
  const escape=(event:KeyboardEvent)=>{if(event.key==='Escape'){pending=undefined;line.hidden=true;message.hidden=true;}};
  window.addEventListener('strom-document-changed',documentChanged);window.addEventListener('strom-add-script-note',addEvent);window.addEventListener('strom-place-script-note',placeEvent);
  window.addEventListener('pointerup',endPreview);window.addEventListener('pointercancel',endPreview);window.addEventListener('keydown',escape);
  editor.on('destroy',()=>{offIdeas();offRuntime();releaseRuntime?.();releaseDrop();toggle.remove();showDone.remove();message.remove();line.remove();window.removeEventListener('strom-document-changed',documentChanged);window.removeEventListener('strom-add-script-note',addEvent);window.removeEventListener('strom-place-script-note',placeEvent);window.removeEventListener('pointerup',endPreview);window.removeEventListener('pointercancel',endPreview);window.removeEventListener('keydown',escape);c.observer?.disconnect();if(c.resizeFrame)cancelAnimationFrame(c.resizeFrame);c.boxes.clear();c.heights.clear();c.pendingResize.clear();contexts.delete(view);});
  refresh();return {place:arm,focus,add(position:number){if(!ideas.enabled()||!editableNotes())return;const id=ideas.createIdea('',{category:'notiz'});if(id)finish(id,position);}};
}
