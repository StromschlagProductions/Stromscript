import {createServer} from 'node:http';import {readFile} from 'node:fs/promises';import {fileURLToPath} from 'node:url';
import path from 'node:path';import assert from 'node:assert/strict';import {chromium} from 'playwright-core';
const root=path.resolve(fileURLToPath(new URL('../',import.meta.url)));
const server=createServer(async(req,res)=>{
 try {const relative=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\//u,''),file=path.resolve(root,relative||'test/browser.html');
  if(!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return;}
  res.setHeader('content-type',file.endsWith('.js')?'text/javascript':file.endsWith('.html')?'text/html':'application/json');res.end(await readFile(file));
 } catch {res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
try {
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 const context=await browser.newContext(),page=await context.newPage(),origin=`http://127.0.0.1:${server.address().port}`,external=[];
 await context.route('**/*',async route=>{if(new URL(route.request().url()).origin!==origin){external.push(route.request().url());await route.abort();}else await route.continue();});
 await page.goto(origin+'/test/browser.html');
 const initial=await page.evaluate(async()=>{
  const api=await import('../index.js'),storage=await import('../indexeddb-storage.js'),state=await(await fetch('../fixtures/synthetic.json')).json();
  const project=new api.RevisionProject(state);await project.captureVersion({id:'read',label:'Vor dem Lektorat',createdAt:'2026-01-01T10:00:00.000Z'});
  const beforeReview=await project.exportArchive();
  const anchor=await api.createAnchor(state,{blockId:'ada-dialogue',from:15,to:26});
  await project.addReview('read',{id:'note',category:'editorial',text:'Synthetischer Browserkommentar',anchor,createdAt:'2026-01-02T10:00:00.000Z'});
  const db=await storage.openDatabase('synthetic-strom-revisions');const head=await storage.saveIndexedDB(db,project);
  // A second logical project must not leak its objects into the first one's archive.
  const other=structuredClone(state);other.projectId='other';other.document.documentId='other';other.document.project.secretSynthetic='OTHER-PROJECT-PRIVATE-MARKER';
  const p2=new api.RevisionProject(other);await p2.captureVersion({id:'other-version',label:'Andere Fassung'});await storage.saveIndexedDB(db,p2);
  window.testContext={api,storage,state,project,db,head,anchor,beforeReview};return {versions:project.listVersions().length};
 });
 await context.unroute('**/*');await context.route('**/*',route=>route.abort());
 const result=await page.evaluate(async()=>{
  const {api,storage,state,project,db,head,anchor,beforeReview}=window.testContext;
  const loaded=await storage.loadIndexedDB(db,state.projectId);const archive=await loaded.project.exportArchive();
  const isolated=!JSON.stringify(archive).includes('OTHER-PROJECT-PRIVATE-MARKER');
  let conflict=false;try{await storage.saveIndexedDB(db,project);}catch{conflict=true;}
  let reviewRollbackRejected=false;try{await storage.saveIndexedDB(db,await api.RevisionProject.fromArchive(beforeReview),{expectedHead:head});}catch{reviewRollbackRejected=true;}
  const piece=archive.objects.find(r=>JSON.parse(r.payload).type==='piece');
  const overwrite=payload=>new Promise((resolve,reject)=>{
    const tx=db.transaction('objects','readwrite');tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);
    tx.objectStore('objects').put({projectId:state.projectId,id:piece.id,payload});
  });
  await overwrite('synthetic-corruption');let corruptionRejected=false;
  try{await storage.saveIndexedDB(db,project,{expectedHead:head});}catch{corruptionRejected=true;}
  const headAfterAbort=await new Promise(resolve=>{const r=db.transaction('heads','readonly').objectStore('heads').get(state.projectId);r.onsuccess=()=>resolve(r.result.head);});
  await overwrite(piece.payload);
  let alternative=api.addAlternative(state,'take-ada',{id:'short',label:'B',blocks:[{id:'alt',kind:3,runs:[['Hast du das gehört?',false,false]]}]});
  alternative=api.switchAlternative(alternative,'take-ada','short');project.setWorkingState(alternative);
  await project.captureVersion({id:'revision',label:'Überarbeitung',parentId:'read'});
  const head2=await storage.saveIndexedDB(db,project,{expectedHead:head});
  const disabled=api.setDisabled(alternative,{type:'scenes',ids:['scene-cellar']}),projection=api.productionProjection(disabled);
  const plan=await api.planRestore(alternative,state,{selection:{type:'takes',ids:['take-ada']}}),restored=await api.applyRestorePlan(alternative,plan);
  const resolution=await api.resolveAnchor(anchor,restored);
  db.close();const reopen=await storage.openDatabase('synthetic-strom-revisions'),after=await storage.loadIndexedDB(reopen,state.projectId);reopen.close();
  return {isolated,conflict,reviewRollbackRejected,corruptionRejected,headPreservedAfterAbort:headAfterAbort===head,headChanged:head!==head2,versions:after.project.listVersions().length,reviewCount:after.project.getReviewBook().length,
   productionScenes:projection.statistics.scenes,restoredText:api.textOf(restored.document.blocks.find(b=>b.id==='ada-dialogue')),anchorStatus:resolution.status};
 });
 assert.equal(initial.versions,1);assert.equal(result.isolated,true);assert.equal(result.conflict,true);assert.equal(result.headChanged,true);
 assert.equal(result.versions,2);assert.equal(result.reviewCount,1);assert.equal(result.productionScenes,1);assert.equal(result.anchorStatus,'exact');
 assert.equal(result.reviewRollbackRejected,true);assert.equal(result.corruptionRejected,true);assert.equal(result.headPreservedAfterAbort,true);
 assert.equal(external.length,0);console.log(JSON.stringify({browser:'chromium',indexedDB:true,offlineAfterLoad:true,externalRequests:external.length,...result},null,2));
} finally {await browser?.close();await new Promise(r=>server.close(r));}
