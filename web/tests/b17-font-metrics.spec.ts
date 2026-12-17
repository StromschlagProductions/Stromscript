import {test,expect} from '@playwright/test';
import {workshopFixture} from './helpers/workshop-fixture';
test('diagnostic original font bytes, loading state and actual browser advances',async({page,browserName})=>{
 await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');
 await page.locator('#file').setInputFiles({name:'SYNTH-FONT-METRICS.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(workshopFixture()))});await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
 const probe=()=>page.evaluate(()=>{const ctx=document.createElement('canvas').getContext('2d')!;const widths:any={};for(const style of ['normal','bold','italic','bold italic']){ctx.font=`${style} 16px "Courier Prime"`;widths[style]=ctx.measureText('MMMMMMMMMM').width;}return{status:document.fonts.status,widths,faces:[...document.fonts].filter(f=>f.family.includes('Courier')).map(f=>({family:f.family,weight:f.weight,style:f.style,status:f.status}))};});
 const before=await probe();await page.evaluate(()=>document.fonts.ready);await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));const ready=await probe();
 const bytes=await page.evaluate(async()=>{const b=await(await fetch('/Stromscript/fonts/CourierPrime-Regular.ttf')).arrayBuffer();const hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('');const f=new FontFace('B17VerifiedOriginal',b);await f.load();document.fonts.add(f);const c=document.createElement('canvas').getContext('2d')!;c.font='16px "B17VerifiedOriginal"';return{sha256:hash,bytes:b.byteLength,independentAliasAdvance:c.measureText('MMMMMMMMMM').width,userAgent:navigator.userAgent};});
 console.log('B17_FONT_METRICS',JSON.stringify({browserName,before,ready,...bytes}));
 expect(bytes.sha256).toBe('72f793376f8e2841656bf21d77a5de010f2929bd6956a22ee848ad0c7eb978af');
});
