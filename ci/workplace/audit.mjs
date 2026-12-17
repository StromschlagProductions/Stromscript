import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const root=resolve(process.argv[2]||'web/dist');
const sw=readFileSync(resolve(root,'sw.js'),'utf8');
const entries=JSON.parse(sw.match(/ENTRIES=(\[[\s\S]*?\]);/)[1]);
for(const [url,hash]of entries){
  assert.ok(url.startsWith('/Stromscript/')&&!url.includes('..'));
  assert.equal(createHash('sha256').update(readFileSync(resolve(root,url.slice(13)||'index.html'))).digest('hex'),hash,url);
}
assert.ok(!/self\.skipWaiting\(/.test(sw),'Updates must not take over a live editor');
assert.ok(!/caches\.match\(/.test(sw),'No cross-build cache lookup');
const info=JSON.parse(readFileSync(resolve(root,'build-info.json'),'utf8'));
assert.match(info.sourceCommit,/^[a-f0-9]{40}$/);assert.ok(existsSync(resolve(root,info.entry.slice(13))));
assert.ok(entries.some(([url])=>/runtime-worker-/.test(url)));
assert.ok(entries.some(([url])=>/output-worker-/.test(url)));
for(const font of ['Regular','Bold','Italic','BoldItalic'])assert.ok(entries.some(([url])=>url.endsWith('CourierPrime-'+font+'.ttf')));
assert.ok(!entries.some(([url])=>/oauth.*\.json|credentials|client_secret|\.stromscript/i.test(url)));
const report={...info,verifiedFiles:entries.length,integrity:true,waitingUpdates:true,publicDeployment:false};
if(process.argv[3])writeFileSync(process.argv[3],JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report));
