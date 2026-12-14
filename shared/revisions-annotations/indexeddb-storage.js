import {RevisionProject,assertAppendOnly,assertReviewAppendOnly} from './project.js';
import {fail,fingerprint,hashText} from './common.js';
const request=r=>new Promise((resolve,reject)=>{r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
export async function openDatabase(name) {
  if(typeof name!=='string'||!name)fail('database-name');
  const r=indexedDB.open(name,1);
  r.onupgradeneeded=()=>{r.result.createObjectStore('objects',{keyPath:['projectId','id']}).createIndex('by-project','projectId');r.result.createObjectStore('heads',{keyPath:'projectId'});};
  return request(r);
}
export async function saveIndexedDB(database,project,{expectedHead=null}={}) {
  const archive=await project.exportArchive();
  const pre=database.transaction(['objects','heads'],'readonly');
  const old=await request(pre.objectStore('heads').get(archive.catalog.projectId));
  if((old?.head??null)!==expectedHead)fail('storage-conflict');
  if(old) {
    const read=database.transaction('objects','readonly');
    const record=await request(read.objectStore('objects').get([archive.catalog.projectId,old.catalog.reviewRoot]));
    if(await fingerprint(old.catalog)!==old.head||!record||await hashText(record.payload)!==old.catalog.reviewRoot)fail('storage-head-integrity');
    assertAppendOnly(old.catalog,archive.catalog);
    assertReviewAppendOnly(JSON.parse(record.payload).data,JSON.parse(archive.objects.find(r=>r.id===archive.catalog.reviewRoot).payload).data);
  }
  return new Promise((resolve,reject)=>{
    const tx=database.transaction(['objects','heads'],'readwrite'),objects=tx.objectStore('objects'),heads=tx.objectStore('heads');
    let error;
    const read=heads.get(archive.catalog.projectId);
    read.onerror=()=>{error=read.error;tx.abort();};
    read.onsuccess=()=>{
      if((read.result?.head??null)!==expectedHead) {error=new Error('storage-conflict');tx.abort();return;}
      try {if(read.result)assertAppendOnly(read.result.catalog,archive.catalog);}catch(e){error=e;tx.abort();return;}
      for(const record of archive.objects) {
        const check=objects.get([archive.catalog.projectId,record.id]);
        check.onsuccess=()=>{
          if(check.result&&check.result.payload!==record.payload) {error=new Error('storage-object-corrupt');tx.abort();return;}
          if(!check.result)objects.add({projectId:archive.catalog.projectId,...record});
        };
      }
      heads.put({projectId:archive.catalog.projectId,catalog:archive.catalog,head:archive.head});
    };
    tx.oncomplete=()=>resolve(archive.head);
    tx.onabort=()=>reject(error??tx.error??new Error('storage-transaction-aborted'));
    tx.onerror=()=>{error??=tx.error;};
  });
}
export async function loadIndexedDB(database,projectId) {
  const tx=database.transaction(['objects','heads'],'readonly');
  const [head,rows]=await Promise.all([request(tx.objectStore('heads').get(projectId)),request(tx.objectStore('objects').index('by-project').getAll(projectId))]);
  const objects=rows.map(({id,payload})=>({id,payload}));
  if(!head)fail('storage-head-missing');
  return {project:await RevisionProject.fromArchive({catalog:head.catalog,head:head.head,objects}),head:head.head};
}
