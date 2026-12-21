/** Private independent document positions. Text exists only in project.ideas. */
export interface NotePosition {
  [field: string]: unknown;
  ideaId: string;
  /** Logical ProseMirror boundary offset, never a paragraph identity. */
  position: number | null;
  done?: boolean;
}
export interface NotesStore {
  [field: string]: unknown;
  format: 'stromscript.script-notes';
  version: 1;
  items: NotePosition[];
  visible?: boolean;
  view?: 'combined'|'script'|'notes';
  showDone?: boolean;
}
const record=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
export function knownNotes(value:unknown):NotesStore|undefined {
  return record(value)&&value.format==='stromscript.script-notes'&&value.version===1&&Array.isArray(value.items)?value as unknown as NotesStore:undefined;
}
export function emptyNotes():NotesStore{return {format:'stromscript.script-notes',version:1,items:[]};}
export function validateNotes(value:unknown):void {
  if(record(value)&&value.format==='stromscript.script-notes'&&value.version===1&&!Array.isArray(value.items))throw Error('Ungültige Skriptnotiz-Positionen.');
  const store=knownNotes(value);
  // Future/foreign values are opaque, preserved and never edited by this version.
  if(!store)return;
  const seen=new Set<string>();
  if(store.items.length>5000||(store.view!==undefined&&!['combined','script','notes'].includes(store.view))||['visible','showDone'].some(k=>store[k]!==undefined&&typeof store[k]!=='boolean')||
    store.items.some(item=>{
      if(!record(item)||typeof item.ideaId!=='string'||!/^([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i.test(item.ideaId)||
        seen.has(item.ideaId)||(!Number.isSafeInteger(item.position)&&item.position!==null)||
        (typeof item.position==='number'&&(item.position<0||item.position>1000000000))||
        (item.done!==undefined&&typeof item.done!=='boolean'))return true;
      seen.add(item.ideaId);return false;
    }))
    throw Error('Ungültige Skriptnotiz-Positionen.');
  if(new TextEncoder().encode(JSON.stringify(store)).byteLength>8000000)throw Error('Die Skriptnotiz-Ablage ist zu groß.');
}
export function shownNotes(store:NotesStore|undefined):NotePosition[]{
  return !store||noteView(store)==='script'?[]:store.items.filter(item=>item.position!==null&&(store.showDone!==false||!item.done));
}

export const noteView=(store:NotesStore|undefined)=>store?.view??(store?.visible===false?'script':'combined');
