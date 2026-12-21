import {test,expect} from '@playwright/test';
import {Schema} from '@tiptap/pm/model';
import {EditorState} from '@tiptap/pm/state';
import {history,undo,redo,closeHistory} from '@tiptap/pm/history';
import {NotesStep,notePositionPlugin,currentNotes,noteBoundary} from '../src/script-notes/positions';
import {validateNotes,knownNotes} from '../src/script-notes/data';
import {validate,toEditor,fromEditor} from '../src/model';
const id=(n:number)=>`03300000-0000-4000-8000-${String(n).padStart(12,'0')}`;
const schema=new Schema({nodes:{doc:{content:'paragraph+',attrs:{native:{default:null}}},paragraph:{content:'text*',group:'block'},text:{group:'inline'}}});
function fixture(){
 const paragraphs=['Vorher.','Danach.','Dritter Absatz.'].map(text=>schema.nodes.paragraph.create(null,schema.text(text)));
 const at=paragraphs[0].nodeSize;
 const store={format:'stromscript.script-notes',version:1,items:[{ideaId:id(1),position:at,futureItem:{keep:17}}],futureStore:{keep:'JA'}};
 const doc=schema.nodes.doc.create({native:{format:'stromscript',version:2,blocks:[],project:{ideas:[{id:id(1),text:'DIESE IDEE BLEIBT.'}],scriptNotes:store,ideaConsultation:{future:'ERHALTEN'}}}},paragraphs);
 let state=EditorState.create({schema,doc,plugins:[history(),notePositionPlugin()]});
 return {at,get state(){return state;},apply(tr:typeof state.tr){state=state.applyTransaction(tr).state;},undo(){return undo(state,tr=>{state=state.applyTransaction(tr).state;});},redo(){return redo(state,tr=>{state=state.applyTransaction(tr).state;});}};
}
test('independent note survives deleting predecessor, successor, both and all remaining text',()=>{
 for(const action of ['before','after','both','all']){
  const f=fixture(),size=f.state.doc.child(1).nodeSize;
  f.apply(action==='before'?f.state.tr.delete(0,f.at):action==='after'?f.state.tr.delete(f.at,f.at+size):action==='both'?f.state.tr.delete(0,f.at+size):f.state.tr.delete(0,f.state.doc.content.size));
  const note=currentNotes(f.state.doc)!.items[0];expect(note.ideaId).toBe(id(1));expect(note.position).not.toBeNull();
  expect(f.state.doc.attrs.native.project.ideas[0].text).toBe('DIESE IDEE BLEIBT.');
  expect(note.position).toBe(action==='after'?f.at:0);
  if(action==='all')expect(f.state.doc.textContent).toBe('');
 }
});
test('text deletion and insertion Undo/Redo restore exact independent positions and note metadata',()=>{
 const f=fixture(),original=f.state.doc.toJSON();
 f.apply(f.state.tr.delete(0,f.at));expect(currentNotes(f.state.doc)!.items[0].position).toBe(0);
 expect(f.undo()).toBe(true);expect(f.state.doc.toJSON()).toEqual(original);
 expect(f.redo()).toBe(true);expect(currentNotes(f.state.doc)!.items[0].position).toBe(0);
 expect(f.undo()).toBe(true);f.apply(closeHistory(f.state.tr));f.apply(f.state.tr.insertText('DAZU ',1));
 expect(currentNotes(f.state.doc)!.items[0].position).toBe(f.at+5);
 expect(f.undo()).toBe(true);expect(f.state.doc.toJSON()).toEqual(original);
 expect(f.redo()).toBe(true);expect(currentNotes(f.state.doc)!.items[0].position).toBe(f.at+5);
});
test('placement history changes only note positions, preserving later ideas/advice and role metadata',()=>{
 const f=fixture(),before=currentNotes(f.state.doc)!;
 f.apply(f.state.tr.step(new NotesStep(before,{...before,items:before.items.map(n=>({...n,position:0}))})));
 const native=f.state.doc.attrs.native,project={...native.project,ideas:[{id:id(1),text:'NEUER AUTORENTEXT'}],roles:{[id(8)]:{name:'Mara',future:true}}};
 f.apply(f.state.tr.setDocAttribute('native',{...native,project}).setMeta('addToHistory',false));
 expect(f.undo()).toBe(true);expect(currentNotes(f.state.doc)!.items[0].position).toBe(f.at);
 expect(f.state.doc.attrs.native.project.ideas[0].text).toBe('NEUER AUTORENTEXT');expect(f.state.doc.attrs.native.project.roles).toEqual(project.roles);
});
test('stale generic project draft cannot discard placement or its unknown fields',()=>{
 const f=fixture(),native=f.state.doc.attrs.native,{scriptNotes,...project}=native.project;
 f.apply(f.state.tr.setDocAttribute('native',{...native,project}).setMeta('addToHistory',false));
 expect(currentNotes(f.state.doc)).toEqual(scriptNotes);
});
test('native old/new files and unknown note fields round trip without adding note text to script blocks',()=>{
 const native:any={format:'stromscript',version:2,blocks:[{id:id(2),kind:3,runs:[['NUR SKRIPTTEXT',false,false]]}],futureRoot:7,project:{ideas:[{id:id(1),text:'PRIVATE NOTIZ'}],scriptNotes:{format:'stromscript.script-notes',version:1,visible:false,showDone:false,items:[{ideaId:id(1),position:0,done:true,futureItem:6}],futureStore:5}}};
 expect(fromEditor(toEditor(validate(native)))).toEqual(native);
 const old=structuredClone(native);delete old.project.scriptNotes;expect(fromEditor(toEditor(validate(old)))).toEqual(old);
 const future=structuredClone(native);future.project.scriptNotes={format:'stromscript.script-notes',version:87,opaque:{future:true}};
 expect(fromEditor(toEditor(validate(future)))).toEqual(future);expect(knownNotes(future.project.scriptNotes)).toBeUndefined();
});
test('corrupt known positions and duplicates reject atomically; logical boundary never uses a paragraph ID',()=>{
 const f=fixture(),s=currentNotes(f.state.doc)!;
 for(const bad of [{...s,items:null},{...s,items:[s.items[0],s.items[0]]},{...s,items:[{...s.items[0],position:-1}]},{...s,items:[{...s.items[0],position:1.5}]},{...s,visible:'yes'}])expect(()=>validateNotes(bad)).toThrow();
 expect(noteBoundary(f.state.doc,1)).toBe(0);expect(noteBoundary(f.state.doc,f.at)).toBe(f.at);
});
