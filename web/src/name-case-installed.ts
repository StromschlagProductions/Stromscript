import type {Editor} from '@tiptap/core';
import {closeHistory} from '@tiptap/pm/history';
import {TextSelection} from '@tiptap/pm/state';
import {fromEditor,toEditor,normalize} from './model';
import {uppercaseName,uppercaseNameFields} from './name-case';
import {recordEntry,recordObject,recordSlot} from './provenance';

const key='stromscriptNameCase';
type Receipt={schema:'stromscript/name-case';version:1;state:'complete'};
export const completeNameCase=():Receipt=>({schema:'stromscript/name-case',version:1,state:'complete'});
const valid=(value:unknown):value is Receipt=>recordObject(value)&&value.schema==='stromscript/name-case'&&value.version===1&&value.state==='complete';
export const nameCaseCorrection='stromscript-name-case-correction';

/** Older whole-native history steps predate this independent completion.
 * Restore only our own record after such an Undo; never replay name changes. */
export function retainNameCaseReceipt(before:unknown,after:unknown){
  if(!recordObject(before)||!recordObject(after)||recordEntry(after,key,valid))return;
  const receipt=recordEntry(before,key,valid)?.[1];
  return receipt?{...after,[recordSlot(after,key)]:receipt}:undefined;
}

/** A new explicit B33 correction, independent of historical import receipts.
 * Completion survives Undo. Opening that author's state never re-runs it. */
export function normalizeInstalledNameCase(editor:Editor):boolean {
  const native=editor.state.doc.attrs.native;
  if(!native||recordEntry(native,key,valid))return false;
  const before=fromEditor(editor.getJSON()),after=uppercaseNameFields(before);
  const receipt=completeNameCase();
  const slot=recordSlot(before,key);
  editor.view.dispatch(closeHistory(editor.state.tr));
  editor.view.dispatch(editor.state.tr.setDocAttribute('native',{...before,[slot]:receipt,blocks:[]}).setMeta('addToHistory',false).setMeta(nameCaseCorrection,true));
  if(after===before)return true;
  const changed=new Map(after.blocks.flatMap((block,i)=>block===before.blocks[i]?[]:[[block.id,block] as const]));
  const entries:{pos:number;node:typeof editor.state.doc;block:typeof after.blocks[number]}[]=[];
  editor.state.doc.forEach((node,pos)=>{const block=changed.get(node.attrs.id);if(block)entries.push({pos,node,block});});
  const selection=editor.state.selection,tr=editor.state.tr;
  for(const {pos,node,block}of [...entries].reverse()){
    const replacement=editor.schema.nodeFromJSON(toEditor({...after,blocks:[block]}).content[0]);
    tr.replaceWith(pos+1,pos+node.nodeSize-1,replacement.content);
    if(block.kind===2)tr.setNodeMarkup(pos,undefined,{...node.attrs,roleKey:normalize(replacement.textContent)});
  }
  tr.setDocAttribute('native',{...after,[slot]:receipt,blocks:[]}).setMeta(nameCaseCorrection,true);
  if(selection instanceof TextSelection){
    const position=(old:number)=>{
      const entry=entries.find(e=>old>=e.pos+1&&old<=e.pos+e.node.nodeSize-1);
      return entry?tr.mapping.map(entry.pos+1,-1)+uppercaseName(entry.node.textBetween(0,old-entry.pos-1,'\u2028','\u2028')).length:tr.mapping.map(old);
    };
    tr.setSelection(TextSelection.create(tr.doc,position(selection.anchor),position(selection.head)));
  }
  editor.view.dispatch(tr);
  editor.view.dispatch(closeHistory(editor.state.tr));
  return true;
}
