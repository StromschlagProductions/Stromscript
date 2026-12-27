import {Extension,type Editor} from '@tiptap/core';
import {Plugin,PluginKey,TextSelection,type EditorState} from '@tiptap/pm/state';
import {Decoration,DecorationSet,type EditorView} from '@tiptap/pm/view';
import type {Ideas} from '../ideas';
import type {RuntimeSource} from '../timeline/contracts';
import {activeEntry,currentView} from '../workspace';
import {readPreferences} from '../narrative-timeline/preferences';
import {placement,positionText,targetSeconds,effectiveCategory,categoryLabels,modelRole} from '../forge-plan-data';
import {shownNotes,noteView,type NotePosition} from './data';
import {changeNotes,currentNotes,noteBoundary,placeNote,rawNotes,unplaceNote} from './positions';
import './notes.css';
import {paintNoteSpelling} from '../spelling';
import {showNoteMenu,closeNoteMenu} from './menu';
import {refreshFloatingMenus} from '../menus';
import {claimContextMenu} from '../context-menu';
import {noteInScene,sceneFocusChanged} from '../scene-focus-state';
import {documentPairs,outsidePair} from '../dual-dialogue/view';
import {soloKey} from '../role-solo';

const renderKey=new PluginKey<{token:number;decos:DecorationSet;ids?:Set<string>}>('scriptNotesView');
let token=0;
interface Box {root:HTMLElement;field:HTMLTextAreaElement;time:HTMLElement;lastText?:string;lastTime?:string;lastDone?:boolean;owner?:string;token:number;composing:boolean;lastWidth?:number}
interface Controller {ideas:Ideas;refresh():void;place(id:string):void;focus(id:string):void;scriptAction():void;estimate():number|null}
interface Context {boxes:Map<string,Box>;controller?:Controller;controllerEditor?:Editor;observer?:ResizeObserver;heights:Map<string,number>;entries:Map<string,{id:string;text:string;extra:Record<string,unknown>|null}>;notesSource?:unknown;notes:Map<string,NotePosition>;pendingResize:Set<Box>;resizeFrame?:number}
const contexts=new WeakMap<EditorView,Context>();
function context(view:EditorView){let c=contexts.get(view);if(!c){c={boxes:new Map(),heights:new Map(),entries:new Map(),notes:new Map(),pendingResize:new Set()};contexts.set(view,c);}return c;}
function noteMap(view:EditorView){const c=context(view),source=currentNotes(view.state.doc);if(c.notesSource!==source){c.notesSource=source;c.notes=new Map(source?.items.map(n=>[n.ideaId,n]));}return c.notes;}
const button=(text:string,action:()=>void)=>{const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=action;return b;};
function isCurrent(view:EditorView,box:Box){return activeEntry()?.id===box.owner&&renderKey.getState(view.state)?.token===box.token&&box.root.isConnected;}
function resizeField(box:Box){box.field.style.height='0px';box.field.style.height=Math.max(box.field.scrollHeight,22)+'px';}
function queueResize(c:Context,box:Box){c.pendingResize.add(box);c.resizeFrame??=requestAnimationFrame(()=>{c.resizeFrame=undefined;const list=[...c.pendingResize].filter(b=>b.root.isConnected);c.pendingResize.clear();for(const b of list)b.field.style.height='0px';const heights=list.map(b=>Math.max(b.field.scrollHeight,22));list.forEach((b,i)=>{b.field.style.height=heights[i]+'px';});});}
function updateBox(view:EditorView,id:string,box:Box){
  const c=context(view),entry=c.entries.get(id);
  const note=noteMap(view).get(id);
  if(!entry||!note)return;
  if(!box.composing&&box.lastText!==entry.text){
    const start=box.field.selectionStart,end=box.field.selectionEnd,focused=document.activeElement===box.field;
    box.field.value=entry.text;box.lastText=entry.text;resizeField(box);paintNoteSpelling(id,box.field);
    if(focused)box.field.setSelectionRange(Math.min(start,entry.text.length),Math.min(end,entry.text.length));
  }
  const extra='extra' in entry?entry.extra:entry,at=placement(extra),ideas=c.controller?.ideas;
  const category=effectiveCategory(extra,entry.text).category,station=ideas?.stationLabel(extra);
  const planLabel=at===null?'':`Geplant ${positionText(at,ideas?targetSeconds(ideas.plan()):targetSeconds(view.state.doc.attrs.native?.project?.forgePlan),c.controller?.estimate()??null)}`;
  const parts=[category?categoryLabels[category]:'',station?.text??'',planLabel],label=JSON.stringify(parts);
  if(box.lastTime!==label){box.time.replaceChildren();parts.forEach((text,index)=>{if(!text)return;if(box.time.childNodes.length)box.time.append(' · ');const span=document.createElement('span');span.className=index===0?'note-category':index===1?'note-station':'note-plan';span.textContent=text;box.time.append(span);});box.time.hidden=!parts.some(Boolean);box.lastTime=label;}
  if(box.lastDone!==!!note.done){box.root.setAttribute('aria-label',note.done?'Skriptnotiz · Erledigt':'Skriptnotiz · Offen');box.root.classList.toggle('is-done',!!note.done);box.lastDone=!!note.done;}
}
function createBox(view:EditorView,id:string,instance:number){
  const c=context(view),root=document.createElement('span');root.className='script-note';root.contentEditable='false';root.dataset.ideaId=id;root.setAttribute('role','group');root.setAttribute('aria-label','Skriptnotiz');
  const field=document.createElement('textarea');field.className='script-note-text';field.setAttribute('aria-label','Text der Skriptnotiz');field.rows=1;field.spellcheck=false;
  const time=document.createElement('span');time.className='script-note-time';time.hidden=true;
  const box:Box={root,field,time,owner:activeEntry()?.id,token:instance,composing:false};
  const guarded=(action:()=>void)=>()=>{if(isCurrent(view,box))action();};
  const open=(x:number,y:number)=>{if(!isCurrent(view,box)||!c.controller)return;field.focus({preventScroll:true});showNoteMenu(c.controllerEditor!,c.controller.ideas,id,field,x,y,{
    done:()=>{changeNotes(c.controllerEditor!,store=>({...store,items:store.items.map(n=>n.ideaId===id?{...n,done:!n.done}:n)}));c.controller?.focus(id);},
    move:()=>c.controller?.place(id),
    remove:()=>{c.controller?.ideas.flush();unplaceNote(c.controllerEditor!,id);c.controller?.scriptAction();},
    hideDone:()=>{changeNotes(c.controllerEditor!,store=>({...store,showDone:false}));c.controller?.scriptAction();}
  });};
  const access=button('⋯',()=>{const r=access.getBoundingClientRect();open(r.left,r.bottom);});access.className='script-note-menu';access.setAttribute('aria-label','Skriptnotiz-Aktionen');access.setAttribute('aria-haspopup','menu');
  access.onpointerdown=event=>{if(event.button===0)event.preventDefault();};
  root.addEventListener('contextmenu',event=>{event.preventDefault();event.stopPropagation();
    // Native textarea right-click selection differs between engines. Use the
    // identically wrapped spelling mirror to resolve the actual pointed word.
    if(event.target===field){const mirror=root.querySelector('.script-note-spelling');if(mirror){const walker=document.createTreeWalker(mirror,NodeFilter.SHOW_TEXT);let offset=0,node:Node|null;while(node=walker.nextNode()){const value=node.textContent??'';for(const m of value.matchAll(/[\p{L}\p{N}][\p{L}\p{M}\p{N}]*(?:['’\-][\p{L}\p{N}][\p{L}\p{M}\p{N}]*)*/gu)){const range=document.createRange();range.setStart(node,m.index);range.setEnd(node,m.index+m[0].length);if([...range.getClientRects()].some(r=>event.clientX>=r.left&&event.clientX<=r.right&&event.clientY>=r.top&&event.clientY<=r.bottom)){const at=offset+m.index;if(at<field.selectionStart||at>=field.selectionEnd)field.setSelectionRange(at,at);break;}}offset+=value.length;}}}
    open(event.clientX,event.clientY);});
  root.addEventListener('keydown',event=>{if(event.key==='ContextMenu'||(event.shiftKey&&event.key==='F10')){event.preventDefault();event.stopPropagation();const r=field.getBoundingClientRect();open(r.left,r.top);}});
  const writing=document.createElement('span');writing.className='script-note-writing';const mirror=document.createElement('span');mirror.className='script-note-spelling';mirror.setAttribute('aria-hidden','true');writing.append(mirror,field);root.append(writing,time,access);c.boxes.set(id,box);c.heights.delete(id);domContexts.set(root,c);
  if(!c.controller&&!c.entries.size)for(const e of view.state.doc.attrs.native?.project?.ideas??[]){const{id:ideaId,text,...extra}=e;c.entries.set(ideaId,{id:ideaId,text,extra});}
  field.addEventListener('focus',()=>c.controller?.ideas.markFocused());
  field.addEventListener('compositionstart',()=>{box.composing=true;field.dataset.composing='true';});
  const save=()=>{if(isCurrent(view,box)&&!box.composing){box.lastText=field.value;c.controller?.ideas.editText(id,field.value);resizeField(box);}};
  field.addEventListener('input',save);field.addEventListener('compositionend',()=>{box.composing=false;delete field.dataset.composing;save();});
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
      const box=c.boxes.get(key);if(box&&box.root===el&&Math.abs((box.lastWidth??-1)-entry.contentRect.width)>.1){box.lastWidth=entry.contentRect.width;queueResize(c,box);}
      if(Math.abs((c.heights.get(key)??-1)-height)>.1){c.heights.set(key,height);changed=true;}}
    if(changed)window.dispatchEvent(new Event('strom-layout'));
  });
  c.observer.observe(root);updateBox(view,id,box);
  queueResize(c,box);
  return root;
}
function decorations(state:EditorState,instance:number,ids?:Set<string>){
  const allowed=ids??new Set<string>((state.doc.attrs.native?.project?.ideas??[]).map((e:any)=>e.id));
  return DecorationSet.create(state.doc,(noteView(currentNotes(state.doc))==='notes'?[]:shownNotes(currentNotes(state.doc))).filter(n=>allowed.has(n.ideaId)&&noteInScene(state,n.position!)).map((n,index)=>Decoration.widget(outsidePair(state,noteBoundary(state.doc,n.position!)),
    view=>createBox(view,n.ideaId,instance),{key:`script-note-${instance}-${n.ideaId}`,side:-10000+index,
      stopEvent:()=>true,ignoreSelection:true,destroy:dom=>{const c=contextForDOM(dom);if(c){c.observer?.unobserve(dom as Element);for(const[id,box]of c.boxes)if(box.root===dom){c.boxes.delete(id);c.heights.delete(id);}}}})));
}
const domContexts=new WeakMap<Node,Context>();
const contextForDOM=(dom:Node)=>domContexts.get(dom);
export const scriptNoteDecorations=Extension.create({name:'scriptNoteDecorations',addProseMirrorPlugins(){return [new Plugin({
  key:renderKey,
  state:{init:(_config,state)=>{const instance=++token;return {token:instance,decos:decorations(state,instance),ids:undefined as Set<string>|undefined};},apply(tr,old,previous,state){
    const ids=tr.getMeta(renderKey) as Set<string>|undefined;
    const changed=rawNotes(tr.before)!==rawNotes(tr.doc)||tr.before.attrs.native?.project?.ideas!==tr.doc.attrs.native?.project?.ideas||sceneFocusChanged(previous,state)||
      (tr.docChanged||!!tr.getMeta(soloKey))&&(documentPairs(tr.before).length>0||documentPairs(tr.doc).length>0);
    return {...old,ids:ids??(changed?undefined:old.ids),decos:changed||ids?decorations(state,old.token,ids):old.decos.map(tr.mapping,tr.doc)};
  }},props:{decorations:state=>renderKey.getState(state)?.decos},
  // A workspace switch rebuilds plugin views AFTER drawing the next document.
  // Individual widget destroy callbacks unregister old DOM. The controller and
  // its newly drawn boxes belong to the EditorView lifetime, not a document.
  view(view){return {update(current,previous){
    if(current.state.doc.attrs.native?.project?.ideas!==previous.doc.attrs.native?.project?.ideas||rawNotes(current.state.doc)!==rawNotes(previous.doc)||sceneFocusChanged(previous,current.state))context(current).controller?.refresh();
  }};},
})];}});

/** Additional SCREEN-only heights. Output and semantic script indexes never read them. */
export function scriptNoteLayout(view:EditorView){
  if(noteView(currentNotes(view.state.doc))!=='combined')return [];
  const c=context(view),items=shownNotes(currentNotes(view.state.doc)).filter(n=>noteInScene(view.state,n.position!)),scale=Number(getComputedStyle(document.documentElement).getPropertyValue('--view-zoom'))||1;
  return items.flatMap(note=>{const box=c.boxes.get(note.ideaId);if(!box?.root.isConnected)return[];
    let measured=c.heights.get(note.ideaId);if(measured===undefined){measured=box.root.getBoundingClientRect().height/scale;c.heights.set(note.ideaId,measured);}
    const height=measured+16;
    return [{position:outsidePair(view.state,noteBoundary(view.state.doc,note.position!)),height,id:note.ideaId}];});
}
export const scriptNoteLayoutKey=(view:EditorView)=>JSON.stringify(scriptNoteLayout(view).map(n=>[n.position,Math.round(n.height*64)/64,n.id]));

export function initializeScriptNotes(editor:Editor,ideas:Ideas,runtime:RuntimeSource){
  const view=editor.view,c=context(view);c.controllerEditor=editor;
  let estimate:number|null=null,releaseRuntime:(()=>void)|undefined,lastIdeaDoc:unknown,refreshing=false,focusEpoch=0,pending:{id:string;owner:string}|undefined;
  const views = { combined: 'Skript und Notizen', script: 'Nur Skript', notes: 'Nur Notizen' } as const;
  const toggle=button('Skriptnotizen ▾',()=>openViews());toggle.id='script-notes-toggle';toggle.setAttribute('aria-haspopup','menu');
  document.querySelector('#zoom')?.closest('label')?.after(toggle);
  const only=document.createElement('section');only.className='script-notes-only';only.setAttribute('aria-label','Platzierte Skriptnotizen');only.hidden=true;document.querySelector('#script-frame')?.append(only);
  let onlyKey='',viewMenu:HTMLElement|undefined;let onlyBoxes:Box[]=[];
  function openViews(){
    viewMenu?.remove();viewMenu=document.createElement('div');viewMenu.className='context-menu floating-menu note-views';viewMenu.role='menu';viewMenu.setAttribute('aria-label','Notizansicht');
    claimContextMenu(viewMenu);
    const store=currentNotes(view.state.doc),mode=noteView(store);
    for (const value of Object.keys(views) as (keyof typeof views)[]) {
      const item = button(views[value], () => {
        viewMenu?.remove();
        changeNotes(editor, s => ({...s, view:value, visible:value!=='script'}));
        ideas.markFocused('script');
        toggle.focus();
      });
      item.role = 'menuitemradio';
      item.setAttribute('aria-checked', String(mode === value));
      viewMenu.append(item);
    }
    const done = button('Erledigte ausblenden', () => {
      viewMenu?.remove();
      changeNotes(editor, s => ({...s, showDone:s.showDone===false}));
      ideas.markFocused('script');
      toggle.focus();
    });
    done.role = 'menuitemcheckbox';
    done.setAttribute('aria-checked', String(store?.showDone===false));
    viewMenu.append(document.createElement('hr'), done);
    for (const item of viewMenu.querySelectorAll('button')) {
      const mark = document.createElement('span');
      mark.setAttribute('aria-hidden', 'true');
      mark.textContent = '✓';
      item.prepend(mark);
    }
    document.body.append(viewMenu);const r=toggle.getBoundingClientRect();viewMenu.style.left=Math.max(8,Math.min(r.left,innerWidth-viewMenu.offsetWidth-8))+'px';viewMenu.style.top=r.bottom+'px';
    viewMenu.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();viewMenu?.remove();toggle.focus();}else if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){e.preventDefault();const bs=[...viewMenu!.querySelectorAll('button')],at=bs.indexOf(document.activeElement as HTMLButtonElement);bs[e.key==='Home'?0:e.key==='End'?bs.length-1:(at+(e.key==='ArrowUp'?-1:1)+bs.length)%bs.length]?.focus();}};viewMenu.querySelector('button')?.focus();
  }
  const outsideViews=(e:PointerEvent)=>{if(viewMenu&&!viewMenu.contains(e.target as Node)&&e.target!==toggle){viewMenu.remove();viewMenu=undefined;}};document.addEventListener('pointerdown',outsideViews);
  function projectOnly(){
    const mode=noteView(currentNotes(view.state.doc));only.hidden=mode!=='notes';document.querySelector('#script-frame')?.classList.toggle('notes-only',mode==='notes');
    const notes=mode==='notes'?shownNotes(currentNotes(view.state.doc)).filter(n=>c.entries.has(n.ideaId)&&noteInScene(view.state,n.position!)).sort((a,b)=>a.position!-b.position!):[];
    const scenes:{position:number;title:string}[]=[];if(mode==='notes')view.state.doc.forEach((node,position)=>{if(node.attrs.kind===0)scenes.push({position,title:node.textContent||'Unbenannte Szene'});});
    const key=JSON.stringify([activeEntry()?.id,mode,notes.map(n=>[n.ideaId,n.position]),scenes]);if(key===onlyKey)return;onlyKey=key;
    for(const box of onlyBoxes){c.observer?.unobserve(box.root);const id=box.root.dataset.ideaId!;if(c.boxes.get(id)===box){c.boxes.delete(id);c.heights.delete(id);}}onlyBoxes=[];
    only.replaceChildren();if(mode!=='notes')return;
    if(!notes.length){const p=document.createElement('p');p.textContent='Keine platzierten Notizen in dieser Ansicht.';only.append(p);return;}
    let lastScene:string|undefined;for(const note of notes){const scene=scenes.filter(s=>s.position<note.position!).at(-1)?.title??'Ohne zugehörige Szene';if(scene!==lastScene){const h=document.createElement('h2');h.textContent=scene;only.append(h);lastScene=scene;}only.append(createBox(view,note.ideaId,renderKey.getState(view.state)!.token));onlyBoxes.push(c.boxes.get(note.ideaId)!);}
  }
  const message=document.createElement('span');message.className='script-note-message';message.setAttribute('role','status');document.body.append(message);
  const line=document.createElement('div');line.className='script-note-drop-line';line.hidden=true;document.body.append(line);
  function focus(id:string){const epoch=++focusEpoch,owner=activeEntry()?.id,before=document.activeElement;requestAnimationFrame(()=>{if(epoch!==focusEpoch||pending||owner!==activeEntry()?.id||(document.activeElement!==before&&document.activeElement!==document.body))return;const box=c.boxes.get(id);box?.root.scrollIntoView({block:'nearest'});box?.field.focus();ideas.markFocused('script');});}
  function refresh(){
    if(refreshing)return;refreshing=true;
    try{
      const raw=rawNotes(view.state.doc),store=currentNotes(view.state.doc);
      toggle.disabled=!ideas.enabled()||(raw!==undefined&&!store);
      const mode=noteView(store);
      if (toggle.dataset.view !== mode) {
        toggle.dataset.view=mode;
        toggle.title='Aktive Ansicht: ' + views[mode];
      }
      const changed=lastIdeaDoc!==ideas.view.state.doc;
      if(changed)c.entries=new Map(ideas.entries().map(e=>[e.id,e]));
      const planNeedsEstimate=targetSeconds(ideas.plan())===null;
      let stationNeedsEstimate:boolean|undefined;
      const needed=store?.visible!==false&&store?.items.some(n=>{
        const extra=c.entries.get(n.ideaId)?.extra;
        return n.position!==null&&(placement(extra)!==null&&planNeedsEstimate||!!modelRole(extra)&&(stationNeedsEstimate??=readPreferences(currentView().narrativeTimeline).basis.kind==='estimate'));
      });
      if(needed&&!releaseRuntime){releaseRuntime=()=>{};releaseRuntime=runtime.acquire();}else if(!needed&&releaseRuntime){releaseRuntime();releaseRuntime=undefined;}
      if(changed){lastIdeaDoc=ideas.view.state.doc;view.dispatch(view.state.tr.setMeta(renderKey,new Set(c.entries.keys())).setMeta('addToHistory',false));}
      projectOnly();
      for(const[id,box]of c.boxes)updateBox(view,id,box);
    }finally{refreshing=false;}
  }
  function editableNotes(){const raw=rawNotes(view.state.doc);return raw===undefined||!!currentNotes(view.state.doc);}
  function arm(id:string){if(!editableNotes()){message.textContent='Dieses neuere Skriptnotizformat bleibt unverändert erhalten.';message.hidden=false;return;}ideas.flush();const owner=activeEntry()?.id;if(!owner||!ideas.entries().some(e=>e.id===id))return;
    focusEpoch++;pending={id,owner};view.dom.dataset.notePlacement='true';window.dispatchEvent(new Event('strom-placement-changed'));if(noteView(currentNotes(view.state.doc))==='notes')changeNotes(editor,s=>({...s,view:'combined',visible:true}));window.dispatchEvent(new Event('strom-open-script'));message.textContent='Stelle zwischen Skriptabsätzen wählen oder Enter an der aktuellen Stelle. Escape bricht ab.';message.hidden=false;view.focus();}
  c.controller={ideas,refresh,place:arm,focus,scriptAction:()=>ideas.markFocused('script'),estimate:()=>estimate};
  const valid=()=>editableNotes()&&ideas.enabled()&&!view.dom.closest('[hidden],[inert]')&&!!view.dom.getBoundingClientRect().width;
  function target(x:number,y:number){if(!valid())return undefined;const rect=view.dom.getBoundingClientRect();if(x<rect.left||x>rect.right||y<rect.top||y>rect.bottom)return undefined;
    const pos=view.posAtCoords({left:x,top:y});return pos?noteBoundary(view.state.doc,pos.pos):undefined;}
  function preview(x:number,y:number){const at=target(x,y);line.hidden=at===undefined;if(at!==undefined){const rect=view.dom.getBoundingClientRect(),coords=view.coordsAtPos(at);line.style.cssText=`left:${rect.left}px;top:${coords.top}px;width:${rect.width}px`; }return at;}
  function finish(id:string,at:number){ideas.flush();placeNote(editor,id,at);ideas.flush(true);pending=undefined;delete view.dom.dataset.notePlacement;window.dispatchEvent(new Event('strom-placement-changed'));line.hidden=true;message.hidden=true;focus(id);}
  const releaseDrop=ideas.setDropTarget({over(x,y){return preview(x,y)!==undefined;},drop(id,x,y){const at=target(x,y);if(at===undefined)return false;finish(id,at);return true;}});
  view.dom.addEventListener('pointermove',event=>{if(pending)preview(event.clientX,event.clientY);});
  view.dom.addEventListener('pointerdown',event=>{if(!pending||event.button!==0||(event.target as Element).closest('.script-note'))return;
    if(pending.owner!==activeEntry()?.id){pending=undefined;return;}const at=target(event.clientX,event.clientY);if(at!==undefined){event.preventDefault();event.stopImmediatePropagation();finish(pending.id,at);}},true);
  view.dom.addEventListener('keydown',event=>{if(!pending)return;if((event.ctrlKey||event.metaKey)&&['Home','End'].includes(event.key)){event.preventDefault();event.stopImmediatePropagation();view.dispatch(view.state.tr.setSelection(event.key==='Home'?TextSelection.atStart(view.state.doc):TextSelection.atEnd(view.state.doc)).scrollIntoView());return;}if(event.key==='Escape'){event.preventDefault();pending=undefined;delete view.dom.dataset.notePlacement;window.dispatchEvent(new Event('strom-placement-changed'));line.hidden=true;message.hidden=true;}else if(event.key==='Enter'){event.preventDefault();event.stopImmediatePropagation();if(pending.owner===activeEntry()?.id){let at=view.state.selection.head;const selection=view.dom.ownerDocument.getSelection();if(selection?.focusNode&&view.dom.contains(selection.focusNode))try{at=view.posAtDOM(selection.focusNode,selection.focusOffset);}catch{/* Detached browser selection: keep the current editor caret. */}finish(pending.id,noteBoundary(view.state.doc,at));}}},true);
  const scriptUpdated=()=>{if(noteView(currentNotes(view.state.doc))==='notes')refresh();};editor.on('update',scriptUpdated);
  const offIdeas=ideas.onChange(refresh),offRuntime=runtime.subscribe(snapshot=>{const next=snapshot?.status==='ready'&&snapshot.documentId===activeEntry()?.id?snapshot.analysis.total.estimate:null;
    if(estimate!==next){estimate=next;for(const[id,box]of c.boxes)updateBox(view,id,box);}});
  const documentChanged=()=>{viewMenu?.remove();onlyKey='';focusEpoch++;pending=undefined;delete view.dom.dataset.notePlacement;window.dispatchEvent(new Event('strom-placement-changed'));line.hidden=true;message.hidden=true;estimate=null;lastIdeaDoc=undefined;refresh();};
  const addEvent=(event:Event)=>{const request=(event as CustomEvent<{owner:string;position:number}>).detail;
    if(request.owner!==activeEntry()?.id||!ideas.enabled()||!editableNotes())return;
    const id=ideas.createIdea('',{category:'notiz'});if(id)finish(id,request.position);
  };
  const placeEvent=(event:Event)=>{const request=(event as CustomEvent<{owner:string;id:string}>).detail;if(request.owner===activeEntry()?.id)arm(request.id);};
  const endPreview=()=>{line.hidden=true;};
  const escape=(event:KeyboardEvent)=>{if(event.key==='Escape'){pending=undefined;delete view.dom.dataset.notePlacement;window.dispatchEvent(new Event('strom-placement-changed'));line.hidden=true;message.hidden=true;}};
  window.addEventListener('strom-document-changed',documentChanged);window.addEventListener('strom-add-script-note',addEvent);window.addEventListener('strom-place-script-note',placeEvent);
  window.addEventListener('pointerup',endPreview);window.addEventListener('pointercancel',endPreview);window.addEventListener('keydown',escape);
  editor.on('destroy',()=>{offIdeas();offRuntime();releaseRuntime?.();releaseDrop();toggle.remove();only.remove();viewMenu?.remove();closeNoteMenu();document.removeEventListener('pointerdown',outsideViews);editor.off('update',scriptUpdated);message.remove();line.remove();window.removeEventListener('strom-document-changed',documentChanged);window.removeEventListener('strom-add-script-note',addEvent);window.removeEventListener('strom-place-script-note',placeEvent);window.removeEventListener('pointerup',endPreview);window.removeEventListener('pointercancel',endPreview);window.removeEventListener('keydown',escape);c.observer?.disconnect();if(c.resizeFrame)cancelAnimationFrame(c.resizeFrame);c.boxes.clear();c.heights.clear();c.pendingResize.clear();contexts.delete(view);});
  refresh();return {place:arm,focus,add(position:number){if(!ideas.enabled()||!editableNotes())return;const id=ideas.createIdea('',{category:'notiz'});if(id)finish(id,position);},
    /** A dictated note: same box and same idea, but the focus stays where it is. */
    dictated(position:number,text:string){if(!ideas.enabled()||!editableNotes())return undefined;const id=ideas.createIdea(text,{category:'notiz'});if(!id)return undefined;
      placeNote(editor,id,position);ideas.flush(true);ideas.markFocused('script');return id;},
    discard(id:string){changeNotes(editor,store=>({...store,items:store.items.filter(item=>item.ideaId!==id)}));ideas.discardIdea(id);ideas.markFocused('script');}};
}
