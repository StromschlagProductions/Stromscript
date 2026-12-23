import {test,expect} from '@playwright/test';
import {emptyLab,writeCollection,writeNote,deleteNote,mergeLabs,primary,heads,resolveNote,dotKey,canonical} from '../src/idea-lab/model';
import {packLab,unpackLab,indexReferences,textPayload,checksum} from '../src/idea-lab/codec';
const a='41000000-0000-4000-8000-000000000001',b='41000000-0000-4000-8000-000000000002',folder='41000000-0000-4000-8000-000000000010',id='41000000-0000-4000-8000-000000000020',scope={accountId:'account-a',root:'root-a'};
function data(){let s=writeCollection(emptyLab(),folder,{title:'Äußere Welt',order:0},a);return writeNote(s,id,{title:'Frage 🕯',text:'Übermorgen.\n\nAbsatz zwei: äöü ß.\n# Reiner Text',collectionId:folder,order:0},a);}
async function packed(s=data()){
 const files=new Map<string,Uint8Array>();let n=0;
 const value=await packLab(s,scope,a,async payload=>{const key='text-'+(++n);files.set(key,new TextEncoder().encode(payload.body));return {id:key,sha256:payload.sha256,bytes:payload.bytes};});return {...value,files};
}
test('index holds references and UTF-8 Markdown roundtrips complete text and paragraphs',async()=>{
 const original=data(),p=await packed(original);expect(typeof p.index.data.notes[id].values[0].value.text).toBe('object');
 expect(new TextDecoder().decode([...p.files.values()][0])).toBe('# Frage 🕯\n\nÜbermorgen.\n\nAbsatz zwei: äöü ß.\n# Reiner Text');
 expect(await unpackLab(JSON.parse(JSON.stringify(p.index)),scope,async ref=>p.files.get(ref.id)!)).toEqual(original);
});
test('trash and all resolved conflict alternatives retain their own full Markdown texts',async()=>{
 const base=data(),left=writeNote(base,id,{...primary(base.notes[id]).value,text:'Links\n\nMehr'},a,heads(base.notes[id])),right=writeNote(base,id,{...primary(base.notes[id]).value,text:'Rechts'},b,heads(base.notes[id]));
 const merged=mergeLabs(left,right),resolved=resolveNote(merged,id,dotKey(merged.notes[id].values[0].dot),a),trash=deleteNote(resolved,id,a),p=await packed(trash);
 expect(await unpackLab(p.index,scope,async ref=>p.files.get(ref.id)!)).toEqual(trash);expect(p.texts.some(t=>t.body.endsWith('Rechts'))).toBe(true);
});
test('missing, short or changed text never produces a decoded complete state',async()=>{
 const p=await packed();await expect(unpackLab(p.index,scope,async()=>{throw Error('Missing file');})).rejects.toThrow('Missing file');
 await expect(unpackLab(p.index,scope,async()=>new Uint8Array([1,2]))).rejects.toThrow('vollständig');
 const changed=new Uint8Array([...p.files.values()][0]);changed[changed.length-1]^=1;await expect(unpackLab(p.index,scope,async()=>changed)).rejects.toThrow('unverändert');
});
test('another account/root or future index is rejected before any text download',async()=>{
 const p=await packed(),before=canonical(p.index);let downloads=0;const load=async()=>{downloads++;return new Uint8Array();};
 await expect(unpackLab(p.index,{...scope,accountId:'other'},load)).rejects.toThrow('anderen Konto');await expect(unpackLab({...p.index,version:2},scope,load)).rejects.toThrow('Unbekannte');expect(downloads).toBe(0);expect(canonical(p.index)).toBe(before);
});
test('matching checksums cannot disguise invalid UTF-8 or metadata-title mismatches',async()=>{
 const p=await packed(),ref=p.index.data.notes[id].values[0].value.text,bad=new Uint8Array([0xff,0xff]);ref.bytes=bad.length;ref.sha256=await checksum(bad);
 await expect(unpackLab(p.index,scope,async()=>bad)).rejects.toThrow('UTF-8');
 const q=await packed();q.index.data.notes[id].values[0].value.title='Anderer Titel';await expect(unpackLab(q.index,scope,async r=>q.files.get(r.id)!)).rejects.toThrow('Titel und Markdown');
});
test('a reused file ID with two different content receipts is refused',async()=>{
 const p=await packed(),copy=structuredClone(p.index.data.notes[id].values[0]);copy.dot={device:b,counter:1};copy.value.text={...copy.value.text,sha256:'f'.repeat(64)};p.index.data.notes[id].values.push(copy);
 expect(()=>indexReferences(p.index)).toThrow('Widersprüchliche');
 const payload=await textPayload('Titel','Mehr\n\nText');expect(payload.bytes).toBe(new TextEncoder().encode(payload.body).length);
 await expect(textPayload('Titel','Nicht still ersetzen: \ud800')).rejects.toThrow('ungültige Unicode');
});
