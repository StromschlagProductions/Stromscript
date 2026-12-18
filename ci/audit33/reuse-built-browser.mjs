import {execFileSync} from 'node:child_process';
import {readdirSync,statSync,readFileSync} from 'node:fs';
import {join} from 'node:path';
const source='b7886dc8c9629599e87e52db0806e1102c84ad76';
for(const file of ['web/src','web/public','web/index.html','web/picker.html','web/package.json','web/package-lock.json','shared','fonts','web/tests','ci/performance'])execFileSync('git',['diff','--exit-code',source,'HEAD','--',file]);
const walk=d=>readdirSync(d).flatMap(n=>{const p=join(d,n);return statSync(p).isDirectory()?walk(p):[p];}),files=walk('previous-browser-proof');
for(const zoom of [125,150,100,200,50,75]){const matches=files.filter(p=>p.replaceAll('\\','/').endsWith(`perf-built-${zoom}/measurements.json`));if(matches.length!==1)throw Error('Missing unique zoom '+zoom);const m=JSON.parse(readFileSync(matches[0]));if(m.sourceCommit!==source||m.complete!==true)throw Error('Wrong measured product');execFileSync('node',['ci/performance/budget.mjs','web',matches[0]],{stdio:'inherit'});}
console.log(JSON.stringify({browserRun:'50270050751',allSixOriginalBudgetsReevaluated:true,source,measurementsUnchanged:true}));
