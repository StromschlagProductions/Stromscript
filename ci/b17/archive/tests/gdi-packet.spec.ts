import {test,expect} from '@playwright/test';
import {decodeNativeTiles} from '../src/gdi-packet';
function frame(tiles:any[],payload:number[]){const header=new TextEncoder().encode(JSON.stringify({bytes:payload.length,tiles}));const out=new ArrayBuffer(4+header.length+payload.length);new DataView(out).setUint32(0,header.length,true);new Uint8Array(out,4,header.length).set(header);new Uint8Array(out,4+header.length).set(payload);return out;}
const runs=[8,0,0,0,2,0,0,0,1,2,3,4,5,6,4,0,0,0,0,0,0,0];
const tile={id:'line',key:'1',width:14,height:1,offset:0,bytes:runs.length,encoding:'white-runs'};
test('lossless white-run golden packet restores every RGBA byte alongside raw tiles',()=>{
 const raw=[7,8,9,255];const{header,pixels}=decodeNativeTiles(frame([tile,{id:'raw',key:'1',width:1,height:1,offset:runs.length,bytes:4}],[...runs,...raw]));
 expect([...pixels]).toEqual([...Array(8).fill([255,255,255,0]).flat(),1,2,3,255,4,5,6,255,...Array(4).fill([255,255,255,0]).flat(),...raw]);
 expect(header.bytes).toBe(26);expect(header.tiles[1].offset).toBe(56);expect(header.tiles[0].bytes).toBe(56);
});
test('compressed packets reject incomplete, oversized, empty-progress and unknown encodings before painting',()=>{
 for(const payload of [runs.slice(0,-1),[255,255,255,127,1,0,0,0,0,0,0],[0,0,0,0,0,0,0,0]])expect(()=>decodeNativeTiles(frame([{...tile,bytes:payload.length}],payload))).toThrow();
 expect(()=>decodeNativeTiles(frame([{...tile,width:8_000_000}],runs))).toThrow();
 expect(()=>decodeNativeTiles(frame([{...tile,encoding:'unknown'}],runs))).toThrow();
});
test('retired original font aliases obey the native eight-alias boundary across a long session',async({page,browserName})=>{
 test.skip(browserName!=='chromium','Native IPC broker');await page.goto('./');
 const chunks=await page.evaluate(async()=>{const seen:string[][]=[];const f=await import('/Stromscript/src/original-fonts.ts' as string);(window as any).__TAURI__={core:{invoke:async(_:string,bytes:Uint8Array)=>{const r=JSON.parse(new TextDecoder().decode(bytes));if(r.forgetFonts){if(r.forgetFonts.length>8)throw Error('Native alias bound');seen.push(r.forgetFonts);}const h=new TextEncoder().encode(JSON.stringify({bytes:0,tiles:[]}));const b=new ArrayBuffer(h.length+4);new DataView(b).setUint32(0,h.length,true);new Uint8Array(b,4).set(h);return b;}}};for(let i=0;i<20;i++)f.removeOriginalFont('SyntheticRetired'+i);await f.nativePaint(new TextEncoder().encode(JSON.stringify({tiles:[]})));return seen;});
 expect(Math.max(...chunks.map(x=>x.length))).toBeLessThanOrEqual(8);expect(new Set(chunks.flat().filter(x=>x.startsWith('SyntheticRetired'))).size).toBe(20);
});
