import type {Editor} from '@tiptap/core';
import type {Ideas} from '../ideas';
import {closeHistory} from '@tiptap/pm/history';
import {TextSelection} from '@tiptap/pm/state';
import {outsidePair} from '../dual-dialogue/view';
import {activeEntry} from '../workspace';
import {newId,normalize} from '../model';
import {uppercaseName} from '../name-case';
import {modal,button,el} from '../dialog';
import {currentNotes,NotesStep,noteBoundary,rawNotes} from './positions';

/** Explicit copy into the script. Only placement status shares this history;
 * ideas, their plans and consultation receipts stay in the independent editor. */
export function adoptNote(editor:Editor,ideas:Ideas,id:string,kind:3|5|6|7){
  ideas.flush();
  const owner=activeEntry(),source=ideas.entries().find(e=>e.id===id);
  const position=currentNotes(editor.state.doc)?.items.find(n=>n.ideaId===id)?.position;
  if(!owner||!source||position==null||!editor.isEditable)return;
  const valid=()=>activeEntry()===owner&&editor.isEditable&&ideas.entries().some(e=>e.id===id&&e.text===source.text)&&currentNotes(editor.state.doc)?.items.some(n=>n.ideaId===id&&n.position===position);
  function insert(roleId?:string){
    if(!valid())return;
    const roles=editor.state.doc.attrs.native?.project?.roles??{},role=roleId?roles[roleId]:undefined;
    if(kind===3&&!role)return;
    const paragraph=editor.schema.nodes.paragraph;
    const content=source!.text.split('\n').flatMap((text,i)=>[...(i?[editor.schema.nodes.hardBreak.create()]:[]),...(text?[editor.schema.text(text)]:[])]);
    const nodes=[];
    if(role){const name=uppercaseName(role.name);nodes.push(paragraph.create({kind:2,id:newId(),role:roleId,roleKey:normalize(name)},editor.schema.text(name)));}
    nodes.push(paragraph.create({kind,id:newId()},content));
    editor.view.dispatch(closeHistory(editor.state.tr));
    const before=rawNotes(editor.state.doc),store=currentNotes(editor.state.doc)!;
    // Never detach existing directions or dialogue from their original role.
    // A note inside a take is adopted directly before that whole take.
    const {state}=editor;
    let at=outsidePair(state,noteBoundary(state.doc,position!));
    const boundary=state.doc.resolve(at);
    if([3,4].includes(boundary.nodeAfter?.attrs.kind)){
      let start=at, previous=boundary.nodeBefore;
      while(previous && [3,4].includes(previous.attrs.kind)){
        start-=previous.nodeSize;
        previous=state.doc.resolve(start).nodeBefore;
      }
      if(previous?.attrs.kind===2)at=start-previous.nodeSize;
    }
    const tr=state.tr.insert(at,nodes);
    const next={...store,items:store.items.map(n=>({...n,...(n.position===null?{}:{position:n.ideaId===id?at:noteBoundary(tr.doc,tr.mapping.map(n.position,1))}),...(n.ideaId===id?{done:true}:{})}))};
    tr.step(new NotesStep(before,next));tr.setSelection(TextSelection.near(tr.doc.resolve(at+1)));
    editor.view.dispatch(tr);editor.view.dispatch(closeHistory(editor.state.tr));ideas.markFocused('script');
  }
  if(kind!==3){insert();return;}
  const d=modal('Dialog übernehmen');el('p',d,'Welche vorhandene Rolle spricht diesen Text?');
  const label=el('label',d,'Sprechende Rolle '),select=el('select',label);select.setAttribute('aria-label','Sprechende Rolle');select.add(new Option('Bitte Rolle wählen',''));
  for(const [roleId,role] of Object.entries(editor.state.doc.attrs.native?.project?.roles??{}) as [string,{name:string}][])select.add(new Option(uppercaseName(role.name),roleId));
  const accept=button(d,'Als Dialog übernehmen',()=>{if(select.value&&valid()){insert(select.value);d.close();}});accept.disabled=true;
  select.onchange=()=>accept.disabled=!select.value||!valid();
  button(d,'Abbrechen',()=>d.close());
  const changed=()=>{if(activeEntry()!==owner)d.close();};window.addEventListener('strom-document-changed',changed);d.addEventListener('close',()=>window.removeEventListener('strom-document-changed',changed));select.focus();
}
