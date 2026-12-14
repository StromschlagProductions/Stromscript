// Integration harness only. Uses a loopback server and a disposable browser profile.
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
const root = path.resolve(fileURLToPath(new URL('../',import.meta.url)));
const server = createServer(async (req,res) => {
  try {
    const relative = decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\//u,'');
    const file = path.resolve(root,relative || 'test/browser.html');
    if (!file.startsWith(root+path.sep)) {res.writeHead(403);res.end();return;}
    const content = await readFile(file);
    res.setHeader('content-type',file.endsWith('.wasm') ? 'application/wasm' : file.endsWith('.js') ? 'text/javascript' :
      file.endsWith('.html') ? 'text/html' : 'text/plain; charset=utf-8');
    res.end(content);
  } catch {res.writeHead(404);res.end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
let browser;
try {
  browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined,
    headless:true,args:['--no-sandbox','--disable-dev-shm-usage'],timeout:30000});
  const context = await browser.newContext();
  const page = await context.newPage();
  const origin = `http://127.0.0.1:${server.address().port}`;
  const external = [];
  await context.route('**/*',async route => {
    if (new URL(route.request().url()).origin !== origin) {external.push(route.request().url());await route.abort();}
    else await route.continue();
  });
  await page.goto(origin+'/test/browser.html');
  const result = await page.evaluate(async () => {
    const worker = new Worker('../worker.js',{type:'module'});
    let next=0; const pending=new Map();
    worker.onmessage=({data})=>{pending.get(data.id)?.(data);pending.delete(data.id);};
    const call=(op,data={})=>new Promise((resolve,reject)=>{
      const id=++next; const timer=setTimeout(()=>reject(Error('worker timeout')),20000);
      pending.set(id,response=>{clearTimeout(timer);response.ok ? resolve(response.result) : reject(Error(response.error));});
      worker.postMessage({id,op,...data});
    });
    const aff=await (await fetch('../generated/de.aff')).text();
    const dic=await (await fetch('../generated/de.dic')).text();
    const thesaurusText=await (await fetch('../generated/openthesaurus.txt')).text();
    const document=await (await fetch('../fixtures/synthetic.json')).json();
    await call('init',{aff,dic,thesaurusText,thesaurusVersion:'2026-12-13 23:20',
      moduleURL:new URL('../generated/vendor/hunspell/dist/Hunspell.js',location.href).href});
    const initial=await call('check',{document,documentId:'synthetic',revision:'1'});
    // All assets are loaded. Subsequent requests must work with fetch disabled.
    // No additional assets should be needed: the harness blocks requests below.
    window.loadedWorker={worker,call,document};
    return {words:initial.issues.map(i=>i.word),initial:initial.stats};
  });
  assert.deepEqual(result.words,['Fehla','geht’s']);
  // Block every HTTP request, including loopback, after initialization. This also
  // covers requests made by the dedicated worker.
  await context.unroute('**/*');
  await context.route('**/*',route=>route.abort());
  const offline = await page.evaluate(async () => {
    const {worker,call,document}=window.loadedWorker;
    const reused=await call('check',{document,documentId:'synthetic',revision:'2'});
    const synonyms=await call('synonyms',{word:'Bank'});
    const matches=await call('search',{document,query:'Straße',options:{kinds:[3]}});
    const plan=await call('plan',{document,query:'Fehla',replacement:'Fehler'});
    await call('enabled',{enabled:false});
    const disabled=await call('check',{document,documentId:'synthetic',revision:'3'});
    const disabledSynonyms=await call('synonyms',{word:'Bank'});
    const disabledSearch=await call('search',{document,query:'Straße'});
    worker.terminate();
    return {reused:reused.stats,hasParkbank:synonyms.groups.some(g=>g.terms.some(t=>t.text==='Parkbank')),
      matchCount:matches.length,editCount:plan.edits.length,disabledCount:disabled.issues.length,
      disabledSynonyms:disabledSynonyms.groups.length,disabledSearch:disabledSearch.length};
  });
  assert.equal(offline.reused.checkedBlocks,0);assert.equal(offline.hasParkbank,true);
  assert.equal(offline.matchCount,1);assert.equal(offline.editCount,1);assert.equal(offline.disabledCount,0);
  assert.equal(offline.disabledSynonyms,0);assert.equal(offline.disabledSearch,0);
  assert.equal(external.length,0);
  console.log(JSON.stringify({browser:'chromium',worker:true,offline:true,externalRequests:external.length,...result,...offline},null,2));
} finally { await browser?.close(); await new Promise(resolve=>server.close(resolve)); }
