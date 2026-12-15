import { readdir, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
const files = await readdir("dist", { recursive: true });
const urls = files
  .filter((p) => /\.(html|js|css|ttf|woff2|txt|png|ico|webmanifest)$/.test(p))
  .map((p) => "/Stromscript/" + p);
const hash = createHash("sha256");
for (const url of urls) hash.update(await readFile("dist/" + url.slice(13)));
urls.push("/Stromscript/");
const key = "stromscript-" + hash.digest("hex").slice(0, 16);
await writeFile(
  "dist/sw.js",
  `const KEY=${JSON.stringify(key)},URLS=${JSON.stringify(urls)};
self.addEventListener('install',e=>e.waitUntil(caches.open(KEY).then(c=>c.addAll(URLS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(Promise.all([caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('stromscript-')&&k!==KEY).slice(0,-1).map(k=>caches.delete(k)))),self.clients.claim()])));
self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&new URL(e.request.url).origin===location.origin)e.respondWith(caches.open(KEY).then(c=>c.match(e.request,{ignoreVary:true})).then(r=>r||caches.match(e.request,{ignoreVary:true})).then(r=>r||fetch(e.request)));});`,
);
