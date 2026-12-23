import {test,expect} from '@playwright/test';
import {emptyLab,writeCollection,writeNote,primary,heads,dotKey,mergeLabs,noteIds,noteDeleted,deleteNote,deleteCollection,restoreCollection,restoreNote,resolveNote,duplicateNote,exportCollection,canonical,validateLab} from '../src/idea-lab/model';
const a='41000000-0000-4000-8000-000000000001',b='41000000-0000-4000-8000-000000000002',c='41000000-0000-4000-8000-000000000003',folder='41000000-0000-4000-8000-000000000010',note='41000000-0000-4000-8000-000000000020';
function fixture(){let d=writeCollection(emptyLab(),folder,{title:'Äußere Welt',order:1024},a);return writeNote(d,note,{title:'Eine Frage',text:'Übermorgen.\n\nZweiter Absatz: äöü ß.',collectionId:folder,order:1024},a);}
function edit(d=fixture(),device=b,text='Eine andere Fassung'){return writeNote(d,note,{...primary(d.notes[note]).value,text},device,heads(d.notes[note]));}
test('concurrent full texts survive in both merge orders and explicit resolution keeps copies',()=>{
 const base=fixture(),left=edit(base,a,'Fassung A\n\nAbsatz'),right=edit(base,b,'Fassung B'),merged=mergeLabs(left,right);
 expect(canonical(merged)).toBe(canonical(mergeLabs(right,left)));expect(merged.notes[note].values.map(v=>v.value.text).sort()).toEqual(['Fassung A\n\nAbsatz','Fassung B']);
 const chosen=dotKey(merged.notes[note].values[0].dot),resolved=resolveNote(merged,note,chosen,c);
 expect(resolved.notes[note].values).toHaveLength(1);expect(primary(resolved.notes[note]).value.alternatives?.map(v=>v.text)).toContain(merged.notes[note].values[1].value.text);
 expect(canonical(mergeLabs(resolved,left,right))).toBe(canonical(resolved));
});
test('merge is associative and idempotent over independent edits, rename and deletion',()=>{
 const base=fixture(),left=edit(base,a,'A'),right=edit(base,b,'B'),third=deleteNote(edit(base,c,'C'),note,c);
 expect(canonical(mergeLabs(mergeLabs(left,right),third))).toBe(canonical(mergeLabs(left,mergeLabs(right,third))));
 const merged=mergeLabs(left,right,third);expect(canonical(mergeLabs(merged,merged))).toBe(canonical(merged));expect(noteDeleted(merged,note)).toBe(true);
 expect(new Set(merged.notes[note].values.map(v=>v.value.text))).toEqual(new Set(['A','B','C']));
});
test('an old offline snapshot never revives a deleted note and concurrent edits remain recoverable',()=>{
 const base=fixture(),deleted=deleteNote(base,note,a),offline=edit(base,b,'Offline geändert'),merged=mergeLabs(deleted,base,offline);
 expect(noteIds(merged)).toEqual([]);expect(noteIds(merged,undefined,true)).toEqual([note]);
 const restored=restoreNote(merged,note,c);expect(noteDeleted(restored,note)).toBe(false);expect(primary(restored.notes[note]).value.alternatives?.some(v=>v.text==='Offline geändert')).toBe(true);
 expect(noteDeleted(mergeLabs(restored,deleted,offline),note)).toBe(false);
});
test('collection delete/restore is grouped and earlier independently deleted notes remain in trash',()=>{
 const second='41000000-0000-4000-8000-000000000021';let base=fixture();base=writeNote(base,second,{...primary(base.notes[note]).value,title:'Früher gelöscht',order:2048},a);base=deleteNote(base,second,a);
 const deleted=deleteCollection(base,folder,a);expect(noteIds(deleted)).toEqual([]);
 const restored=restoreCollection(deleted,folder,b);expect(noteIds(restored)).toEqual([note]);expect(noteDeleted(restored,second)).toBe(true);expect(primary(restored.notes[note]).value.text).toBe(primary(base.notes[note]).value.text);
});
test('an offline new child stays hidden under a deleted parent until its deliberate restoration',()=>{
 const base=fixture(),id='41000000-0000-4000-8000-000000000022';const offline=writeNote(base,id,{title:'Offline neu',text:'Nicht verloren',collectionId:folder,order:2048},b);
 const merged=mergeLabs(deleteCollection(base,folder,a),offline);expect(noteDeleted(merged,id)).toBe(true);
 const restored=restoreCollection(merged,folder,c);expect(noteIds(restored)).toContain(id);expect(primary(restored.notes[id]).value.text).toBe('Nicht verloren');
});
test('a stale editor saves a conflict rather than silently replacing an unseen newer version',()=>{
 const base=fixture(),newer=edit(base,b,'Anderer Tab'),stale=writeNote(newer,note,{...primary(base.notes[note]).value,text:'Mein weitergetippter Text'},a,heads(base.notes[note]));
 expect(stale.notes[note].values.map(v=>v.value.text).sort()).toEqual(['Anderer Tab','Mein weitergetippter Text']);
});
test('duplicate and UTF-8 collection export preserve full paragraphs without modifying originals',()=>{
 const base=fixture(),copy=duplicateNote(base,note,a);expect(copy.id).not.toBe(note);expect(primary(copy.data.notes[copy.id]).value.text).toBe(primary(base.notes[note]).value.text);expect(base.notes[copy.id]).toBeUndefined();
 const md=exportCollection(base,folder,true),txt=exportCollection(base,folder,false);expect(md).toBe('# Äußere Welt\n\n## Eine Frage\n\nÜbermorgen.\n\nZweiter Absatz: äöü ß.\n');expect(txt).toContain('Eine Frage\n\nÜbermorgen.\n\nZweiter Absatz: äöü ß.');
 expect(validateLab(JSON.parse(JSON.stringify(copy.data)))).toEqual(copy.data);
});
test('future formats, duplicate dots and inconsistent identities are rejected without changing the source',()=>{
 const base=fixture(),before=canonical(base);expect(()=>validateLab({...base,version:2})).toThrow('Unbekanntes');
 const bad=structuredClone(base);bad.notes[note].values.push(structuredClone(bad.notes[note].values[0]));expect(()=>validateLab(bad)).toThrow('Ungültiger');
 const conflicting=structuredClone(base);conflicting.notes[note].values[0].value.text='Fremde gleiche Kennung';expect(()=>mergeLabs(base,conflicting)).toThrow('Widersprüchliche');expect(canonical(base)).toBe(before);
 expect(()=>validateLab({...base,futurePolicy:{keep:true}})).toThrow('Ungültiger');
});
test('ordinary conflict resolution cannot bypass an unresolved deletion',()=>{
 const base=fixture(),merged=mergeLabs(deleteNote(base,note,a),edit(base,b,'Offline'));
 const live=merged.notes[note].values.find(v=>!v.value.deleted)!;
 expect(()=>resolveNote(merged,note,dotKey(live.dot),c)).toThrow('ausdrücklich wiederherstellen');
 expect(noteDeleted(merged,note)).toBe(true);
});
test('merge laws hold for varied multi-device editing and restore sequences',()=>{
 for(let seed=0;seed<60;seed++){
   const base=fixture(),branches=[a,b,c].map((device,index)=>{
     let state=base;
     for(let step=0;step<1+(seed+index)%7;step++){
       const action=(seed*7+step*3+index)%4;
       if(action===0)state=deleteNote(state,note,device);
       else if(action===1)state=restoreNote(state,note,device);
       else state=writeNote(state,note,{...primary(state.notes[note]).value,text:`Fassung ${seed}/${index}/${step}\n\näöü`},device,heads(state.notes[note]));
     }
     return state;
   });
   const x=mergeLabs(...branches),y=mergeLabs(branches[2],mergeLabs(branches[1],branches[0]));
   expect(canonical(x)).toBe(canonical(y));expect(canonical(mergeLabs(x,x))).toBe(canonical(x));validateLab(x);
 }
});
