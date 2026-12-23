import type {Ideas} from '../ideas';
import {workspace,activeEntry,activate,addDocument,loadEntry,persistWorkspace,capture} from '../workspace';
import {documentEditOpen} from '../edit-leases';
import type {Note} from './model';
/** Explicit copy through the shared idea editor/history; the source is immutable. */
export async function copyLabNote(ideas:Ideas,note:Note,target:string,check:()=>void){
 check();const prior=activeEntry()?.id;
 const entry=target==='new'?undefined:await loadEntry(target,check);check();
 if(entry&&(entry.closing||documentEditOpen(entry)))throw Error('Das Zielprojekt wird gerade bearbeitet. Bitte dessen Fenster zuerst abschließen.');
 try{
  if(entry)activate(entry.id,false);else addDocument(undefined,note.title||'Idee');
  check();const id=ideas.createIdea(note.title+'\n\n'+note.text);if(!id)throw Error('Der Projektideenpool ist nicht verfügbar.');
  capture();await persistWorkspace(false);return id;
 }finally{if(prior&&workspace.order.includes(prior))activate(prior,false);}
}
