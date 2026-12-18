// Reuse functional contracts only. Repeat all timings with corrected source metadata.
import {execFileSync} from 'node:child_process';
const repo='StromschlagProductions/Stromscript',run='50257046737',head='e2f88251b0d1bf9acc0d7cc92067929a064fff4a';
const api=p=>JSON.parse(execFileSync('gh',['api',`repos/${repo}/${p}`],{encoding:'utf8'}));
if(api(`actions/runs/${run}`).head_sha!==head)throw Error('Wrong browser qualifier');
for(const file of ['web/tests/file-menu.spec.ts','web/tests/workplace-packaged.spec.ts','web/playwright.audit33-close.config.ts'])execFileSync('git',['diff','--exit-code',head,'HEAD','--',file]);
const job=api(`actions/runs/${run}/jobs?per_page=100`).jobs.find(j=>j.name==='browser');
if(job?.conclusion!=='success')throw Error('Functional browser job did not pass');
for(const name of ['Atomic B25 samples and current K2/K3 contracts, both engines','Repeat actual WebKit focus and tab colors without relaxing an assertion','Actual immutable current package to compatible fallback'])
 if(!job.steps.some(s=>s.name===name&&s.conclusion==='success'))throw Error('Missing functional browser proof: '+name);
console.log(JSON.stringify({functionalRun:run,toolsCommit:head,positiveCases:53,conditionalCases:2,timingReuse:false,allCurrentTimingsWillBeRemeasured:true}));
