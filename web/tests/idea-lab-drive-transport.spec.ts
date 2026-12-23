import {test,expect} from '@playwright/test';
import {DriveApi} from '../src/drive-client';
import {packLab,unpackLab,textPayload,type TextRef} from '../src/idea-lab/codec';
import {emptyLab,writeCollection,writeNote,primary,heads,canonical,mergeLabs} from '../src/idea-lab/model';
import {LabDriveServer} from './helpers/lab-drive-server';
const actor='41000000-0000-4000-8000-000000000001',collection='41000000-0000-4000-8000-000000000010',note='41000000-0000-4000-8000-000000000020',scope={root:'root-a',accountId:'account-a'};
function data(){let s=writeCollection(emptyLab(),collection,{title:'Äußere Welt',order:0},actor);return writeNote(s,note,{title:'Frage',text:'Mehr\n\nAbsätze äöü ß',collectionId:collection,order:0},actor);}
async function setup(){Object.defineProperty(navigator,'onLine',{value:true,configurable:true});const server=new LabDriveServer(),api=new DriveApi(()=>'synthetic-lab-token',server.fetch),drive=api.ideaLab(scope.root,scope.accountId),folder=await drive.ensureFolder(await api.generateId());return {server,api,drive,folder};}
async function staged(s:ReturnType<typeof data>,api:DriveApi,device=actor){const refs=new Map<string,TextRef>();const packed=await packLab(s,scope,device,async p=>{const ref={id:await api.generateId(),sha256:p.sha256,bytes:p.bytes};refs.set(p.sha256,ref);return ref;});return {...packed,refs};}
test('actual Drive client creates its folder and commits only fully checked Markdown then index',async()=>{
 const {server,api,drive,folder}=await setup(),p=await staged(data(),api);for(const body of p.texts)await drive.writeText(folder,p.refs.get(body.sha256)!,body);
 const id=await api.generateId(),saved=await drive.writeIndex(folder,id,p.index),read=await drive.readIndexes({folderId:folder,indexId:id});expect(read.indexes).toHaveLength(1);expect(saved.data).toEqual(p.index);
 expect(server.calls.filter(c=>c.method==='POST'&&c.url.includes('/upload/')).map(c=>c.url.includes('ignoreDefaultVisibility=true'))).not.toContain(false);
 expect(await api.revisions()).toEqual([]);expect(server.files.get(folder).name).toBe('Idea Lab');expect(server.files.get(folder).appProperties.ssAccount).toBe(scope.accountId);
});
test('a missing or truncated Markdown file prevents publishing a complete index',async()=>{
 const {server,api,drive,folder}=await setup(),p=await staged(data(),api),id=await api.generateId();
 await expect(drive.writeIndex(folder,id,p.index)).rejects.toThrow('Ressource');expect(server.files.has(id)).toBe(false);
 server.truncateNext=true;const body=p.texts[0];await expect(drive.writeText(folder,p.refs.get(body.sha256)!,body)).rejects.toThrow();
 await expect(drive.writeIndex(folder,id,p.index)).rejects.toThrow();expect(server.files.has(id)).toBe(false);
});
test('lost creation replies reuse durable reserved IDs without duplicate text or index files',async()=>{
 const {server,api,drive,folder}=await setup(),p=await staged(data(),api),body=p.texts[0];server.lostNextReply=true;await drive.writeText(folder,p.refs.get(body.sha256)!,body);
 const id=await api.generateId();server.lostNextReply=true;await drive.writeIndex(folder,id,p.index);const count=server.files.size;
 await drive.writeText(folder,p.refs.get(body.sha256)!,body);await drive.writeIndex(folder,id,p.index);expect(server.files.size).toBe(count);expect((await drive.readIndexes()).indexes).toHaveLength(1);
});
test('v2 If-Match prevents a stale index write from overwriting a concurrent server version',async()=>{
 const {server,api,drive,folder}=await setup(),base=data(),p=await staged(base,api);for(const body of p.texts)await drive.writeText(folder,p.refs.get(body.sha256)!,body);
 const id=await api.generateId(),old=await drive.writeIndex(folder,id,p.index),changed=writeNote(base,note,{...primary(base.notes[note]).value,text:'Neuer Text'},actor,heads(base.notes[note])),next=await staged(changed,api);for(const body of next.texts)await drive.writeText(folder,next.refs.get(body.sha256)!,body);
 server.raceNextPut=true;await expect(drive.writeIndex(folder,id,next.index,old)).rejects.toMatchObject({status:412});
 expect((await drive.readIndexes()).indexes[0].data).toEqual(p.index);const latest=(await drive.readIndexes()).indexes[0];await drive.writeIndex(folder,id,next.index,latest);
 const put=server.calls.find(c=>c.method==='PUT'&&c.url.includes('/upload/drive/v2/'));expect(put?.headers['if-match']).toBe(old.etag);expect((await drive.readIndexes()).indexes[0].data).toEqual(next.index);
});
test('foreign account resources cannot be adopted using a planned or same-name folder',async()=>{
 const {server,api,folder}=await setup(),other=api.ideaLab(scope.root,'account-b');
 await expect(other.folders(folder)).rejects.toThrow('Ressource');const own=await other.ensureFolder(await api.generateId());expect(own).not.toBe(folder);expect(await other.folders()).toEqual([own]);
 expect(server.files.get(folder).appProperties.ssAccount).toBe('account-a');expect(server.files.get(own).appProperties.ssAccount).toBe('account-b');
});
test('a modified or deleted previously referenced text cannot produce a new successful index receipt',async()=>{
 const {server,api,drive,folder}=await setup(),p=await staged(data(),api),body=p.texts[0],ref=p.refs.get(body.sha256)!;await drive.writeText(folder,ref,body);const id=await api.generateId(),saved=await drive.writeIndex(folder,id,p.index);
 const changed={...p.index,deviceId:actor};server.bodies.get(ref.id)![0]^=1;await expect(drive.writeIndex(folder,id,changed,saved)).rejects.toThrow('verändert');expect(canonical((await drive.readIndexes()).indexes[0].data)).toBe(canonical(p.index));
 server.files.delete(ref.id);await expect(drive.writeIndex(folder,id,changed,saved)).rejects.toThrow('Ressource');
 const extra=await textPayload('x','y');expect(extra.bytes).toBeGreaterThan(0);
});
test('parallel folders and device indices are all read without losing a concurrent text branch',async()=>{
 const {server,api,drive,folder}=await setup(),parallel='parallel-folder';server.files.set(parallel,{...structuredClone(server.files.get(folder)),id:parallel});
 const base=data(),b='41000000-0000-4000-8000-000000000002',left=writeNote(base,note,{...primary(base.notes[note]).value,text:'Gerät A'},actor,heads(base.notes[note])),right=writeNote(base,note,{...primary(base.notes[note]).value,text:'Gerät B'},b,heads(base.notes[note]));
 for(const [state,device,parent]of [[left,actor,folder],[right,b,parallel]] as const){const p=await staged(state,api,device);for(const body of p.texts)await drive.writeText(parent,p.refs.get(body.sha256)!,body);await drive.writeIndex(parent,await api.generateId(),p.index);}
 const listing=await drive.readIndexes();expect(listing.folders.sort()).toEqual([folder,parallel].sort());expect(listing.indexes).toHaveLength(2);
 const decoded=await Promise.all(listing.indexes.map(i=>unpackLab(i.data,scope,ref=>drive.readText(ref,listing.folders))));expect(mergeLabs(...decoded).notes[note].values.map(v=>v.value.text).sort()).toEqual(['Gerät A','Gerät B']);
});
test('future resource metadata blocks synchronization instead of creating an empty replacement',async()=>{
 const {server,api,drive,folder}=await setup(),size=server.files.size;server.files.get(folder).appProperties.ssSchema='2';
 await expect(drive.ensureFolder(await api.generateId())).rejects.toThrow('verändert');expect(server.files.size).toBe(size);expect(server.files.get(folder).appProperties.ssSchema).toBe('2');
});
