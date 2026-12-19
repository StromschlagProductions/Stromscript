// Reuse the completed full browser suite of this exact producer, not a retry.
import {execFileSync} from 'node:child_process';
const run='50270050751',source='b7886dc8c9629599e87e52db0806e1102c84ad76',repo='StromschlagProductions/Stromscript';
const api=p=>JSON.parse(execFileSync('gh',['api',`repos/${repo}/${p}`],{encoding:'utf8'}));
if(api(`actions/runs/${run}`).head_sha!==source)throw Error('Wrong browser source');
const gates={build:['Run npm test -- --workers=1 --reporter=line,github','Built offline package in Chromium and WebKit','Record actual long-document keyboard and mouse writing','Evaluate complete measurements against shared budgets','Prepare and test compatible fallback before switching'],'browser-all-zooms':['Actual built browser input at every offered zoom']};
for(let n=0;;n++){
 const jobs=api(`actions/runs/${run}/jobs?per_page=100`).jobs;
 for(const name of Object.keys(gates)){const j=jobs.find(j=>j.name===name);if(j?.status==='completed'&&j.conclusion!=='success')throw Error('Failed full-browser qualifier: '+name);}
 if(Object.entries(gates).every(([name,steps])=>{const j=jobs.find(j=>j.name===name);return j?.conclusion==='success'&&steps.every(name=>j.steps.some(s=>s.name===name&&s.conclusion==='success'));})){console.log(JSON.stringify({fullBrowserRun:run,source,fullContractsOfflineRollbackAndAllZooms:true}));break;}
 if(n>=90)throw Error('Browser qualification not complete');
 console.log('Awaiting the already running exact browser qualification.');await new Promise(r=>setTimeout(r,10000));
}
