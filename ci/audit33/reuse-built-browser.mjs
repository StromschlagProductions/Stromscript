// All numbers remain unchanged; re-evaluate the exact complete measurements.
import {execFileSync} from 'node:child_process';
import {readdirSync,statSync,readFileSync} from 'node:fs';
import {join} from 'node:path';
const run='50261905248',head='2af6aee84f2c909cf1c841d56a47370262126db1',source='b0d322ccfff87a0e165100b5cfa4740a43be0185',repo='StromschlagProductions/Stromscript';
const api=p=>JSON.parse(execFileSync('gh',['api',`repos/${repo}/${p}`],{encoding:'utf8'}));
if(api(`actions/runs/${run}`).head_sha!==head)throw Error('Wrong built-browser qualifier');
const job=api(`actions/runs/${run}/jobs?per_page=100`).jobs.find(j=>j.name==='browser');
for(const name of ['Run node ci/audit33/reuse-browser.mjs','All six offered browser zooms against original budgets'])if(!job?.steps.some(s=>s.name===name&&s.conclusion==='success'))throw Error('Missing browser gate '+name);
if(job.conclusion!=='success')throw Error('Browser qualification failed');
for(const file of ['web/tests/writing-performance063.spec.ts','web/tests/helpers/perf-test.ts','ci/performance/budgets.json','ci/performance/budget.mjs'])execFileSync('git',['diff','--exit-code',head,'HEAD','--',file]);
const walk=d=>readdirSync(d).flatMap(n=>{const p=join(d,n);return statSync(p).isDirectory()?walk(p):[p];}),files=walk('previous-browser-proof');
for(const zoom of [125,150,100,200,50,75]){const matches=files.filter(p=>p.replaceAll('\\','/').endsWith(`perf-built-${zoom}/measurements.json`));if(matches.length!==1)throw Error('Missing unique zoom '+zoom);const m=JSON.parse(readFileSync(matches[0]));if(m.sourceCommit!==source||m.complete!==true)throw Error('Wrong measured product');execFileSync('node',['ci/performance/budget.mjs','web',matches[0]],{stdio:'inherit'});}
console.log(JSON.stringify({browserRun:run,toolsCommit:head,allSixOriginalBudgetsReevaluated:true,source,measurementsUnchanged:true}));
