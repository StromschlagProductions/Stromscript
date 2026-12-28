import {appendExtensionContext} from '../extensions/surfaces';
import { presentDialog } from "../window-frame";
import type {Editor} from '@tiptap/core';
import {TextSelection} from '@tiptap/pm/state';
import {closeHistory} from '@tiptap/pm/history';
import type {Ideas} from '../ideas';
import {activeEntry} from '../workspace';
import {addRoleList,roleListPreview} from '../role-list';
import {attachIdeaSpellingContext} from '../spelling';
import {refreshFloatingMenus} from '../menus';
import {claimContextMenu} from '../context-menu';

/** One handler follows the existing idea editor between BOTH list hosts. */
export function initializeIdeaContext(editor:Editor,ideas:Ideas){
  const view=ideas.view,root=view.dom.closest('.ideas')!;
  const status=document.createElement('div');status.className='idea-context-status';status.setAttribute('role','status');root.prepend(status);
  let menu:HTMLElement|undefined,menuDoc:unknown,menuOwner:string|undefined;
  const close=()=>{menu?.remove();menu=undefined;};
  function say(text:string){status.replaceChildren(document.createTextNode(text));status.role='alert';setTimeout(()=>status.replaceChildren(),7000);}
  const button=(label:string,action:()=>void,enabled=true)=>{const b=document.createElement('button');b.type='button';b.role='menuitem';b.textContent=label;b.disabled=!enabled;b.onclick=()=>{close();action();};return b;};
  const intact=(owner:string|undefined,doc:unknown)=>owner===activeEntry()?.id&&doc===view.state.doc&&ideas.enabled();
  function syncSelection(){
    const selection=view.dom.ownerDocument.getSelection();
    if(!selection?.anchorNode||!selection.focusNode||!view.dom.contains(selection.anchorNode)||!view.dom.contains(selection.focusNode))return;
    try{const next=TextSelection.create(view.state.doc,view.posAtDOM(selection.anchorNode,selection.anchorOffset),view.posAtDOM(selection.focusNode,selection.focusOffset));if(!next.eq(view.state.selection))view.dispatch(view.state.tr.setSelection(next));}catch{/* A detached browser selection has no current editor target. */}
  }
  function plainFallback(text:string,cut:boolean){
    const dialog=document.createElement('dialog');dialog.className='clipboard-dialog';
    const label=document.createElement('p');label.textContent=cut?'Zwischenablage gesperrt. Es wurde nichts ausgeschnitten. Zum Ausschneiden im Ideenpool Strg+X verwenden.':'Text markieren und mit Strg+C kopieren.';
    const field=document.createElement('textarea');field.value=text;field.rows=8;
    const done=document.createElement('button');done.textContent='Schließen';done.onclick=()=>dialog.close();dialog.append(label,field,done);dialog.onclose=()=>dialog.remove();document.body.append(dialog);presentDialog(dialog, {title:dialog.getAttribute("aria-label") ?? dialog.querySelector("h2")?.textContent ?? "Text kopieren"});field.select();
  }
  async function copy(cut:boolean){
    const owner=activeEntry()?.id,doc=view.state.doc,selection=view.state.selection;
    if(selection.empty)return;
    // Prime the existing native whole-entry/cut serializer, including its IDs,
    // copy intent and unknown metadata. Do not invent a second clipboard format.
    const event=new ClipboardEvent(cut?'cut':'copy');
    view.someProp('handleDOMEvents',handlers=>{handlers[cut?'cut':'copy']?.(view,event);return false;});
    const payload=view.serializeForClipboard(selection.content());
    try{
      if(navigator.clipboard.write&&window.ClipboardItem)await navigator.clipboard.write([new ClipboardItem({'text/plain':new Blob([payload.text],{type:'text/plain'}),'text/html':new Blob([payload.dom.innerHTML],{type:'text/html'})})]);
      else if(cut)throw Error('Strukturierte Zwischenablage nicht verfügbar.');
      else await navigator.clipboard.writeText(payload.text);
      if(cut&&intact(owner,doc)&&view.state.selection.eq(selection))view.dispatch(closeHistory(view.state.tr).deleteSelection().setMeta('uiEvent','cut'));
      if(owner===activeEntry()?.id)view.focus();
    }catch{if(intact(owner,doc))plainFallback(payload.text,cut);}
  }
  async function paste(){
    const owner=activeEntry()?.id,doc=view.state.doc,selection=view.state.selection;
    try{
      let html='',text='';
      if(navigator.clipboard.read){for(const item of await navigator.clipboard.read()){if(item.types.includes('text/html'))html=await(await item.getType('text/html')).text();if(item.types.includes('text/plain'))text=await(await item.getType('text/plain')).text();}}
      else text=await navigator.clipboard.readText();
      if(!intact(owner,doc)||!view.state.selection.eq(selection))return;
      view.focus();if(html)view.pasteHTML(html);else view.pasteText(text);
    }catch{
      if(!intact(owner,doc))return;
      const dialog=document.createElement('dialog');dialog.className='clipboard-dialog';dialog.setAttribute('aria-label','In Ideenpool einfügen');
      const field=document.createElement('textarea');field.setAttribute('aria-label','Text für den Ideenpool');field.rows=8;
      const insert=document.createElement('button');insert.textContent='Einfügen';insert.onclick=()=>{if(intact(owner,doc)&&view.state.selection.eq(selection)){view.focus();view.pasteText(field.value);}dialog.close();};
      const cancel=document.createElement('button');cancel.textContent='Abbrechen';cancel.onclick=()=>dialog.close();dialog.append(field,insert,cancel);dialog.onclose=()=>dialog.remove();document.body.append(dialog);presentDialog(dialog, {title:dialog.getAttribute("aria-label") ?? dialog.querySelector("h2")?.textContent ?? "Text kopieren"});field.focus();
    }
  }
  function show(event:MouseEvent,atCursor=false){
    close();if(!ideas.enabled())return;
    syncSelection();
    const hit=atCursor?{pos:view.state.selection.head}:view.posAtCoords({left:event.clientX,top:event.clientY});if(!hit)return;
    event.preventDefault();event.stopPropagation();
    const original=view.state.selection,inside=!original.empty&&hit.pos>=original.from&&hit.pos<=original.to;
    let name='';
    if(inside)name=view.state.doc.textBetween(original.from,original.to,'\n','\n');
    else {
      const at=view.state.doc.resolve(hit.pos);
      if(at.depth&&at.parent.type.name==='idea'){
        const text=at.parent.textBetween(0,at.parent.content.size,'','\n');
        for(const m of text.matchAll(/[\p{L}\p{M}][\p{L}\p{M}\p{N}'’\-]*/gu))if(at.parentOffset>=m.index!&&at.parentOffset<=m.index!+m[0].length){
          name=m[0];view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc,at.start()+m.index!,at.start()+m.index!+name.length)));break;
        }
      }
      if(!name)view.dispatch(view.state.tr.setSelection(TextSelection.near(view.state.doc.resolve(hit.pos))));
    }
    name=/[\r\n]/.test(name)?'':name.trim().replace(/[\t ]+/g,' ').normalize('NFC');
    if(name.length>200)name='';
    const owner=activeEntry()?.id,doc=view.state.doc,ideaId=ideas.currentId();menuDoc=doc;menuOwner=owner;
    menu=document.createElement('div');menu.className='context-menu floating-menu';menu.role='menu';menu.setAttribute('aria-label','Ideenpool-Aktionen');
    claimContextMenu(menu);
    const selection=!view.state.selection.empty;
    menu.append(button('Ausschneiden',()=>void copy(true),selection),button('Kopieren',()=>void copy(false),selection),button('Einfügen',()=>void paste()),
      button('Alles auswählen',()=>{if(intact(owner,doc)){view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc,1,view.state.doc.content.size-1)));view.focus();}}));
    menu.append(document.createElement('hr'));
    menu.append(button('Als Rolle übernehmen',()=>{
      if(!name||!intact(owner,doc))return;
      ideas.flush();const row=roleListPreview(name,editor.state.doc)[0];
      if(!row)return;
      if(row.state==='mehrdeutig'){say(`Mehrere getrennte Rollen passen zu „${name}“. Keine Rolle wurde verändert.`);return;}
      if(row.state==='vorhanden'){say(`Die Rolle „${name}“ ist bereits vorhanden.`);return;}
      const receipt=addRoleList(editor,name);if(!receipt.entries.length){say('Keine neue Rolle erforderlich.');return;}
      // Role creation belongs to script history. With the former receipt row
      // removed, the ordinary global Undo must follow this semantic action.
      ideas.markFocused('script');
    },!!name));
    attachIdeaSpellingContext(menu,hit.pos);
    if(root.getAttribute('data-view')==='side')menu.append(button('Im Skript platzieren …',()=>{if(ideaId&&intact(owner,doc))window.dispatchEvent(new CustomEvent('strom-place-script-note',{detail:{owner,id:ideaId}}));},!!ideaId));
    appendExtensionContext(menu,()=>intact(owner,doc),()=>{const selection=view.state.selection,text=inside?doc.textBetween(original.from,original.to,'\n'):selection.$from.parent.textContent;return {text,title:text.trim().split('\n')[0].slice(0,100)||'Gedanke',source:{kind:'idea',name:'Story Forge · '+(activeEntry()?.name??'Ideenpool'),projectId:owner,ideaId,excerpt:text}};});
    document.body.append(menu);refreshFloatingMenus();menu.style.left=Math.max(8,Math.min(event.clientX,innerWidth-menu.offsetWidth-8))+'px';menu.style.top=Math.max(8,Math.min(event.clientY,innerHeight-menu.offsetHeight-8))+'px';
    menu.addEventListener('keydown',key=>{if(key.key==='Escape'){key.preventDefault();close();view.focus();return;}if(!['ArrowDown','ArrowUp','Home','End'].includes(key.key))return;
      key.preventDefault();const items=[...menu!.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')],at=items.indexOf(document.activeElement as HTMLButtonElement);items[key.key==='Home'?0:key.key==='End'?items.length-1:(at+(key.key==='ArrowUp'?-1:1)+items.length)%items.length]?.focus();});
    menu.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus();
  }
  const contextMenu=(event:MouseEvent)=>show(event);view.dom.addEventListener('contextmenu',contextMenu);
  let grip:{x:number;y:number;id:string;owner:string|undefined}|undefined;
  const gripStart=(event:PointerEvent)=>{const handle=(event.target as Element).closest<HTMLElement>('.idea-handle'),id=handle?.closest<HTMLElement>('.idea')?.dataset.ideaId;if(id)grip={x:event.clientX,y:event.clientY,id,owner:activeEntry()?.id};};
  const gripEnd=(event:PointerEvent)=>{const start=grip;grip=undefined;if(!start||start.owner!==activeEntry()?.id||Math.hypot(event.clientX-start.x,event.clientY-start.y)>6)return;let pos:number|undefined;view.state.doc.forEach((node,at)=>{if(node.attrs.id===start.id)pos=at+1;});if(pos===undefined)return;view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc,pos)));show(new MouseEvent('contextmenu',{clientX:event.clientX,clientY:event.clientY}),true);};
  view.dom.addEventListener('pointerdown',gripStart,true);view.dom.addEventListener('pointerup',gripEnd);
  const keyboard=(event:KeyboardEvent)=>{if(event.key!=='ContextMenu'&&!(event.shiftKey&&event.key==='F10'))return;event.preventDefault();const at=view.coordsAtPos(view.state.selection.head);view.dom.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,clientX:at.left,clientY:at.bottom-1}));};
  view.dom.addEventListener('keydown',keyboard);
  const pointer=(event:PointerEvent)=>{if(menu&&!menu.contains(event.target as Node))close();};document.addEventListener('pointerdown',pointer);
  const unsubscribe=ideas.onChange(()=>{if(menu&&!intact(menuOwner,menuDoc))close();});
  const changed=()=>{close();status.replaceChildren();};window.addEventListener('strom-document-changed',changed);
  editor.on('destroy',()=>{unsubscribe();close();status.remove();view.dom.removeEventListener('pointerdown',gripStart,true);view.dom.removeEventListener('pointerup',gripEnd);view.dom.removeEventListener('contextmenu',contextMenu);view.dom.removeEventListener('keydown',keyboard);document.removeEventListener('pointerdown',pointer);window.removeEventListener('strom-document-changed',changed);});
}
