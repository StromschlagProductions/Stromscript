import { test as base, expect } from "@playwright/test";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { launchReal, type NativeApp } from "./native-app";
import type {Page} from '@playwright/test';
const hosts=new WeakMap<Page,NativeApp>();
export const nativeHostFor=(page:Page)=>hosts.get(page);

/** Same UI scenario against Chromium or a fresh packaged Windows process. */
export const test = base.extend<{ nativeApp: NativeApp | undefined }>({
  ...(process.env.STROM_FONT_DIAG === '1' ? { page: async ({page}: {page:Page}, use: (page:Page)=>Promise<void>) => {
    const network:unknown[]=[];
    page.on('requestfailed', r=>network.push({url:r.url(),error:r.failure()}));
    page.on('response', r=>{if(/\.ttf|\.css/.test(r.url()))network.push({url:r.url(),status:r.status()});});
    await page.addInitScript(()=>{
      const p=(window as any).__fontRoot={errors:[],events:[],pointer:[]};
      for(const type of ['pointerover','mousedown','mouseup','click'])document.addEventListener(type,e=>{const t=e.target as HTMLElement;p.pointer.push({type,id:t.id,tag:t.tagName,text:t.textContent?.slice(0,70),x:(e as MouseEvent).clientX,y:(e as MouseEvent).clientY,menus:[...document.querySelectorAll('nav details[open]')].map(d=>d.id)});if(p.pointer.length>60)p.pointer.shift();},true);
      const faces=()=>[...document.fonts].map(f=>({family:f.family,style:f.style,weight:f.weight,status:f.status}));
      const Original=window.Error;
      function Observed(this:any,...args:any[]){
        const e=Reflect.construct(Original,args,new.target||Original);
        if(typeof args[0]==='string'&&/Courier|Originalschrift/.test(args[0])){const before=faces();getComputedStyle(document.body).fontFamily;p.errors.push({message:args[0],faces:before,afterStyleFlush:faces(),at:performance.now()});}
        return e;
      }
      Object.setPrototypeOf(Observed,Original);Observed.prototype=Original.prototype;window.Error=Observed as any;
      document.fonts.addEventListener('loadingerror',e=>p.events.push({name:'loadingerror',faces:faces()}));
    });
    try{await use(page);}finally{
      if(!page.isClosed())console.log('FONT_REAL_TEST',JSON.stringify({network,data:await page.evaluate(()=>({status:document.querySelector('#status')?.textContent,probe:(window as any).__fontRoot})).catch(String)}));
    }
  }} : {}),
  nativeApp: async ({}, use) => {
    if (!process.env.STROM_TAURI_EXE) { await use(undefined); return; }
    const app = await launchReal(mkdtempSync(join(tmpdir(), "strom-platform-app-")), 9336);
    hosts.set(app.page,app);
    const goto = app.page.goto.bind(app.page), home = app.page.url().replace(/[^/]*$/, "");
    app.page.goto = ((url: string, options?: any) => {const target=new URL(url,home);return goto(target.toString(), options);}) as typeof app.page.goto;
    try { await use(app); } finally { await app.stop(); }
  },
  ...(process.env.STROM_TAURI_EXE ? { page: async ({ nativeApp }: { nativeApp: NativeApp | undefined }, use: (page: NativeApp["page"]) => Promise<void>) => { await use(nativeApp!.page); } } : {}),
});
export { expect };
