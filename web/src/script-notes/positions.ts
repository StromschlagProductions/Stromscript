import {Extension,type Editor} from '@tiptap/core';
import type {Node as PMNode,Fragment,Schema} from '@tiptap/pm/model';
import {Plugin} from '@tiptap/pm/state';
import {Step,StepMap,StepResult,type Mappable} from '@tiptap/pm/transform';
import {closeHistory} from '@tiptap/pm/history';
import {emptyNotes,knownNotes,validateNotes,type NotesStore} from './data';

export const rawNotes=(doc:PMNode):unknown=>doc.attrs.native?.project?.scriptNotes;
export const currentNotes=(doc:PMNode)=>knownNotes(rawNotes(doc));
const boundaryCache=new WeakMap<Fragment,number[]>();
export function boundaries(doc:PMNode):number[]{
  let list=boundaryCache.get(doc.content);
  if(!list){list=[0];doc.forEach((node,pos)=>list!.push(pos+node.nodeSize));boundaryCache.set(doc.content,list);}
  return list;
}
/** A normal deletion can collapse any number of neighbors. Keep a boundary,
 * including offset zero in an otherwise empty script; ignore deleted flags. */
export function noteBoundary(doc:PMNode,position:number):number {
  // The schema retains one empty editing paragraph after Select All/Delete.
  // Keep the independent notes before that placeholder, not after a phantom line.
  if(doc.childCount===1&&!doc.firstChild!.content.size)return 0;
  const list=boundaries(doc),p=Math.max(0,Math.min(doc.content.size,position));
  let low=0,high=list.length-1;
  while(low<high){const mid=(low+high)>>1;if(list[mid]<p)low=mid+1;else high=mid;}
  if(!low||list[low]===p)return list[low];
  return p-list[low-1]<=list[low]-p?list[low-1]:list[low];
}
function mapped(store:NotesStore,mapping:Pick<Mappable,'map'>,doc?:PMNode):NotesStore {
  let changed=false;
  const items=store.items.map(item=>{
    if(item.position===null)return item;
    const raw=Math.max(0,mapping.map(item.position,1)),position=doc?noteBoundary(doc,raw):raw;
    if(position===item.position)return item;
    changed=true;return {...item,position};
  });
  return changed?{...store,items}:store;
}
const same=(a:unknown,b:unknown)=>a===b||JSON.stringify(a)===JSON.stringify(b);

/** Touch only our project field. Undo never restores an old ideas/roles/advice
 * snapshot. Automatic position steps join their originating text history event. */
export class NotesStep extends Step {
  constructor(readonly before:unknown,readonly after:unknown){super();}
  apply(doc:PMNode){
    const native=doc.attrs.native;if(!native)return StepResult.fail('Kein geöffnetes Skript.');
    const project={...native.project};
    if(this.after===undefined)delete project.scriptNotes;else project.scriptNotes=this.after;
    return StepResult.ok(doc.type.create({...doc.attrs,native:{...native,project}},doc.content,doc.marks));
  }
  invert(){return new NotesStep(this.after,this.before);}
  getMap(){return StepMap.empty;}
  map(mapping:Mappable){const map=(v:unknown)=>{const s=knownNotes(v);return s?mapped(s,mapping):v;};return new NotesStep(map(this.before),map(this.after));}
  toJSON(){return {stepType:'stromscriptScriptNotes',before:this.before,after:this.after};}
  static fromJSON(_schema:Schema,value:any){return new NotesStep(value.before,value.after);}
}
Step.jsonID('stromscriptScriptNotes',NotesStep);

export function notePositionPlugin(){return new Plugin({
    appendTransaction(transactions,old,state){
      // The inverse position step already describes the restored document on
      // text Undo/Redo. Mapping that saved position again would move it twice.
      if(transactions.some(tr=>tr.steps.some(step=>step instanceof NotesStep)))return null;
      const before=rawNotes(old.doc),after=rawNotes(state.doc),store=knownNotes(before);
      let next=before;
      if(store&&old.doc.content!==state.doc.content){
        const mapping={map(position:number,assoc?:number){for(const tr of transactions)position=tr.mapping.map(position,assoc);return position;}};
        next=mapped(store,mapping,state.doc);
      }
      if(next===after||(before!==after&&same(next,after)))return null;
      const tr=state.tr.step(new NotesStep(before,next));
      // Metadata-only stale drafts are corrected without a new history event.
      if(old.doc.content===state.doc.content||transactions.every(t=>t.getMeta('addToHistory')===false))tr.setMeta('addToHistory',false);
      return tr;
    },
  });}
export const scriptNotePositions=Extension.create({
  name:'scriptNotePositions',
  addProseMirrorPlugins(){return [notePositionPlugin()];},
});

export function changeNotes(editor:Editor,change:(store:NotesStore)=>NotesStore):boolean {
  if(!editor.isEditable)return false;
  const raw=rawNotes(editor.state.doc),store=knownNotes(raw);
  if(raw!==undefined&&!store)throw Error('Dieses Skriptnotizformat wird unverändert erhalten und hier nicht bearbeitet.');
  const next=change(store??emptyNotes());validateNotes(next);
  if(same(raw,next))return false;
  editor.view.dispatch(closeHistory(editor.state.tr));
  editor.view.dispatch(editor.state.tr.step(new NotesStep(raw,next)));
  editor.view.dispatch(closeHistory(editor.state.tr));return true;
}
export function placeNote(editor:Editor,ideaId:string,position:number):boolean {
  const at=noteBoundary(editor.state.doc,position);
  return changeNotes(editor,store=>{
    const exists=store.items.some(item=>item.ideaId===ideaId);
    return {...store,visible:true,view:'combined',showDone:true,items:exists?store.items.map(item=>item.ideaId===ideaId?{...item,position:at}:item):[...store.items,{ideaId,position:at}]};
  });
}
export function unplaceNote(editor:Editor,ideaId:string):boolean {
  return changeNotes(editor,store=>({...store,items:store.items.map(item=>item.ideaId===ideaId?{...item,position:null}:item)}));
}
