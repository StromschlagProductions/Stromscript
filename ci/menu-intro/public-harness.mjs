// Run the unchanged public data/output acceptance against the actual built
// production bundle before deployment. Only real Google configuration checks
// use the existing explicitly loopback-only exception; public HTTPS never does.
import {spawn} from 'node:child_process';
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {strict as assert} from 'node:assert';
const root=resolve(import.meta.dirname,'../..');
assert(process.env.STROM_EXPECTED_COMMIT,'Explicit expected source required');
const build=JSON.parse(await readFile(resolve(root,'web/dist/build-info.json'),'utf8'));
assert.equal(build.sourceCommit,process.env.STROM_EXPECTED_COMMIT);assert.equal(build.mode,'production');
const server=spawn(process.execPath,[resolve(root,'ci/workplace/serve.mjs')],{
 cwd:root,env:{...process.env,PORT:'4198',HOST:'127.0.0.1',STROM_WEB_ROOT:resolve(root,'web/dist')},stdio:['ignore','pipe','inherit'],
});
try{
 await new Promise((ok,no)=>{server.stdout.once('data',ok);server.once('error',no);server.once('exit',()=>no(Error('Owned built server stopped')));});
 const client=spawn(process.execPath,[resolve(root,'web/scripts/check-public.mjs')],{
  cwd:resolve(root,'web'),env:{...process.env,STROM_PUBLIC_URL:'http://127.0.0.1:4198/Stromscript/',STROM_PUBLIC_LOCAL_PROBE:'1',STROM_PUBLIC_OUTPUT:'test-results/menu-public-harness'},stdio:'inherit',
 });
 await new Promise((ok,no)=>{client.once('error',no);client.once('exit',(code,signal)=>code===0?ok():no(Error(`Public acceptance client failed: ${code??signal}`)));});
}finally{server.kill();}
