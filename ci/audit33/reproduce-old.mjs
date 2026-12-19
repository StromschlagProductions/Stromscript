// Re-run Claude's unchanged A1/A1b/A2 on the unchanged published product.
// A successful command means six expected assertion failures, never a green
// product qualification. The temporary worktree stays available for inspection.
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, copyFileSync, readFileSync, writeFileSync, openSync, closeSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
const root=fileURLToPath(new URL('../..',import.meta.url));
const output=resolve(process.env.AUDIT33_RED_ROOT??join(tmpdir(),'stromscript-audit33-red'));
mkdirSync(output,{recursive:true});
const old=mkdtempSync(join(output,'old-')), base='b995f90f18c0501fddbfafcbd14516e8a39841d2';
const run=(command,args,cwd=root)=>execFileSync(command,args,{cwd,stdio:'inherit'});
run('git',['worktree','add','--detach',old,base]);
for(const [source,target] of [['a1-role-collision.spec.ts','audit33-red-a1.spec.ts'],['a2-reimport-normalize.spec.ts','audit33-red-a2.spec.ts']])
  copyFileSync(join(root,'ci/audit33/repro',source),join(old,'web/tests',target));
copyFileSync(join(root,'ci/audit33/repro/playwright.config.ts'),join(old,'web/playwright.audit33-red.config.ts'));
run('npm',['ci'],join(old,'web'));
run('git',['diff','--exit-code',base,'--','web/src','shared','desktop-tauri'],old);
const log=join(output,'old-report.json'), descriptor=openSync(log,'w');
const result=spawnSync(join(old,'web/node_modules/.bin/playwright'),['test','-c','playwright.audit33-red.config.ts','--reporter=json',`--output=${join(output,'results')}`],{
  cwd:join(old,'web'),env:process.env,stdio:['ignore',descriptor,'inherit'],timeout:600000,
});closeSync(descriptor);
if(result.error)throw result.error;
const report=JSON.parse(readFileSync(log,'utf8'));
const tests=[];function collect(suites){for(const suite of suites??[]){for(const spec of suite.specs??[])for(const test of spec.tests??[])tests.push({title:spec.title,project:test.projectName,results:test.results});collect(suite.suites);}}collect(report.suites);
if(result.status!==1||report.errors.length||report.stats.unexpected!==6||report.stats.expected||report.stats.skipped||report.stats.flaky||tests.length!==6)
  throw Error('Expected exactly six old-product assertion failures; inspect '+log);
for(const test of tests){
  const r=test.results.at(-1), message=r.error?.message??'';
  if(r.status!=='failed'||!message.includes('Expected:')||!message.includes('Received:')||!['chromium','webkit'].includes(test.project))throw Error('Not the expected assertion: '+test.title);
}
const evidence={base,audit:'185e578bb6ca81553c88b0b79e8d66d06712f76a',productUnmodified:true,expectedFailures:6,
  tests:tests.map(t=>({title:t.title,project:t.project,status:t.results.at(-1).status})),
  reproductions:Object.fromEntries(['a1-role-collision.spec.ts','a2-reimport-normalize.spec.ts'].map(name=>[name,createHash('sha256').update(readFileSync(join(root,'ci/audit33/repro',name))).digest('hex')]))};
writeFileSync(join(output,'red-evidence.json'),JSON.stringify(evidence,null,2)+'\n');
console.log(JSON.stringify(evidence));
