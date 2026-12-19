import {spawnSync} from 'node:child_process';
import {writeFileSync,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const [exe,out]=process.argv.slice(2);mkdirSync(out,{recursive:true});
const tile={id:'line',key:'1',width:800,height:64,scale:1.5,runs:[{text:'SYNTHETISCH Courier Prime 12 pt ÄÖÜ',x:10,y:30,points:12,family:'Courier Prime',color:'#000000'}]};
const requests=[{epoch:'test',tiles:[tile]},{epoch:'test',tiles:[tile]},{epoch:'test',wire:'white-runs',tiles:[tile]}];
const child=spawnSync(exe,[],{input:requests.map(r=>JSON.stringify(r)+'\n').join(''),maxBuffer:10_000_000,windowsHide:true});
assert.equal(child.status,0,`Qt renderer exit ${child.status}`);let offset=0;const results=[];
for(const request of requests){const size=child.stdout.readUInt32LE(offset);offset+=4;const meta=JSON.parse(child.stdout.subarray(offset,offset+size));offset+=size;const pixels=child.stdout.subarray(offset,offset+meta.bytes);offset+=meta.bytes;
 assert.match(meta.engine,/QWindowsFontEngine/);assert.equal(meta.points,12);if(!request.wire)assert.equal(meta.bytes,800*64*4);assert.equal(meta.tiles.length,1);
 let decoded=pixels;
 if(request.wire){
  const t=meta.tiles[0];assert.equal(t.encoding,'white-runs');assert.ok(meta.bytes<800*64*4/2);decoded=Buffer.alloc(800*64*4,255);for(let i=3;i<decoded.length;i+=4)decoded[i]=0;
  let p=0,at=0;while(p<pixels.length){const skip=pixels.readUInt32LE(p),ink=pixels.readUInt32LE(p+4);p+=8;at+=skip;for(let i=0;i<ink;i++,at++){decoded[at*4]=pixels[p++];decoded[at*4+1]=pixels[p++];decoded[at*4+2]=pixels[p++];decoded[at*4+3]=255;}}
  assert.equal(at,800*64);assert.deepEqual(decoded,results[0].pixels);
 }
 let ink=0;for(let i=0;i<decoded.length;i+=4){assert.equal(decoded[i+3],decoded[i]===255&&decoded[i+1]===255&&decoded[i+2]===255?0:255);if(decoded[i]<250)ink++;}assert.ok(ink>100);results.push({...meta,ink,pixels:decoded});
}
assert.equal(results[1].cacheHits,1);assert.equal(offset,child.stdout.length);writeFileSync(out+'/protocol.json',JSON.stringify(results.map(({pixels,...rest})=>rest),null,2));console.log('RAW_GDI_PROTOCOL',JSON.stringify(results.map(({tiles,pixels,...rest})=>rest)));
// A locally selected original font is uploaded once as binary, never base64 or
// a sidecar. Alias rendering must preserve the identical original raster.
const {readFileSync}=await import('node:fs');
const original=readFileSync('fonts/CourierPrime-Regular.ttf');
const localTile={...tile,key:'local',runs:tile.runs.map(r=>({...r,family:'SyntheticLocalAlias'}))};
const fontInput=Buffer.concat([Buffer.from(JSON.stringify({font:{alias:'SyntheticLocalAlias',bytes:original.length}})+'\n'),original,Buffer.from('\n'+JSON.stringify({epoch:'font',tiles:[tile,localTile]})+'\n'+JSON.stringify({systemFont:{family:'Arial',bold:false,italic:false}})+'\n')]);
const fonts=spawnSync(exe,[],{input:fontInput,maxBuffer:20_000_000,windowsHide:true});assert.equal(fonts.status,0,`Original fonts exit ${fonts.status}`);
let p=0;const frames=[];
while(p<fonts.stdout.length){const n=fonts.stdout.readUInt32LE(p);p+=4;const meta=JSON.parse(fonts.stdout.subarray(p,p+n));p+=n;const bytes=fonts.stdout.subarray(p,p+meta.bytes);p+=meta.bytes;frames.push({meta,bytes});}
assert.equal(frames[0].meta.fontLoaded,true);assert.equal(frames[1].meta.tiles.length,2);
const first=frames[1].meta.tiles[0],second=frames[1].meta.tiles[1];assert.deepEqual(frames[1].bytes.subarray(first.offset,first.offset+first.bytes),frames[1].bytes.subarray(second.offset,second.offset+second.bytes));
assert.equal(frames[2].meta.fontFamily,'Arial');assert.ok(frames[2].bytes.length>10000);assert.equal(frames[2].bytes.readUInt32BE(0),0x00010000);
console.log('ORIGINAL_FONT_PROTOCOL',JSON.stringify({binaryUpload:true,identicalAliasRaster:true,installedOriginal:'Arial',installedBytes:frames[2].bytes.length}));
