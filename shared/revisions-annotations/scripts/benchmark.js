import {performance} from 'node:perf_hooks';import {readFileSync} from 'node:fs';
import {mkdtemp,rm,readdir,stat} from 'node:fs/promises';import os from 'node:os';import path from 'node:path';import {deflateSync} from 'node:zlib';
import {RevisionProject,compareStates,planRestore,createState,canonical} from '../index.js';import {saveDirectory,loadDirectory,saveBundle,loadBundle} from '../node-storage.js';
const bytes=v=>new TextEncoder().encode(v).length;
function png(size=384) {
 const header=Buffer.alloc(13);header.writeUInt32BE(size,0);header.writeUInt32BE(size,4);header[8]=8;header[9]=2;
 function crc(data){let c=0xffffffff;for(const byte of data){c^=byte;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0);}return (c^0xffffffff)>>>0;}
 function chunk(name,data){const type=Buffer.from(name),length=Buffer.alloc(4),tail=Buffer.alloc(4);length.writeUInt32BE(data.length);tail.writeUInt32BE(crc(Buffer.concat([type,data])));return Buffer.concat([length,type,data,tail]);}
 const raw=Buffer.alloc(size*(size*3+1));let seed=1234567;
 for(let y=0;y<size;y++)for(let x=1;x<=size*3;x++){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;raw[y*(size*3+1)+x]=seed&255;}
 return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',header),chunk('IDAT',deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]);
}
const template=JSON.parse(readFileSync(new URL('../fixtures/synthetic.json',import.meta.url))),blocks=[];
for(let scene=0;scene<50;scene++) {
 blocks.push({id:`scene-${scene}`,kind:0,runs:[[`INT. SYNTHETISCHER RAUM ${scene}`,false,false]]});
 for(let take=0;take<30;take++){const n=scene*30+take;blocks.push({id:`take-${n}`,kind:2,role:n%2?'role-ada':'role-ben',runs:[[n%2?'Ada':'Ben',false,false]]},
  {id:`direction-${n}`,kind:4,runs:[['leise',false,true]]},{id:`dialogue-${n}`,kind:3,runs:[['Wir warten hier, bis sich die Tür am Ende des Ganges öffnet.',false,false]]});}
}
const image=png(),document={...template.document,blocks};document.project.cover.items.push({id:'synthetic-image',type:'image',src:'data:image/png;base64,'+image.toString('base64'),x:20,y:80,width:100,height:100});
const state=createState(document,{layoutProfile:template.layoutProfile}),project=new RevisionProject(state),samples=[];let naiveBytes=0;
const start=performance.now();
for(let version=0;version<20;version++) {
 const working=project.getWorkingState();working.document.blocks.find(b=>b.id===`dialogue-${version}`).runs[0][0]+=` Fassung ${version}.`;
 if(version===19)working.document.blocks.push(...working.document.blocks.splice(0,91));
 project.setWorkingState(working);naiveBytes+=bytes(JSON.stringify(working));
 const t=performance.now();await project.captureVersion({id:`v${version}`,label:`Fassung ${version}`,createdAt:new Date(Date.UTC(2026,0,1,0,version)).toISOString(),parentId:version?`v${version-1}`:null});samples.push(performance.now()-t);
}
const constructionMs=performance.now()-start,t=performance.now(),comparison=compareStates(project.getVersion('v0'),project.getVersion('v19')),compareMs=performance.now()-t;
const restoreStart=performance.now();await planRestore(project.getWorkingState(),project.getVersion('v0'),{selection:{type:'scenes',ids:['scene-0']}});const restorePlanMs=performance.now()-restoreStart;
const serializationStart=performance.now(),archive=await project.exportArchive(),json=JSON.stringify(archive),serializeMs=performance.now()-serializationStart;
const readStart=performance.now();const reread=await RevisionProject.fromArchive(JSON.parse(json));const validateReloadMs=performance.now()-readStart;
const folder=await mkdtemp(path.join(os.tmpdir(),'strom-revisions-benchmark-'));let saveMs,loadMs,bundleSaveMs,bundleLoadMs,bundleBytes,bundleAllocatedBytes,fileBytes=0,allocatedBytes=0;
try {
 const a=performance.now();await saveDirectory(folder,project);saveMs=performance.now()-a;
 const b=performance.now();await loadDirectory(folder);loadMs=performance.now()-b;
 const bundle=path.join(folder,'history.bundle.json'),bs=performance.now();await saveBundle(bundle,project);bundleSaveMs=performance.now()-bs;
 const bl=performance.now();await loadBundle(bundle);bundleLoadMs=performance.now()-bl;const bi=await stat(bundle);bundleBytes=bi.size;bundleAllocatedBytes=(bi.blocks??0)*512;
 for(const name of await readdir(path.join(folder,'objects'))){const info=await stat(path.join(folder,'objects',name));fileBytes+=info.size;allocatedBytes+=(info.blocks??0)*512;}
}finally{await rm(folder,{recursive:true,force:true});}
const later=samples.slice(1).sort((a,b)=>a-b),storage=project.storageStats();
console.log(JSON.stringify({environment:{node:process.version,platform:process.platform,arch:process.arch,cpu:os.cpus()[0]?.model},
 sample:{versions:20,blocks:blocks.length,takes:1500,scenes:50,syntheticPngBytes:image.length},
 timings:{firstCaptureMs:+samples[0].toFixed(2),laterCaptureMedianMs:+later[9].toFixed(2),laterCaptureP95Ms:+later[18].toFixed(2),
  constructionMs:+constructionMs.toFixed(2),compareMs:+compareMs.toFixed(2),restorePlanMs:+restorePlanMs.toFixed(2),serializeMs:+serializeMs.toFixed(2),validateReloadMs:+validateReloadMs.toFixed(2),fileSaveMs:+saveMs.toFixed(2),fileLoadMs:+loadMs.toFixed(2),bundleSaveMs:+bundleSaveMs.toFixed(2),bundleLoadMs:+bundleLoadMs.toFixed(2)},
 storage:{...storage,jsonArchiveBytes:bytes(json),naiveIndependentStateBytes:naiveBytes,casPayloadFileBytes:fileBytes,allocatedObjectFileBytes:allocatedBytes,bundleFileBytes:bundleBytes,bundleAllocatedBytes,
  logicalPayloadRatio:+(storage.bytes/naiveBytes).toFixed(4)},verification:{versions:reread.listVersions().length,movedScenes:comparison.scenes.moved.length,resourceObjects:storage.types.value},
 memory:{rssBytes:process.memoryUsage().rss,heapUsedBytes:process.memoryUsage().heapUsed,maxRssKiB:process.resourceUsage().maxRSS}},null,2));
