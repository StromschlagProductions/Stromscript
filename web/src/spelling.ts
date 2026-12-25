import {heldBy} from './pointer-hold';
import { Extension, type Editor } from '@tiptap/core';
import { Plugin, PluginKey, TextSelection } from '@tiptap/pm/state';
import { Decoration, DecorationSet } from '@tiptap/pm/view';
import { closeHistory } from '@tiptap/pm/history';
import { activeEntry, workspace } from './workspace';
import { button, el, modal, check as checkbox } from './dialog';
import { readPersonalDictionary, personalWords, learnWords, importWords, exportWords, personalSnapshot, dictionaryStorageError } from './personal-dictionary';
import { dictionarySyncStatus, enableDictionarySync, disableDictionarySync, syncPersonalDictionary } from './spelling-drive';
import './spelling.css';
import type {Ideas} from './ideas';
import {focusedScene,revealSceneTarget,setSceneFocus} from './scene-focus-state';
import {modes as roleModes} from './role-solo';
import {alignSceneViewport,releaseZoomViewport} from './zoom-anchor';
type Issue = {blockId:string;from:number;to:number;word:string;occurrenceId:string};
type Target = {from:number;to:number;word:string;blockId:string;kind:number;text:string;revision:number;owner:unknown;ideaId?:string;field?:HTMLTextAreaElement;epoch?:number};
const key = new PluginKey<DecorationSet>('stromscript-spelling');
export const spellingDecorations = Extension.create({
  name:'spellingDecorations',
  addProseMirrorPlugins() { return [new Plugin({ key,
    state:{init:()=>DecorationSet.empty,apply(tr,old) {
      const decorations = tr.getMeta(key);
      if (decorations) return DecorationSet.create(tr.doc,decorations);
      if (!tr.docChanged || old === DecorationSet.empty) return old;
      // Preserve untouched paragraphs. Dropping thousands of inline spans on
      // each keystroke would turn a local edit into a document-wide DOM update.
      const invalid = new Set<string>();
      tr.mapping.maps.forEach((map,index) => map.forEach((_oldFrom,_oldTo,newFrom,newTo) => {
        const rest = tr.mapping.slice(index+1), size = tr.doc.content.size;
        const from = Math.max(0,Math.min(size,rest.map(newFrom,-1)));
        const to = Math.max(from,Math.min(size,rest.map(newTo,1)));
        for (const pos of [from,to]) {
          const parent = tr.doc.resolve(pos).parent;
          if (parent.isTextblock) invalid.add(parent.attrs.id);
        }
        tr.doc.nodesBetween(from,to,node => {
          if (node.isTextblock) { invalid.add(node.attrs.id); return false; }
        });
      }));
      const mapped = old.map(tr.mapping,tr.doc);
      return mapped.remove(mapped.find().filter(decoration => invalid.has(decoration.spec.blockId)));
    }},props:{decorations:state=>key.getState(state)}
  })]; }
});
let attachContext:(parent:HTMLElement,pos:number)=>void = () => {};
export const attachSpellingContext = (parent:HTMLElement,pos:number) => attachContext(parent,pos);
function notice(text:string,error=false) {
  document.querySelector('#spelling-notice')?.remove();
  const p = el('p',document.body,text); p.id='spelling-notice'; p.className='operation-notice'; p.role=error?'alert':'status';
  if (!error) setTimeout(()=>p.remove(),4500);
}
let attachIdea:(parent:HTMLElement,pos:number)=>void=()=>{};
let attachNote:(parent:HTMLElement,id:string,field:HTMLTextAreaElement)=>void=()=>{};
let paintNote:(id:string,field:HTMLTextAreaElement)=>void=()=>{};
export const attachIdeaSpellingContext=(parent:HTMLElement,pos:number)=>attachIdea(parent,pos);
export const attachNoteSpellingContext=(parent:HTMLElement,id:string,field:HTMLTextAreaElement)=>attachNote(parent,id,field);
export const paintNoteSpelling=(id:string,field:HTMLTextAreaElement)=>paintNote(id,field);
export function initializeSpelling(editor:Editor,ideas:Ideas) {
  let enabled = localStorage.getItem('stromscript-spelling') !== 'false';
  let revision=0, worker:Worker | undefined, sequence=0, ready:Promise<unknown> | undefined;
  let timer:ReturnType<typeof setTimeout> | undefined, running=false, again=false, issues:Issue[]=[], checkedRevision=-1;
  let focusEpoch=0,activeField:HTMLElement=editor.view.dom;
  const focusChanged=(event:FocusEvent)=>{const el=event.target as HTMLElement;const field=el?.matches?.('.script-note-text')?el:ideas.view.dom.contains(el)?ideas.view.dom:el===editor.view.dom?el:undefined;if(field&&field!==activeField){activeField=field;focusEpoch++;}};document.addEventListener('focusin',focusChanged);
  const ignored = new Map<string,{text:string;keys:Set<string>}>();
  const pending = new Map<number,{resolve:(value:any)=>void;reject:()=>void;timer:ReturnType<typeof setTimeout>}>();
  const indicator=el('span',document.querySelector('#navigator-status .status-options')!); indicator.id='spelling-status'; indicator.role='status';
  function state(text:string) { indicator.textContent=text; indicator.title=text; indicator.classList.toggle('critical',text.includes('fehlgeschlagen')); }
  function stop() {
    worker?.terminate(); worker=undefined; ready=undefined;
    for (const p of pending.values()) { clearTimeout(p.timer); p.reject(); } pending.clear();
  }
  function call(op:string,payload:object={}):Promise<any> {
    const w=worker!, id=++sequence;
    return new Promise((resolve,reject) => {
      const timer=setTimeout(()=>{stop();reject(Error());},30000);
      pending.set(id,{resolve,reject:()=>reject(Error()),timer});
      try { w.postMessage({id,op,...payload}); } catch {stop();reject(Error());}
    });
  }
  function connection() {
    if (!worker) {
      worker=new Worker(new URL('spelling/worker.js',location.origin+import.meta.env.BASE_URL),{type:'module'});
      worker.onerror=event=>{event.preventDefault();stop();};
      worker.onmessage=({data})=>{
        const p=pending.get(data.id); if (!p) return;
        clearTimeout(p.timer);pending.delete(data.id); if (data.ok) p.resolve(data.result); else p.reject();
      };
      ready=call('init');
    }
    return ready!;
  }
  const textCache=new WeakMap<object,string>();
  const textOf=(node:typeof editor.state.doc)=>{let text=textCache.get(node.content);if(text===undefined){text=node.textBetween(0,node.content.size,undefined,'\u2028');textCache.set(node.content,text);}return text;};
  function snapshot() {
    const blocks:object[]=[];
    editor.state.doc.forEach(node=>blocks.push({id:node.attrs.id,kind:node.attrs.kind,...(node.attrs.role?{role:node.attrs.role}:{}),runs:[[textOf(node),false,false]]}));
    for(const entry of ideas.entries())blocks.push({id:'idea:'+entry.id,kind:1,runs:[[entry.text.replace(/\n/g,'\u2028'),false,false]]});
    return {format:'stromscript',version:2,blocks,project:{roles:editor.state.doc.attrs.native?.project?.roles??{}}};
  }
  function decorations() {
    const positions=new Map<string,number>();
    editor.state.doc.forEach((node,pos)=>positions.set(node.attrs.id,pos+1));
    return issues.filter(i=>!i.blockId.startsWith('idea:')).flatMap(issue=>{
      const pos=positions.get(issue.blockId);
      return pos===undefined?[]:[Decoration.inline(pos+issue.from,pos+issue.to,{class:'spelling-error','data-spelling-word':issue.word},{blockId:issue.blockId})];
    });
  }
  const allTexts=()=>{const texts=new Map<string,string>();editor.state.doc.forEach(n=>texts.set(n.attrs.id,textOf(n)));for(const e of ideas.entries())texts.set('idea:'+e.id,e.text.replace(/\n/g,'\u2028'));return texts;};
  let checkedTexts=new Map<string,string>();
  const ideaDecorations=()=>{const decos:Decoration[]=[];ideas.view.state.doc.forEach((node,pos)=>{for(const issue of issues)if(issue.blockId==='idea:'+node.attrs.id)decos.push(Decoration.inline(pos+1+issue.from,pos+1+issue.to,{class:'spelling-error','data-spelling-word':issue.word}));});return DecorationSet.create(ideas.view.state.doc,decos);};
  let paintedIdeaContent:unknown,paintedIssues:string|undefined;const mirrorKeys=new WeakMap<HTMLTextAreaElement,string>();
  function paint(){const content=ideas.view.state.doc.content,fingerprint=JSON.stringify(issues.filter(i=>i.blockId.startsWith('idea:')).map(i=>[i.blockId,i.from,i.to,i.word]));if(content===paintedIdeaContent&&fingerprint===paintedIssues)return;paintedIdeaContent=content;paintedIssues=fingerprint;ideas.view.setProps({decorations:ideaDecorations});for(const field of document.querySelectorAll<HTMLTextAreaElement>('.script-note-text'))paintNote(field.closest<HTMLElement>('.script-note')!.dataset.ideaId!,field);}
  paintNote=(id,field)=>{const mirror=field.parentElement?.querySelector<HTMLElement>('.script-note-spelling');if(!mirror)return;const text=field.value,findings=issues.filter(i=>i.blockId==='idea:'+id),fingerprint=JSON.stringify([text,findings.map(i=>[i.from,i.to,i.word])]);if(mirrorKeys.get(field)===fingerprint)return;mirrorKeys.set(field,fingerprint);mirror.replaceChildren();let at=0;for(const issue of findings){if(text.slice(issue.from,issue.to)!==issue.word)continue;mirror.append(document.createTextNode(text.slice(at,issue.from)));const span=document.createElement('span');span.className='spelling-error';span.textContent=text.slice(issue.from,issue.to);mirror.append(span);at=issue.to;}mirror.append(document.createTextNode(text.slice(at)+'\u200b'));};
  function clear() { issues=[];checkedRevision=-1;paint();editor.view.dispatch(editor.state.tr.setMeta(key,[]).setMeta('addToHistory',false)); }
  function schedule() {
    clearTimeout(timer);
    if (!enabled || !activeEntry()) { if (!activeEntry()) stop(); state(enabled?'Rechtschreibung bereit':'Rechtschreibung aus');return; }
    state('Rechtschreibung wartet …');
    timer=setTimeout(()=>void run(),450);
  }
  const composing=()=>editor.view.composing||ideas.view.composing||!!document.querySelector('.script-note-text[data-composing]');
  async function run() {
    if (!enabled || !activeEntry()) return;
    if (composing()) { schedule();return; }
    if (running) { again=true;return; }
    running=true;again=false;
    const token=revision, owner=activeEntry();
    try {
      await connection();
      if (!enabled || revision!==token || activeEntry()!==owner) return;
      const data=snapshot();
      const response=await call('check',{document:data,documentId:owner.id,revision:token,words:personalWords()});
      if (!enabled || token!==revision || owner!==activeEntry()) return;
      if (composing()) {again=true;return;}
      const texts=new Map([...allTexts()].map(([id,text])=>[`${owner.id}:${id}`,text]));checkedTexts=allTexts();
      for (const [id,value] of ignored) if (id.startsWith(owner.id+':') && texts.get(id)!==value.text) ignored.delete(id);
      issues=response.issues.filter((i:Issue)=>!ignored.get(`${owner.id}:${i.blockId}`)?.keys.has(`${i.from}:${i.to}:${i.word}`));
      checkedRevision=token;paint();
      editor.view.dispatch(editor.state.tr.setMeta(key,decorations()).setMeta('addToHistory',false));
      state(issues.length?`Rechtschreibung · ${issues.length} ${issues.length===1?'Fundstelle':'Fundstellen'}`:'Rechtschreibung · keine Fundstellen');
      if (response.diagnostics?.length) state('Rechtschreibung · sehr lange Wörter nicht geprüft');
    } catch {
      if (enabled && token===revision) {clear();state('Rechtschreibung fehlgeschlagen · Einstellungen öffnen');notice('Rechtschreibung konnte nicht geladen oder ausgeführt werden. Schreiben bleibt möglich. Unter Bearbeiten → Rechtschreibung und Wörterbuch erneut einschalten; fehlende Markierungen bedeuten derzeit keine fehlerfreie Prüfung.',true);}
    } finally { running=false;if (again && enabled) schedule(); }
  }
  const changed=(clearAll = true)=>{
    revision++;
    const owner=activeEntry();
    if(owner) editor.state.doc.forEach(node=>{
      const id=`${owner.id}:${node.attrs.id}`, previous=ignored.get(id);
      if(previous && previous.text!==textOf(node)) ignored.delete(id);
    });
    checkedRevision=-1;
    if(issues.length){const texts=allTexts();issues=issues.filter(i=>texts.get(i.blockId)===checkedTexts.get(i.blockId));}paint();
    if (clearAll) clear();
    schedule();
  };
  editor.on('update',()=>changed(false));
  let ideaContent=ideas.view.state.doc.content;const offIdeas=ideas.onChange(()=>{if(ideaContent!==ideas.view.state.doc.content){ideaContent=ideas.view.state.doc.content;changed(false);}});
  editor.on('destroy',()=>{offIdeas();document.removeEventListener('focusin',focusChanged);clearTimeout(timer);stop();});
  window.addEventListener('strom-document-changed',()=>{for(const id of ignored.keys())if(!workspace.order.some(owner=>id.startsWith(owner+':')))ignored.delete(id);changed();});
  window.addEventListener('strom-dictionary-changed',()=>changed());
  window.addEventListener('strom-dictionary-error',(event)=>notice((event as CustomEvent).detail,true));
  function scriptTarget(pos=editor.state.selection.head):Target | undefined {
    if (!enabled || !activeEntry() || !editor.isEditable) return;
    const resolved=editor.state.doc.resolve(pos), text=textOf(resolved.parent), offset=resolved.parentOffset;
    const matches=text.matchAll(/[\p{L}\p{N}][\p{L}\p{M}\p{N}]*(?:['’\-][\p{L}\p{N}][\p{L}\p{M}\p{N}]*)*/gu);
    for (const m of matches) if (offset>=m.index && offset<=m.index+m[0].length)
      return {from:resolved.start()+m.index,to:resolved.start()+m.index+m[0].length,word:m[0],text,kind:resolved.parent.attrs.kind,blockId:resolved.parent.attrs.id,revision,owner:activeEntry(),epoch:focusEpoch};
  }
  function ideaTarget(pos=ideas.view.state.selection.head,field?:HTMLTextAreaElement,id?:string):Target|undefined{
    if(!enabled||!activeEntry()||!ideas.enabled())return;
    const resolved=ideas.view.state.doc.resolve(pos),ideaId=id??resolved.parent.attrs.id,entry=ideas.entries().find(e=>e.id===ideaId);if(!entry)return;
    const text=entry.text.replace(/\n/g,'\u2028'),offset=field?field.selectionStart:resolved.parentOffset;
    for(const m of text.matchAll(/[\p{L}\p{N}][\p{L}\p{M}\p{N}]*(?:['’\-][\p{L}\p{N}][\p{L}\p{M}\p{N}]*)*/gu))if(offset>=m.index&&offset<=m.index+m[0].length)return {from:m.index,to:m.index+m[0].length,word:m[0],text,kind:1,blockId:'idea:'+ideaId,ideaId,field,epoch:focusEpoch,owner:activeEntry(),revision};
  }
  function target():Target|undefined{
    if(!activeField.isConnected||activeField.closest('[hidden],[inert]')||!activeField.getBoundingClientRect().width)return;
    if(activeField.matches('.script-note-text')&&activeField.isConnected)return ideaTarget(undefined,activeField as HTMLTextAreaElement,activeField.closest<HTMLElement>('.script-note')!.dataset.ideaId);
    if(activeField===ideas.view.dom&&ideas.view.dom.isConnected)return ideaTarget();return scriptTarget();
  }
  function fresh(t:Target) {
    if(!enabled||revision!==t.revision||activeEntry()!==t.owner||!editor.isEditable||focusEpoch!==t.epoch)return false;
    if(t.ideaId)return focusEpoch===t.epoch&&(!t.field||t.field.isConnected)&&ideas.entries().find(e=>e.id===t.ideaId)?.text.replace(/\n/g,'\u2028')===t.text;
    return editor.state.doc.textBetween(t.from,t.to,undefined,'\u2028')===t.word;
  }
  function issueTarget(pos=editor.state.selection.head) {
    const t=scriptTarget(pos);if (!t || checkedRevision!==revision) return;
    const offset=t.ideaId?t.from:editor.state.doc.resolve(t.from).parentOffset;
    return issues.some(i=>i.blockId===t.blockId && i.from===offset && i.word===t.word) ? t : undefined;
  }
  async function learn(t=target()) {
    if (!t) {notice('Cursor bitte in ein Wort setzen.');return;}
    if (!fresh(t)) {notice('Text wurde inzwischen geändert. Wort erneut wählen.');return;}
    try {await learnWords([t.word]);notice('Wort im persönlichen Wörterbuch gespeichert.');} catch {dictionaryStorageError();}
  }
  function ignore(t:Target) {
    if (!fresh(t)) return;
    const offset=t.ideaId?t.from:editor.state.doc.resolve(t.from).parentOffset;
    const ignoreId=`${activeEntry().id}:${t.blockId}`;
    let value=ignored.get(ignoreId);
    if (!value || value.text!==t.text) ignored.set(ignoreId,value={text:t.text,keys:new Set()});
    value.keys.add(`${offset}:${offset+t.word.length}:${t.word}`);
    issues=issues.filter(i=>i.blockId!==t.blockId || i.from!==offset || i.word!==t.word);
    paint();editor.view.dispatch(editor.state.tr.setMeta(key,decorations()).setMeta('addToHistory',false));
    schedule();
  }
  function replace(t:Target,word:string) {
    if (!fresh(t)) {notice('Text wurde inzwischen geändert. Fundstelle erneut wählen.');return;}
    if(t.ideaId){const entry=ideas.entries().find(e=>e.id===t.ideaId)!;ideas.markFocused();ideas.editText(t.ideaId,entry.text.slice(0,t.from)+word+entry.text.slice(t.to));ideas.markFocused();ideas.flush();if(t.field){t.field.value=ideas.entries().find(e=>e.id===t.ideaId)!.text;t.field.focus();t.field.setSelectionRange(t.from+word.length,t.from+word.length);}else {let at=1;ideas.view.state.doc.forEach((n,pos)=>{if(n.attrs.id===t.ideaId)at=pos+1+t.from+word.length;});ideas.view.dispatch(ideas.view.state.tr.setSelection(TextSelection.create(ideas.view.state.doc,at)));ideas.view.focus();}return;}
    const marks=editor.state.doc.nodeAt(t.from)?.marks ?? editor.state.doc.resolve(t.from).marks();
    editor.view.dispatch(closeHistory(editor.state.tr));
    const tr=editor.state.tr.replaceWith(t.from,t.to,editor.schema.text(word,marks));
    tr.setSelection(TextSelection.create(tr.doc,t.from+word.length));
    editor.view.dispatch(tr);editor.view.dispatch(closeHistory(editor.state.tr));editor.view.focus();
  }
  async function actions(parent:HTMLElement,t:Target) {
    const group=el('section',parent);group.className='spelling-actions';
    const context=parent.matches('.context-menu');
    if (context) parent.prepend(group);
    group.setAttribute('role','group');group.setAttribute('aria-label','Rechtschreibaktionen');
    group.setAttribute('aria-busy','true');
    const status=context?undefined:el('p',group,'Vorschläge werden geladen …');
    status?.setAttribute('aria-live','polite');
    const separator=()=>{const line=document.createElement('hr');line.className='spelling-separator';line.role='separator';return line;};
    const action=(host:HTMLElement,label:string,callback:()=>void)=>{
      const b=button(host,label,callback);b.type='button';if(context)b.role='menuitem';return b;
    };
    const finish=()=>{parent.closest('dialog')?.close();};
    action(group,'Wort lernen · Alt+L',()=>{void learn(t);finish();}).setAttribute('aria-keyshortcuts','Alt+L');
    action(group,'Einmal ignorieren',()=>{ignore(t);finish();});
    if(context)group.append(separator());
    if (t.kind===2) { if(status)status.textContent='Rollennamen über Rollen & Besetzung ändern';group.removeAttribute('aria-busy');return; }
    try {
      await connection();
      if (!fresh(t) || !group.isConnected) return;
      const words:string[]=await call('suggest',{word:t.word});
      // Suggestions precede the actions. Keep an already pressed action in
      // place until its native click has completed, including a slow press.
      if(group.matches(':active'))await new Promise<void>(resolve=>{
        const released=()=>{
          window.removeEventListener('pointerup',released,true);
          window.removeEventListener('pointercancel',released,true);
          window.removeEventListener('blur',released,true);
          setTimeout(resolve,0);
        };
        window.addEventListener('pointerup',released,true);
        window.addEventListener('pointercancel',released,true);
        window.addEventListener('blur',released,true);
      });
      if (!fresh(t) || !group.isConnected) return;
      if(words.length){
        const suggestions=document.createElement('div');suggestions.className='spelling-suggestions';
        for (const word of words) action(suggestions,word,()=>{replace(t,word);finish();});
        group.prepend(suggestions,separator());
      }
      if(status){status.textContent=words.length?'':'Keine Korrekturvorschläge verfügbar.';status.hidden=!!words.length;}
    } catch {if(status)status.textContent='Vorschläge momentan nicht verfügbar.';}
    finally {group.removeAttribute('aria-busy');}
  }
  const isIdeaIssue=(t:Target|undefined)=>t&&checkedRevision===revision&&issues.some(i=>i.blockId===t.blockId&&i.from===t.from&&i.word===t.word)?t:undefined;
  attachIdea=(parent,pos)=>{const t=isIdeaIssue(ideaTarget(pos));if(t)void actions(parent,t);};
  attachNote=(parent,id,field)=>{const t=isIdeaIssue(ideaTarget(undefined,field,id));if(t)void actions(parent,t);};
  attachContext=(parent,pos)=>{
    const t=issueTarget(pos);if(t)void actions(parent,t);
  };
  function wordActions(t = target()) {
    if (!t) {notice('Cursor bitte in ein Wort setzen.');return;}
    if (!fresh(t)) {notice('Gewähltes Wort wurde geändert. Bitte erneut auswählen.');return;}
    const d=modal('Wortaktionen');el('p',d,`Aktuelles Wort: ${t.word}`);void actions(d,t);
  }
  async function next() {
    const epoch=focusEpoch,owner=activeEntry(),field=activeField;
    if(activeField!==editor.view.dom){if(checkedRevision!==revision)await run();if(focusEpoch!==epoch||activeEntry()!==owner||activeField!==field||checkedRevision!==revision)return;const id=activeField.matches('.script-note-text')?activeField.closest<HTMLElement>('.script-note')!.dataset.ideaId:undefined;const offset=id?(activeField as HTMLTextAreaElement).selectionEnd:ideas.view.state.selection.head;let selected=false;ideas.view.state.doc.forEach((node,pos)=>{if(selected||id&&id!==node.attrs.id)return;const issue=issues.find(i=>i.blockId==='idea:'+node.attrs.id&&(id?i.from>=offset:pos+1+i.from>=offset));if(!issue)return;selected=true;if(id){(activeField as HTMLTextAreaElement).setSelectionRange(issue.from,issue.to);activeField.focus();}else {ideas.view.dispatch(ideas.view.state.tr.setSelection(TextSelection.create(ideas.view.state.doc,pos+1+issue.from,pos+1+issue.to)).scrollIntoView());ideas.view.focus();}});if(!selected)notice('Keine weitere Fundstelle in diesem Bereich.');return;}

    if (!enabled || !activeEntry()) {notice('Rechtschreibung bitte zuerst einschalten und ein Skript öffnen.');return;}
    if (checkedRevision!==revision) {await run();if (checkedRevision!==revision) {notice('Rechtschreibung läuft noch oder ist nicht verfügbar.');return;}}
    if(focusEpoch!==epoch||activeEntry()!==owner||activeField!==field)return;
    const cursor=editor.state.selection.to;
    let selected:Target | undefined;
    editor.state.doc.forEach((node,pos)=>{
      if (selected) return;
      const issue=issues.find(i=>i.blockId===node.attrs.id && pos+1+i.from>=cursor);
      if (issue) selected={from:pos+1+issue.from,to:pos+1+issue.to,word:issue.word,kind:node.attrs.kind,blockId:issue.blockId,text:textOf(node),revision,owner:activeEntry()};
    });
    if (!selected) {notice(issues.length?'Dokumentende erreicht. Für einen neuen Durchgang den Cursor an den Anfang setzen.':'Keine Fundstellen im Skript.');return;}
    const wasFocused=!!focusedScene(editor.state),state=editor.state;
    if(wasFocused&&roleModes(state.doc)?.[state.doc.resolve(selected.from).index(0)]==='hide'){
      editor.view.dispatch(setSceneFocus(state.tr,null,'Szenenfokus aufgehoben; Rechtschreibziel ist durch Solo/Mute ausgeblendet.').setMeta('addToHistory',false));
      notice('Szenenfokus aufgehoben. Die Fundstelle ist durch Solo/Mute ausgeblendet; Filter bewusst ändern.');return;
    }
    const tr=state.tr.setSelection(TextSelection.create(state.doc,selected.from,selected.to)).setMeta('addToHistory',false).scrollIntoView();
    const revealed=revealSceneTarget(state,tr,selected.from,selected.to);
    if(wasFocused)releaseZoomViewport(editor.view.dom);editor.view.dispatch(tr);editor.view.focus();if(wasFocused)alignSceneViewport(editor.view.dom,selected.from);
    if(revealed)notice('Szenenfokus aufgehoben; Rechtschreibziel im vollständigen Skript angezeigt.');
  }
  function settings() {
    // Capture before the modal takes focus (also for touch and other text hosts).
    const selectedWord=target();
    const d=modal('Rechtschreibung und persönliches Wörterbuch');d.id='spelling-settings';
    checkbox(d,'Deutsche Rechtschreibung aktiv',enabled,value=>{
      try {localStorage.setItem('stromscript-spelling',String(value));} catch {notice('Einstellung konnte nicht gespeichert werden.',true);return;}
      enabled=value;revision++;clearTimeout(timer);clear();if (!value) stop();schedule();
      editor.view.dom.setAttribute('spellcheck',String(!enabled));ideas.view.dom.setAttribute('spellcheck','false');paint();
    });
    el('p',d,'Ein persönliches Wörterbuch für alle Projekte. Schreibweisen werden erst nach erfolgreicher Speicherung gelernt.');
    const currentWord=button(d,'Aktuelles Wort prüfen …',()=>{d.close();wordActions(selectedWord);}); currentWord.id='spelling-actions';
    currentWord.disabled=!selectedWord;
    el('p',d,selectedWord?`Gewähltes Wort: ${selectedWord.word}`:'Zuerst den Cursor in das gewünschte Wort setzen.');
    const nextWord=button(d,'Nächste Fundstelle · Strg+M',()=>{d.close();void next();}); nextWord.id='spelling-next'; nextWord.setAttribute('aria-keyshortcuts','Control+M');
    const help=el('details',d); help.id='spelling-help'; el('summary',help,'Hilfe und Tastenkürzel');
    el('p',help,'Rechtsklick auf ein rot unterstrichenes Wort: Vorschläge stehen zuerst, danach Wort lernen und Einmal ignorieren. Auf iPad/Touch: Cursor in das Wort setzen und hier Aktuelles Wort prüfen öffnen.');
    el('p',help,'Wort lernen: Alt+L (L wie Lernen). Nächste Fundstelle: Strg+M (auf dem Mac ebenfalls Control). Beide Kürzel gelten im fokussierten, bearbeitbaren Skript, Ideenpool und in Skriptnotizen. Sie bleiben im aktiven Bereich. AltGr, zusätzliche Modifikatoren und IME-Eingabe lösen keine Wortaktion aus. Gedrückthalten wiederholt den Befehl nicht. Strg+L bleibt der Browseradresszeile vorbehalten. Am Dokumentende wird nicht automatisch umgesprungen.');
    el('p',help,'Das persönliche Wörterbuch gilt für alle Projekte. Verwaltung, Import/Export und optionaler Geräteabgleich stehen in diesem Fenster. Prüfung und gelernte Wörter funktionieren nach vollständigem Laden auch offline.');

    const sync=el('p',d);const syncState=()=>sync.textContent=dictionarySyncStatus;
    syncState();window.addEventListener('strom-dictionary-sync-status',syncState);d.addEventListener('close',()=>window.removeEventListener('strom-dictionary-sync-status',syncState));
    const driveSettings=el('details',d);el('summary',driveSettings,'Optionaler Geräteabgleich über Drive');
    button(driveSettings,'Mit diesem Konto und Speicherort abgleichen',()=>void enableDictionarySync().catch(e=>notice(e.message,true)));
    button(driveSettings,'Nur lokal verwenden',()=>void disableDictionarySync().catch(dictionaryStorageError));
    button(driveSettings,'Jetzt abgleichen',()=>void syncPersonalDictionary(true));
    el('p',driveSettings,'Die Drive-Zuordnung gilt ausschließlich für das bewusst gewählte Konto und den aktuellen Speicherort. Erneutes Zuordnen überträgt diese persönliche Liste ausdrücklich dorthin. Lokales Schreiben braucht keine Anmeldung.');
    const search=el('input',d);search.type='search';search.placeholder='Wörter suchen';search.setAttribute('aria-label','Gelernte Wörter suchen');
    const list=el('div',d);list.className='personal-words';
    function render() {
      if(heldBy(list,render))return;
      list.replaceChildren();const words=personalWords().filter(word=>word.toLocaleLowerCase('de').includes(search.value.toLocaleLowerCase('de')));
      el('p',list,`${words.length} gelernte Wörter`);
      // Paginated DOM avoids blocking on large imported dictionaries.
      let shown=0;
      const more=()=>{for(const word of words.slice(shown,shown+100)) {
        const row=el('div',list);el('span',row,word);button(row,'Entfernen',()=>void learnWords([word],true).catch(dictionaryStorageError)).setAttribute('aria-label',`${word} entfernen`);
      } shown+=100;load.hidden=shown>=words.length;};
      const load=button(list,'Weitere Wörter anzeigen',more);more();
    }
    search.oninput=render;render();window.addEventListener('strom-dictionary-changed',render);d.addEventListener('close',()=>window.removeEventListener('strom-dictionary-changed',render));
    button(d,'Persönliches Wörterbuch exportieren',()=>{
      const url=URL.createObjectURL(new Blob([exportWords(personalSnapshot().data)],{type:'application/json'}));
      const a=el('a',d);a.href=url;a.download='STROMSCRIPT-persoenliches-Woerterbuch.json';a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
    });
    const file=el('input',d);file.type='file';file.accept='.json,application/json';file.hidden=true;file.id='dictionary-import';
    button(d,'Persönliches Wörterbuch importieren (zusammenführen)',()=>file.click());
    const result=el('p',d);result.role='status';
    file.onchange=async()=>{
      try {const f=file.files?.[0];if (!f) return;if (f.size>8_000_000) throw Error('Wörterbuchimport ist zu groß.');
        const words=importWords(await f.text());await learnWords(words);result.role='status';result.textContent='Wörterbuchimport dauerhaft zusammengeführt.';
      } catch(e) {result.role='alert';result.textContent=e instanceof Error?e.message:'Import konnte nicht gespeichert werden.';} finally {file.value='';}
    };
    const licenses=el('a',d,'Hunspell, Wörterbuch: Quellen und Lizenzen');licenses.href=import.meta.env.BASE_URL+'spelling/LICENSES.txt';licenses.target='_blank';licenses.rel='noopener';
  }
  const edit=document.querySelectorAll('nav > details')[1].querySelector('.menu-items')!;
  button(edit,'Rechtschreibung und Wörterbuch …',settings).id='spelling-settings-open';
  document.addEventListener('keydown',event=>{
    if (event.defaultPrevented || event.isComposing || editor.view.composing || event.keyCode===229 || event.getModifierState('AltGraph') || ideas.view.composing || !editor.isEditable || !(event.target instanceof Element) || !(event.target===editor.view.dom||ideas.view.dom.contains(event.target)||event.target.matches('.script-note-text'))) return;
    if(event.shiftKey || event.metaKey || (event.target instanceof Element && !event.target.matches('.script-note-text')&&event.target.closest('input,textarea,select,dialog,[contenteditable="false"]')))return;
    const learnKey=event.altKey&&!event.ctrlKey&&event.code==='KeyL';
    const nextKey=event.ctrlKey&&!event.altKey&&event.code==='KeyM';
    if(!learnKey&&!nextKey)return;
    event.preventDefault();event.stopImmediatePropagation();
    // Consume a held shortcut, including after the first learning operation
    // removed its finding. Repeats must not fall through to native text input.
    if(event.repeat)return;
    if(learnKey){const t=activeField===editor.view.dom?issueTarget():isIdeaIssue(target());if(t)void learn(t);}else void next();
  },true);
  editor.view.dom.setAttribute('spellcheck',String(!enabled));
  void readPersonalDictionary().then(schedule).catch(()=>{dictionaryStorageError();state('Wörterbuch laden fehlgeschlagen');});
  schedule();
}
