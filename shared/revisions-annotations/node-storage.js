// Optional Node adapter. No network, editor access, or global directories.
import {mkdir,readFile,rename,open,readdir,unlink} from 'node:fs/promises';
import path from 'node:path';
import {canonical,fingerprint,hashText,hashId,fail} from './common.js';
import {RevisionProject,assertAppendOnly,assertReviewAppendOnly} from './project.js';
const parseStoredJSON=text=>{try{return JSON.parse(text);}catch{fail('storage-json');}};

async function existingHead(directory) {
  try {const head=parseStoredJSON(await readFile(path.join(directory,'catalog.json'),'utf8'));
    if(await fingerprint(head.catalog)!==head.head)fail('storage-head-integrity');return head;
  } catch(e) {if(e.code==='ENOENT')return null;throw e;}
}
export async function saveDirectory(directory,project,{expectedHead=null}={}) {
  const archive=await project.exportArchive();
  await mkdir(path.join(directory,'objects'),{recursive:true,mode:0o700});
  let lock;try{lock=await open(path.join(directory,'writer.lock'),'wx',0o600);}catch(e){if(e.code==='EEXIST')fail('storage-locked');throw e;}
  const temporaries=[];
  try {
    const previous=await existingHead(directory);if((previous?.head??null)!==expectedHead)fail('storage-conflict');
    if(previous&&previous.catalog.projectId!==archive.catalog.projectId)fail('storage-project');
    if(previous) {
      assertAppendOnly(previous.catalog,archive.catalog);
      const payload=await readFile(path.join(directory,'objects',previous.catalog.reviewRoot+'.json'),'utf8');
      if(await hashText(payload)!==previous.catalog.reviewRoot)fail('storage-review-corrupt');
      const old=JSON.parse(payload),next=JSON.parse(archive.objects.find(r=>r.id===archive.catalog.reviewRoot).payload);
      if(old.type!=='annotations'||next.type!=='annotations')fail('storage-review-type');assertReviewAppendOnly(old.data,next.data);
    }
    for(const record of archive.objects) {
      const final=path.join(directory,'objects',record.id+'.json');
      let existing=null;try{existing=await readFile(final,'utf8');}catch(e){if(e.code!=='ENOENT')throw e;}
      if(existing!==null) {if(existing!==record.payload)fail('storage-object-corrupt');continue;}
      const temporary=final+'.tmp-'+crypto.randomUUID();temporaries.push(temporary);
      const file=await open(temporary,'wx',0o600);try{await file.writeFile(record.payload,'utf8');await file.sync();}finally{await file.close();}
      await rename(temporary,final);
    }
    if(process.platform!=='win32') {const folder=await open(path.join(directory,'objects'),'r');try{await folder.sync();}finally{await folder.close();}}
    const temporary=path.join(directory,'catalog.json.tmp-'+crypto.randomUUID());temporaries.push(temporary);
    const file=await open(temporary,'wx',0o600);
    try{await file.writeFile(canonical({catalog:archive.catalog,head:archive.head}),'utf8');await file.sync();}finally{await file.close();}
    await rename(temporary,path.join(directory,'catalog.json'));
    // Best-effort directory durability on platforms that support directory fsync.
    if(process.platform!=='win32') {const folder=await open(directory,'r');try{await folder.sync();}finally{await folder.close();}}
    return archive.head;
  } finally {
    try {for(const file of temporaries)try{await unlink(file);}catch(e){if(e.code!=='ENOENT')throw e;}}
    finally {await lock.close();await unlink(path.join(directory,'writer.lock'));}
  }
}
export async function loadDirectory(directory) {
  const head=await existingHead(directory);if(!head)fail('storage-head-missing');
  const objects=[];
  for(const name of (await readdir(path.join(directory,'objects'))).sort()) {
    if(name.includes('.tmp-'))continue;
    const key=name.endsWith('.json')?name.slice(0,-5):'';if(!hashId(key))fail('storage-object-name');
    objects.push({id:key,payload:await readFile(path.join(directory,'objects',name),'utf8')});
  }
  return {project:await RevisionProject.fromArchive({...head,objects}),head:head.head};
}

/** Single-file transfer/checkpoint adapter; full bundle write only on explicit save. */
export async function saveBundle(fileName,project,{expectedHead=null}={}) {
  const archive=await project.exportArchive(),directory=path.dirname(fileName);await mkdir(directory,{recursive:true,mode:0o700});
  const lockName=fileName+'.lock';let lock;
  try{lock=await open(lockName,'wx',0o600);}catch(e){if(e.code==='EEXIST')fail('storage-locked');throw e;}
  const temporary=fileName+'.tmp-'+crypto.randomUUID();
  try {
    let previous=null;try{previous=parseStoredJSON(await readFile(fileName,'utf8'));}catch(e){if(e.code!=='ENOENT')throw e;}
    if((previous?.head??null)!==expectedHead)fail('storage-conflict');
    if(previous) {
      const verified=await RevisionProject.fromArchive(previous);
      const capturedReviews=JSON.parse(archive.objects.find(r=>r.id===archive.catalog.reviewRoot).payload).data;
      assertAppendOnly(previous.catalog,archive.catalog);assertReviewAppendOnly(verified.getReviewBook(),capturedReviews);
    }
    const output=await open(temporary,'wx',0o600);
    try{await output.writeFile(JSON.stringify(archive),'utf8');await output.sync();}finally{await output.close();}
    await rename(temporary,fileName);
    if(process.platform!=='win32') {const folder=await open(directory,'r');try{await folder.sync();}finally{await folder.close();}}
    return archive.head;
  } finally {
    try{await unlink(temporary);}catch(e){if(e.code!=='ENOENT')throw e;}
    finally{await lock.close();await unlink(lockName);}
  }
}
export async function loadBundle(fileName) {
  const archive=parseStoredJSON(await readFile(fileName,'utf8'));
  return {project:await RevisionProject.fromArchive(archive),head:archive.head};
}
