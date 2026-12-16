import {spawnSync} from 'node:child_process';
import {writeFileSync,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const [exe,out]=process.argv.slice(2);mkdirSync(out,{recursive:true});
const tile={id:'line',key:'1',width:800,height:64,scale:1.5,runs:[{text:'SYNTHETISCH Courier Prime 12 pt ÄÖÜ',x:10,y:30,points:12,family:'Courier Prime',color:'#000000'}]};
const requests=[{epoch:'test',tiles:[tile]},{epoch:'test',tiles:[tile]}];
const child=spawnSync(exe,[],{input:requests.map(r=>JSON.stringify(r)+'\n').join(''),maxBuffer:10_000_000,windowsHide:true});
assert.equal(child.status,0,`Qt renderer exit ${child.status}`);let offset=0;const results=[];
for(const request of requests){const size=child.stdout.readUInt32LE(offset);offset+=4;const meta=JSON.parse(child.stdout.subarray(offset,offset+size));offset+=size;const pixels=child.stdout.subarray(offset,offset+meta.bytes);offset+=meta.bytes;
 assert.match(meta.engine,/QWindowsFontEngine/);assert.equal(meta.points,12);assert.equal(meta.bytes,800*64*4);assert.equal(meta.tiles.length,1);
 let ink=0;for(let i=0;i<pixels.length;i+=4){assert.equal(pixels[i+3],255);if(pixels[i]<250)ink++;}assert.ok(ink>100);results.push({...meta,ink});
}
assert.equal(results[1].cacheHits,1);assert.equal(offset,child.stdout.length);writeFileSync(out+'/protocol.json',JSON.stringify(results,null,2));console.log('RAW_GDI_PROTOCOL',JSON.stringify(results.map(({tiles,...rest})=>rest)));
