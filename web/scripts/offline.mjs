import { readdir, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { productLabel } from "../src/product-label.mjs";
const digest = value => createHash("sha256").update(value).digest("hex");
const html = await readFile("dist/index.html", "utf8");
const sourceCommit = process.env.GITHUB_SHA || execFileSync("git", ["rev-parse", "HEAD"], {encoding:"utf8"}).trim();
const product=JSON.parse(await readFile('package.json','utf8'));
await writeFile("dist/build-info.json", JSON.stringify({schemaVersion:1, sourceCommit,
  version:product.version,channel:product.stromscript.channel,productVersion:productLabel(product),
  mode: process.env.VITE_WORKPLACE_PREVIEW === "1" ? "qa" : "production",
  entry: html.match(/<script[^>]+src="([^"]+)"/)[1]}, null, 2) + "\n");
const files = (await readdir("dist", { recursive: true })).filter(p => (/\.(html|js|mjs|css|ttf|woff2|txt|png|webp|ico|webmanifest|json|svg|wasm|aff|dic|gz|md|wav)$/.test(p) || p.startsWith("spelling/licenses/")) && p !== "sw.js"
  // 27 MB only dictation needs. It keeps this file together with its model.
  && !/^dictation\/.*\.wasm$/.test(p)).sort();
const entries = await Promise.all(files.map(async p => ["/Stromscript/" + p, digest(await readFile("dist/" + p))]));
entries.push(["/Stromscript/", entries.find(([url]) => url === "/Stromscript/index.html")[1]]);
const key = "stromscript-v2-" + digest("integrity-waiting/1" + JSON.stringify(entries)).slice(0, 16);
await writeFile("dist/sw.js", `// Immutable build cache. Updates wait until all old application tabs have closed.
const KEY=${JSON.stringify(key)},ENTRIES=${JSON.stringify(entries)};
const hex=bytes=>Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('');
async function verified(url,expected){
  const response=await fetch(new Request(url,{cache:'reload',credentials:'same-origin'}));
  if(!response.ok||hex(await crypto.subtle.digest('SHA-256',await response.clone().arrayBuffer()))!==expected)
    throw Error('Incomplete STROMSCRIPT package');
  return response;
}
// Explicit, read-only snapshot of this build. Never fetch to repair a failed check.
self.addEventListener('message', event=>{
  const port=event.ports[0];
  if(event.data?.type!=='strom-offline-check'||!port)return;
  event.waitUntil((async()=>{
    if(!ENTRIES.some(([path])=>path===event.data.entry)||!await caches.has(KEY))return port.postMessage(false);
    const cache=await caches.open(KEY);
    for(const [path,expected] of ENTRIES){
      const response=await cache.match(path);
      if(!response?.ok||hex(await crypto.subtle.digest('SHA-256',await response.arrayBuffer()))!==expected)
        return port.postMessage(false);
    }
    port.postMessage(true);
  })().catch(()=>port.postMessage(false)));
});
self.addEventListener('install',event=>event.waitUntil((async()=>{
  // Verify ALL files before writing. A stale HTML response or partial deployment
  // must not install a mixed package or replace a working offline application.
  const responses=await Promise.all(ENTRIES.map(async([url,expected])=>{
    return [url,await verified(url,expected)];
  }));
  const cache=await caches.open(KEY);
  await Promise.all(responses.map(([url,response])=>cache.put(url,response)));
  // Deliberately NO skipWaiting: never take over an open editor/queued upload.
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  const keys=(await caches.keys()).filter(k=>k.startsWith('stromscript-')&&k!==KEY);
  await Promise.all(keys.slice(0,-1).map(k=>caches.delete(k)));
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return;
  const url=new URL(event.request.url);
  if(url.origin!==location.origin||!ENTRIES.some(([path])=>path===url.pathname))return;
  // No cross-build caches.match fallback, and no caching private project/API responses.
  event.respondWith(caches.open(KEY).then(async cache=>{
    const existing=await cache.match(url.pathname);if(existing)return existing;
    try{const response=await verified(url.pathname,ENTRIES.find(([path])=>path===url.pathname)[1]);await cache.put(url.pathname,response.clone());return response;}
    catch{return new Response('STROMSCRIPT konnte diese Programmfassung nicht vollständig laden. Bitte alle STROMSCRIPT-Tabs schließen und erneut öffnen. Keine Browserdaten löschen.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});}
  }));
});
`);
