import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mkdtemp,readFile,writeFile,rm,unlink,mkdir,readdir} from 'node:fs/promises';
import os from 'node:os';import path from 'node:path';
import {createState,validateState,addAlternative,switchAlternative,renameAlternative,deleteAlternative,updateDocument,setDisabled,productionProjection,
  AnnotationBook,createAnchor,resolveAnchor,ObjectStore,storeState,readState,RevisionProject,compareStates,planRestore,applyRestorePlan,fingerprint,canonical,textOf,mapPdfAnnotationRecords} from '../index.js';
import {saveDirectory,loadDirectory,saveBundle,loadBundle} from '../node-storage.js';
const fixture=()=>JSON.parse(readFileSync(new URL('../fixtures/synthetic.json',import.meta.url)));
const stamp='2026-01-01T10:00:00.000Z',later='2026-01-02T10:00:00.000Z';
const block=(state,key)=>state.document.blocks.find(b=>b.id===key);
const change=(state,key,text)=>{const copy=structuredClone(state);block(copy,key).runs=[[text,false,false]];return copy;};
const select=(type,...ids)=>({type,ids});
const alt=()=>addAlternative(fixture(),'take-ada',{id:'short',label:'Kurze Fassung',blocks:[{id:'alt-short',kind:3,runs:[['Hast du das gehört?',true,false]]}]});

test('current v2 metadata, styles, layout, cover and unknown fields survive snapshot roundtrip',async()=>{
 const state=fixture();state.document.sourceImport={xml:'<synthetic>'+('x'.repeat(5000))+'</synthetic>'};state.document.project.people={privateSynthetic:{note:'not published by projection APIs'}};
 const store=new ObjectStore(),root=await storeState(store,state);assert.deepEqual(readState(store,root),state);
 assert.equal(store.stats().types.value,1);
});
test('immutable snapshots, independent working copies, named branches and historical baselines',async()=>{
 const p=new RevisionProject(fixture());await p.captureVersion({id:'first',label:'Ursprungsfassung',createdAt:stamp});
 const changed=change(p.getWorkingState(),'ada-dialogue','Hast du das gehört?');p.setWorkingState(changed);
 await p.captureVersion({id:'second',label:'Überarbeitung I',createdAt:later,parentId:'first'});
 assert.notEqual(textOf(block(p.getVersion('first'),'ada-dialogue')),textOf(block(p.getVersion('second'),'ada-dialogue')));
 const historical=p.getVersion('first');block(historical,'ada-dialogue').runs[0][0]='mutated caller';
 assert.notEqual(textOf(block(p.getVersion('first'),'ada-dialogue')),'mutated caller');
 p.startWorkingFrom('first');assert.deepEqual(p.getWorkingState(),fixture());assert.equal(p.listVersions().length,2);
 await assert.rejects(()=>p.captureVersion({id:'first',label:'overwrite'}));
});
test('deduplication reuses unchanged paragraphs and large graphics across versions',async()=>{
 const state=fixture();state.document.project.cover.items.push({id:'image',type:'image',src:'data:image/png;base64,'+'A'.repeat(40000)});
 const p=new RevisionProject(state);await p.captureVersion({id:'one',label:'A',createdAt:stamp});const before=p.storageStats();
 p.setWorkingState(change(state,'ada-dialogue','Andere Worte.'));await p.captureVersion({id:'two',label:'B',createdAt:later});
 const after=p.storageStats();assert.equal(after.types.value,before.types.value);assert.equal(after.types.piece,before.types.piece+1);assert.equal(after.types.snapshot,before.types.snapshot+1);
});
test('JSON archives verify payload hashes, preserve history and reject missing objects',async()=>{
 const p=new RevisionProject(fixture());await p.captureVersion({id:'v1',label:'A',createdAt:stamp});const archive=await p.exportArchive();
 const restored=await RevisionProject.fromArchive(JSON.parse(JSON.stringify(archive)));assert.deepEqual(restored.getVersion('v1'),fixture());
 const bad=structuredClone(archive);bad.objects[0].payload=bad.objects[0].payload.replace('false','true');await assert.rejects(()=>RevisionProject.fromArchive(bad));
 const missing=structuredClone(archive);missing.objects=missing.objects.filter(o=>o.id!==missing.catalog.versions[0].root);await assert.rejects(()=>RevisionProject.fromArchive(missing));
});
test('malformed catalogs, duplicate IDs, unknown schemas, cycles and invalid JSON are rejected',async()=>{
 const state=fixture();state.document.blocks.push(structuredClone(state.document.blocks[0]));assert.throws(()=>validateState(state));
 const p=new RevisionProject(fixture());await p.captureVersion({id:'one',label:'A',createdAt:stamp});const a=await p.exportArchive();
 for(const edit of [v=>v.catalog.schemaVersion=2,v=>v.catalog.versions.push(v.catalog.versions[0]),v=>v.catalog.versions[0].parentId='one']) {
  const bad=structuredClone(a);edit(bad);bad.head=await fingerprint(bad.catalog);await assert.rejects(()=>RevisionProject.fromArchive(bad));
 }
 const cyc={};cyc.self=cyc;assert.throws(()=>canonical(cyc));assert.throws(()=>canonical({invalid:undefined}));assert.throws(()=>canonical({bad:NaN}));
});
test('content resource placeholders cannot overwrite non-placeholder or prototype fields',async()=>{
 const store=new ObjectStore();const piece=await store.put('piece',{value:{safe:1},refs:[{path:['safe'],id:await store.put('value','resource')}]});
 const state=fixture();const root=await storeState(store,state),manifest=store.get(root,'snapshot');manifest.documentMeta=piece;
 const tampered=await store.put('snapshot',manifest);assert.throws(()=>readState(store,tampered));
});
test('scene reorder is semantic movement, not deletion/addition; take counts remain stable',()=>{
 const before=fixture(),after=fixture();after.document.blocks=[...after.document.blocks.slice(8),...after.document.blocks.slice(0,8)];
 const result=compareStates(before,after);assert.equal(result.scenes.added.length,0);assert.equal(result.scenes.removed.length,0);assert.equal(result.scenes.moved.length,1);
 assert.equal(result.takes.moved.length,0);assert.equal(result.blocks.added.length,0);assert.equal(result.blocks.removed.length,0);assert.equal(result.statistics.delta.takes,0);
});
test('diff distinguishes title/dialogue/direction/media/role/style/cover/layout changes',()=>{
 const before=fixture(),after=fixture();block(after,'scene-forest').runs[0][0]='ANDERER WALD';block(after,'ada-dialogue').runs[1][1]=false;
 for(const key of ['ada-direction','forest-atmo','forest-sfx','cellar-music','cellar-direction'])block(after,key).runs[0][0]+=' Neu.';
 block(after,'take-ben').role='role-ada';after.document.project.roles['role-ada'].name='Adele';after.layoutProfile.left=30;
 after.document.project.cover.items[0].text='NEUER TITEL';
 const result=compareStates(before,after);
 assert.equal(result.blocks.changed.find(c=>c.id==='ada-dialogue').formatChanged,true);assert.equal(result.blocks.changed.find(c=>c.id==='ada-dialogue').textChanged,false);
 assert.ok(result.blocks.changed.some(c=>c.semantic==='sfx'));assert.ok(result.blocks.changed.some(c=>c.roleChanged));
 assert.equal(result.coverChanged,true);assert.equal(result.layoutChanged,true);assert.ok(result.roles.changed.includes('role-ada'));
});
test('style-equivalent run segmentation is not reported as a formatting change',()=>{
 const before=fixture(),after=fixture();block(after,'ben-dialogue').runs=[['Ich ',false,false],['habe dich gehört.',false,false,false]];
 assert.equal(compareStates(before,after).blocks.changed.some(c=>c.id==='ben-dialogue'),false);
});
test('new/removed scenes and takes, moving a take between scenes, and statistics are explicit',()=>{
 const before=fixture(),after=fixture();const moved=after.document.blocks.splice(6,2);after.document.blocks.push(...moved);
 const result=compareStates(before,after);assert.ok(result.takes.moved.some(t=>t.id==='take-ben'&&t.toSceneId==='scene-cellar'));
 after.document.blocks.splice(6);assert.ok(compareStates(before,after).scenes.removed.some(s=>s.id==='scene-cellar'));
});
test('alternatives add/rename/switch/delete retain take identity and typed formatted bodies',()=>{
 const original=fixture(),a=alt();assert.deepEqual(a.document,original.document);
 const renamed=renameAlternative(a,'take-ada','short','B'),switched=switchAlternative(renamed,'take-ada','short');
 assert.equal(block(switched,'take-ada').role,'role-ada');assert.equal(block(switched,'alt-short').runs[0][1],true);assert.equal(block(switched,'ada-dialogue'),undefined);
 assert.equal(productionProjection(switched).statistics.takes,3);assert.equal(switched.alternatives[0].activeId,'short');
 assert.throws(()=>deleteAlternative(switched,'take-ada','short'));
 const back=switchAlternative(switched,'take-ada','original');assert.deepEqual(back.document,original.document);
 assert.equal(deleteAlternative(back,'take-ada','short').alternatives[0].variants.length,1);
});
test('active variant edits update its body; invalid/colliding alternatives are rejected',()=>{
 const a=alt(),doc=structuredClone(a.document);block({document:doc},'ada-dialogue').runs[0][0]='Neu ';
 const edited=updateDocument(a,doc);assert.equal(edited.alternatives[0].variants[0].blocks.find(b=>b.id==='ada-dialogue').runs[0][0],'Neu ');
 assert.throws(()=>addAlternative(a,'take-ada',{id:'bad',label:'bad',blocks:[structuredClone(block(a,'ben-dialogue'))]}));
});
test('deactivation excludes scenes/takes and implicit children without deleting source content',()=>{
 const source=fixture(),disabled=setDisabled(source,select('takes','take-ada'));const result=productionProjection(disabled);
 assert.equal(result.statistics.takes,2);assert.ok(!result.document.blocks.some(b=>b.id==='forest-sfx'));assert.equal(disabled.document.blocks.length,source.document.blocks.length);
 assert.deepEqual(setDisabled(disabled,select('takes','take-ada'),false).document,source.document);
 const heading=setDisabled(source,select('blocks','scene-forest'));assert.equal(productionProjection(heading).statistics.scenes,1);assert.ok(productionProjection(heading).impliedExcludedIds.includes('ada-dialogue'));
});
test('single dialogue/role deactivation, empty projection and variant deactivation roundtrip',()=>{
 const source=fixture();assert.equal(productionProjection(setDisabled(source,select('blocks','ada-dialogue'))).statistics.takes,3);
 assert.equal(productionProjection(setDisabled(source,select('blocks','take-ada'))).statistics.takes,2);
 const all=setDisabled(source,select('blocks',...source.document.blocks.map(b=>b.id)));assert.equal(productionProjection(all).empty,true);assert.equal(productionProjection(all).statistics.words,0);
 const a=setDisabled(alt(),select('blocks','ada-dialogue'));const b=switchAlternative(a,'take-ada','short'),back=switchAlternative(b,'take-ada','original');assert.ok(back.disabledBlockIds.includes('ada-dialogue'));
});
test('restore dialogue and direction is planned, atomic and preserves source/target identities',async()=>{
 const source=fixture(),target=change(source,'ada-dialogue','Überarbeitet.');const before=JSON.stringify(source);
 const plan=await planRestore(target,source,{selection:select('blocks','ada-dialogue','ada-direction')});
 const restored=await applyRestorePlan(target,plan);assert.deepEqual(block(restored,'ada-dialogue'),block(source,'ada-dialogue'));assert.equal(JSON.stringify(source),before);
 await assert.rejects(()=>applyRestorePlan(change(target,'ben-dialogue','Zwischenzeitlich neu.'),plan));
});
test('restore whole scene includes source order, inserted current content is removed from replacement',async()=>{
 const source=fixture(),target=change(source,'ada-dialogue','Neu.');target.document.blocks.splice(6,0,{id:'new-sfx',kind:6,runs:[['Neu',false,false]]});
 const restored=await applyRestorePlan(target,await planRestore(target,source,{selection:select('scenes','scene-forest')}));
 assert.deepEqual(restored,source);
});
test('copy takes remaps block IDs, imports missing role metadata and keeps historical snapshot unchanged',async()=>{
 const source=alt(),target=fixture();delete target.document.project.roles['role-ada'];let n=0;
 const plan=await planRestore(target,source,{selection:select('takes','take-ada'),mode:'insert',beforeBlockId:'take-ben',idFactory:()=>`copy-${++n}`});
 const result=await applyRestorePlan(target,plan);assert.equal(new Set(result.document.blocks.map(b=>b.id)).size,result.document.blocks.length);
 assert.equal(result.document.project.roles['role-ada'].name,'Ada');assert.ok(plan.summary.importedRoleIds.includes('role-ada'));assert.equal(result.alternatives.length,1);
});
test('multi-take/range restoration, collisions, speaker mismatches and cross-project operations',async()=>{
 const source=fixture(),target=change(source,'ben-dialogue','Neu.');
 const restored=await applyRestorePlan(target,await planRestore(target,source,{selection:select('takes','take-ada','take-ben')}));assert.deepEqual(restored,source);
 const range={type:'range',fromBlockId:'ada-direction',toBlockId:'forest-sfx'};assert.ok((await planRestore(target,source,{selection:range})).summary.sourceBlockIds.includes('forest-sfx'));
 await assert.rejects(()=>planRestore(target,source,{selection:select('takes','take-ada'),mode:'insert',idFactory:()=> 'take-ben'}));
 const other=fixture();other.projectId='different';other.document.documentId='different';await assert.rejects(()=>planRestore(other,source,{selection:select('takes','take-ada')}));
 const speaker=fixture();block(speaker,'take-ada').role='role-ben';await assert.rejects(()=>planRestore(speaker,source,{selection:select('blocks','ada-dialogue')}));
});
test('personal/editorial notes have immutable origins, editable audited status and deletion tombstones',async()=>{
 const anchor=await createAnchor(fixture(),{blockId:'ada-dialogue',from:15,to:26}),book=new AnnotationBook();
 book.add({id:'own',category:'own',text:'Prüfen',sourceVersionId:'first',anchor,createdAt:stamp});
 book.add({id:'editor',category:'editorial',text:'Besser erklären',sourceVersionId:'first',anchor,createdAt:stamp,author:'Synthetisches Lektorat'});
 book.resolve('editor',{modifiedAt:later});assert.equal(book.list({status:'resolved'}).length,1);book.reopen('editor',{modifiedAt:later});book.remove('own',{modifiedAt:later});
 assert.equal(book.list().length,1);assert.equal(book.export().length,2);assert.equal(book.list()[0].sourceVersionId,'first');assert.equal(book.list()[0].history.length,3);
 assert.throws(()=>book.update('editor',{sourceVersionId:'different'}));
});
test('anchor survives scene/take moves and text insertion before marked words',async()=>{
 const state=fixture(),anchor=await createAnchor(state,{blockId:'ada-dialogue',from:15,to:26});
 const moved=fixture();moved.document.blocks=[...moved.document.blocks.slice(8),...moved.document.blocks.slice(0,8)];assert.equal((await resolveAnchor(anchor,moved)).status,'exact');
 const changed=change(state,'ada-dialogue','Zusatz. '+textOf(block(state,'ada-dialogue')));const resolved=await resolveAnchor(anchor,changed);
 assert.equal(resolved.status,'relocated');assert.equal(resolved.from,23);
});
test('edits within selection require review, deletion/orphaning and repeated matches remain explicit',async()=>{
 const state=fixture(),text=textOf(block(state,'ada-dialogue')),anchor=await createAnchor(state,{blockId:'ada-dialogue',from:15,to:26});
 assert.equal((await resolveAnchor(anchor,change(state,'ada-dialogue',text.replace('dunkler Baum','heller Baum')))).status,'changed');
 const deleted=fixture();deleted.document.blocks=deleted.document.blocks.filter(b=>b.id!=='ada-dialogue');assert.equal((await resolveAnchor(anchor,deleted)).status,'orphaned');
 const ambiguous=change(state,'ada-dialogue',text+' '+text);assert.equal((await resolveAnchor(anchor,ambiguous)).status,'ambiguous');
});
test('disabled/inactive notes remain retained and never enter production document',async()=>{
 const a=alt(),anchor=await createAnchor(a,{blockId:'ada-dialogue',from:15,to:26});
 assert.equal((await resolveAnchor(anchor,switchAlternative(a,'take-ada','short'))).status,'inactive-variant');
 assert.equal((await resolveAnchor(anchor,setDisabled(a,select('takes','take-ada')))).visibility,'disabled');
 const state=fixture();state.annotations=[{privateSynthetic:'not a valid note'}];assert.throws(()=>new AnnotationBook(state.annotations));
});
test('late editorial comments refer to read version without mutating that snapshot',async()=>{
 const p=new RevisionProject(fixture());await p.captureVersion({id:'read',label:'Vor dem Lektorat',createdAt:stamp});const root=p.listVersions()[0].root;
 const anchor=await createAnchor(p.getVersion('read'),{blockId:'ada-dialogue',from:15,to:26});
 await p.addReview('read',{id:'review',category:'editorial',text:'Kommentar',anchor,createdAt:later});
 p.setWorkingState(change(p.getWorkingState(),'ada-dialogue','Völlig anders.'));p.updateReview('review',{status:'resolved'},{modifiedAt:later});
 assert.equal(p.listVersions()[0].root,root);assert.equal(p.getVersion('read').annotations.length,0);assert.equal(p.reviewsForVersion('read')[0].status,'resolved');
 const q=await RevisionProject.fromArchive(await p.exportArchive());assert.equal(q.getReviewBook()[0].sourceVersionId,'read');
 const forged={...anchor,from:500,to:511};await assert.rejects(()=>p.addReview('read',{id:'bad',category:'own',text:'bad',anchor:forged,createdAt:later}));
});
test('filesystem persistence is append-only, optimistic, detects corruption and honors writer locks',async()=>{
 const folder=await mkdtemp(path.join(os.tmpdir(),'strom-revisions-'));
 try {
  const p=new RevisionProject(fixture());await p.captureVersion({id:'first',label:'A',createdAt:stamp});const h=await saveDirectory(folder,p);
  const loaded=await loadDirectory(folder);assert.equal(loaded.head,h);assert.deepEqual(loaded.project.getVersion('first'),fixture());
  await assert.rejects(()=>saveDirectory(folder,p));
  await writeFile(path.join(folder,'writer.lock'),'synthetic-lock');await assert.rejects(()=>saveDirectory(folder,p,{expectedHead:h}));await unlink(path.join(folder,'writer.lock'));
  await assert.rejects(()=>saveDirectory(folder,new RevisionProject(fixture()),{expectedHead:h}));
  p.setWorkingState(change(p.getWorkingState(),'ada-dialogue','Neu'));await p.captureVersion({id:'second',label:'B',createdAt:later});const h2=await saveDirectory(folder,p,{expectedHead:h});assert.notEqual(h,h2);
  await writeFile(path.join(folder,'catalog.json.tmp-orphan'),'unfinished');assert.equal((await loadDirectory(folder)).head,h2);
  const files=(await readdir(path.join(folder,'objects'))).filter(n=>n.endsWith('.json'));await writeFile(path.join(folder,'objects',files[0]),'corrupt');await assert.rejects(()=>loadDirectory(folder));
 } finally {await rm(folder,{recursive:true,force:true});}
});
test('PDF mapping prototype accepts matching highlight text and preserves uncertain sticky notes',async()=>{
 const source=fixture(),text=textOf(block(source,'ada-dialogue'));
 const manifest={schemaVersion:1,projectId:source.projectId,exportId:'export-1',versionId:'read',coordinateSpace:'pdf-user-space-normalized',documentHash:await fingerprint(productionProjection(source).document),
  entries:[{blockId:'ada-dialogue',from:15,to:26,quote:text.slice(15,26),page:1,rect:[10,20,90,30]}]};
 const packet={exportId:'export-1',records:[{externalId:'highlight',type:'highlight',comment:'Anmerkung',selectedText:text.slice(15,26),page:1,rects:[[10,20,90,30]]},
  {externalId:'sticky',type:'text',comment:'Unklarer Bezug',page:1,rects:[[10,20,20,30]]}]};
 const result=await mapPdfAnnotationRecords(packet,manifest,source);assert.equal(result.records[0].status,'mapped');assert.equal(result.records[1].status,'needs-review');
 assert.equal(result.records[0].sourceVersionId,'read');assert.equal(result.records[0].anchor.blockId,'ada-dialogue');
 const changed=change(source,'ada-dialogue','Andere Fassung');await assert.rejects(()=>mapPdfAnnotationRecords(packet,manifest,changed));
 packet.records[0].selectedText='Abweichender Text';assert.equal((await mapPdfAnnotationRecords(packet,manifest,source)).records[0].status,'needs-review');
});

test('captured review status stays immutable while current source-version review continues',async()=>{
 const p=new RevisionProject(fixture());await p.captureVersion({id:'read',label:'Lektorat',createdAt:stamp});
 const anchor=await createAnchor(p.getVersion('read'),{blockId:'ada-dialogue',from:15,to:26});
 await p.addReview('read',{id:'comment',category:'editorial',text:'Offen',anchor,createdAt:stamp});
 await p.captureVersion({id:'next',label:'Überarbeitung',createdAt:later});
 p.updateReview('comment',{status:'resolved',text:'Erledigt'},{modifiedAt:later});
 assert.equal(p.getCapturedReviews('read').length,0);assert.equal(p.getCapturedReviews('next')[0].status,'open');assert.equal(p.reviewsForVersion('read')[0].status,'resolved');
 const reloaded=await RevisionProject.fromArchive(await p.exportArchive());assert.equal(reloaded.getCapturedReviews('next')[0].text,'Offen');
});
test('nonadjacent takes and dialogues restore independently without deleting intervening content',async()=>{
 const source=fixture(),target=change(change(source,'ada-dialogue','A neu'),'cellar-dialogue','B neu');block(target,'ben-dialogue').runs[0][0]='Unbeteiligt neu';
 const restored=await applyRestorePlan(target,await planRestore(target,source,{selection:select('takes','take-ada','take-ada-cellar')}));
 assert.equal(textOf(block(restored,'ben-dialogue')),'Unbeteiligt neu');assert.deepEqual(block(restored,'ada-dialogue'),block(source,'ada-dialogue'));
 const small=await applyRestorePlan(target,await planRestore(target,source,{selection:select('blocks','ada-dialogue','cellar-dialogue')}));
 assert.equal(textOf(block(small,'ben-dialogue')),'Unbeteiligt neu');
});
test('restoring content preserves current creative variants and deactivation by default',async()=>{
 const target=setDisabled(switchAlternative(alt(),'take-ada','short'),select('takes','take-ada'));
 const plan=await planRestore(target,fixture(),{selection:select('takes','take-ada')});const result=await applyRestorePlan(target,plan);
 assert.equal(result.alternatives[0].variants.length,2);assert.equal(result.alternatives[0].activeId,'short');assert.ok(result.disabledBlockIds.includes('take-ada'));
 const explicit=await applyRestorePlan(target,await planRestore(target,fixture(),{selection:select('takes','take-ada'),archivePolicy:'source',deactivationPolicy:'source'}));
 assert.equal(explicit.alternatives.length,0);assert.equal(explicit.disabledBlockIds.length,0);
});
test('an inactive variant cannot reuse the identity of another take archive',()=>{
 const a=alt();assert.throws(()=>addAlternative(a,'take-ben',{id:'bad',label:'B',blocks:[{id:'alt-short',kind:3,runs:[['Andere Figur',false,false]]}]}));
});
test('block order inside a take is compared and canonical JSON sorts numeric property keys',()=>{
 const source=fixture(),next=fixture();[next.document.blocks[3],next.document.blocks[4]]=[next.document.blocks[4],next.document.blocks[3]];
 assert.ok(compareStates(source,next).blocks.moved.length>0);assert.equal(canonical({'2':'b','10':'a'}),'{"10":"a","2":"b"}');
});
test('persistent review history cannot be rolled back by importing an otherwise valid catalog',async()=>{
 const folder=await mkdtemp(path.join(os.tmpdir(),'strom-review-'));
 try {
  const p=new RevisionProject(fixture());await p.captureVersion({id:'read',label:'A',createdAt:stamp});const before=await p.exportArchive();
  const anchor=await createAnchor(fixture(),{blockId:'ada-dialogue',from:15,to:26});await p.addReview('read',{id:'late',category:'editorial',text:'Prüfen',anchor,createdAt:later});
  const head=await saveDirectory(folder,p);const old=await RevisionProject.fromArchive(before);
  await assert.rejects(()=>saveDirectory(folder,old,{expectedHead:head}));assert.equal((await loadDirectory(folder)).project.getReviewBook().length,1);
 } finally {await rm(folder,{recursive:true,force:true});}
});

test('insertions immediately before a marked phrase keep unique surviving context',async()=>{
 const state=fixture(),anchor=await createAnchor(state,{blockId:'ada-dialogue',from:15,to:26});
 const changed=change(state,'ada-dialogue',textOf(block(state,'ada-dialogue')).replace('dunkler Baum','sehr dunkler Baum'));
 const result=await resolveAnchor(anchor,changed);assert.equal(result.status,'relocated');assert.equal(result.from,20);
});
test('annotation, variant and full-state validation reject inconsistent references',async()=>{
 const bad=fixture();bad.annotations=[{privateSynthetic:'invalid'}];assert.throws(()=>validateState(bad));
 const state=alt();state.alternatives[0].variants[1].disabledIds=['does-not-exist'];assert.throws(()=>validateState(state));
 const d=fixture();d.document.project.roles['role-ada']=null;assert.throws(()=>validateState(d));
 const a=await createAnchor(fixture(),{blockId:'ada-dialogue',from:15,to:26});a.from=500;a.to=511;await assert.rejects(()=>resolveAnchor(a,fixture()));
});
test('many named versions can share identical roots without a fixed count limit',async()=>{
 const p=new RevisionProject(fixture());for(let i=0;i<120;i++)await p.captureVersion({id:`version-${i}`,label:`Fassung ${i}`,createdAt:stamp});
 assert.equal(p.listVersions().length,120);assert.equal(new Set(p.listVersions().map(v=>v.root)).size,1);assert.equal(p.storageStats().types.snapshot,1);
});

test('single-file bundles preserve all versions and reject stale/rewriting/corrupt commits safely',async()=>{
 const folder=await mkdtemp(path.join(os.tmpdir(),'strom-bundle-')),file=path.join(folder,'history.json');
 try {
  const project=new RevisionProject(fixture());await project.captureVersion({id:'first',label:'A',createdAt:stamp});const head=await saveBundle(file,project);
  assert.deepEqual((await loadBundle(file)).project.getVersion('first'),fixture());const original=await readFile(file,'utf8');
  await assert.rejects(()=>saveBundle(file,project));assert.equal(await readFile(file,'utf8'),original);
  await assert.rejects(()=>saveBundle(file,new RevisionProject(fixture()),{expectedHead:head}));assert.equal(await readFile(file,'utf8'),original);
  project.setWorkingState(change(project.getWorkingState(),'ada-dialogue','Zweite Fassung'));await project.captureVersion({id:'second',label:'B',createdAt:later});
  const next=await saveBundle(file,project,{expectedHead:head});assert.notEqual(next,head);assert.equal((await loadBundle(file)).project.listVersions().length,2);
  await writeFile(file,'broken original');await assert.rejects(()=>saveBundle(file,project,{expectedHead:next}));assert.equal(await readFile(file,'utf8'),'broken original');
 } finally {await rm(folder,{recursive:true,force:true});}
});

test('current annotations are captured with full versions and are not lost on older working baselines',async()=>{
 const p=new RevisionProject(fixture());await p.captureVersion({id:'read',label:'Bezug',createdAt:stamp});
 const anchor=await createAnchor(p.getVersion('read'),{blockId:'ada-dialogue',from:15,to:26});
 await p.addReview('read',{id:'own',category:'own',text:'Eigene Notiz',anchor,createdAt:stamp});
 assert.equal(p.getWorkingState().annotations.length,1);await p.captureVersion({id:'next',label:'Mit Notiz',createdAt:later});
 assert.equal(p.getVersion('next').annotations[0].text,'Eigene Notiz');p.updateReview('own',{status:'resolved'},{modifiedAt:later});
 p.startWorkingFrom('read');assert.equal(p.getWorkingState().annotations[0].status,'resolved');assert.equal(p.getVersion('next').annotations[0].status,'open');
 const old=p.getVersion('next');p.setWorkingState(old);assert.equal(p.getReviewBook()[0].status,'resolved');
});

test('corrupt private bundle parsing reports a generic code without input text',async()=>{
 const folder=await mkdtemp(path.join(os.tmpdir(),'strom-private-')),file=path.join(folder,'history.json');
 try {await writeFile(file,'SYNTHETIC_PRIVATE_TEXT');await assert.rejects(()=>loadBundle(file),error=>error.code==='storage-json'&&!error.message.includes('PRIVATE'));}
 finally{await rm(folder,{recursive:true,force:true});}
});

test('current v0.5 paragraph alignment is a formatting change',()=>{
 const before=fixture(),after=fixture();block(after,'ada-dialogue').alignment='center';
 assert.equal(compareStates(before,after).blocks.changed.find(b=>b.id==='ada-dialogue').formatChanged,true);
});

test('casting requirements use active takes rather than the unfiltered historical role register',()=>{
 const state=setDisabled(fixture(),select('takes','take-ada','take-ada-cellar'));
 const projection=productionProjection(state);assert.deepEqual(projection.requiredRoleIds,['role-ben']);
 assert.ok(projection.document.project.roles['role-ada']);assert.equal(projection.statistics.roles,1);
});

test('native v2 UUID fixture preserves real document identities and cover metadata',async()=>{
 const doc=JSON.parse(readFileSync(new URL('../fixtures/native-v2.json',import.meta.url)));
 const state=createState(doc),p=new RevisionProject(state);await p.captureVersion({id:'native',label:'Synthetische native Fassung',createdAt:stamp});
 assert.equal(state.projectId,doc.documentId);assert.deepEqual(p.getVersion('native').document,doc);
});

test('opaque role IDs do not inherit JavaScript prototype metadata during restore',async()=>{
 const source=fixture(),target=fixture();
 for(const row of source.document.blocks)if(row.role==='role-ada')row.role='constructor';
 source.document.project.roles=Object.fromEntries([['constructor',{name:'Ada'}],['role-ben',{name:'Ben'}]]);
 let n=0;const plan=await planRestore(target,source,{selection:select('takes','take-ada'),mode:'insert',idFactory:()=>`extra-${++n}`});
 const result=await applyRestorePlan(target,plan);assert.equal(Object.hasOwn(result.document.project.roles,'constructor'),true);assert.equal(result.document.project.roles.constructor.name,'Ada');
});
