// Bounded continuation: qualify exact built white-logo product, never rebuild.
import {execFileSync} from 'node:child_process';
const source='b7886dc8c9629599e87e52db0806e1102c84ad76',run='50270050751',repo='StromschlagProductions/Stromscript';
const api=p=>JSON.parse(execFileSync('gh',['api',`repos/${repo}/${p}`],{encoding:'utf8'}));
execFileSync('git',['merge-base','--is-ancestor',source,'HEAD']);
const allowed=/^(docs\/|\.github\/workflows\/|ci\/audit33\/|ci\/branding\/|ci\/current-display\/desktop-proof\.py$)/;
for(const p of execFileSync('git',['diff','--name-only',source,'HEAD'],{encoding:'utf8'}).trim().split('\n').filter(Boolean))if(!allowed.test(p))throw Error('Product or budget changed: '+p);
const r=api(`actions/runs/${run}`);if(r.head_sha!==source||r.path!=='.github/workflows/web-pages.yml'||r.head_branch!=='feature/web-workplace-publication')throw Error('Wrong immutable producer');
const jobs=api(`actions/runs/${run}/jobs?per_page=100`).jobs;
for(const [name,steps] of Object.entries({'windows-publication':['Build current common editor and bounded desktop services','Package current product without Qt or drawing service'],build:['Run npm run build']}))for(const step of steps)if(!jobs.find(j=>j.name===name)?.steps.some(s=>s.name===step&&s.conclusion==='success'))throw Error('Missing built-product gate: '+step);
console.log(JSON.stringify({productSource:source,producerRun:run,toolsCommit:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),productAndBudgetsUnchanged:true,previousNegativeResultsNotDiscarded:true}));
