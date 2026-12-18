// Reuse only the completed, unchanged Audit33 Windows qualification and images.
import {execFileSync} from 'node:child_process';
const repo='StromschlagProductions/Stromscript',run='50264654851',head='ba54b1fb43cc76f1b398f220cca8520acfd6643b';
const api=p=>JSON.parse(execFileSync('gh',['api',`repos/${repo}/${p}`],{encoding:'utf8'}));
if(api(`actions/runs/${run}`).head_sha!==head)throw Error('Wrong native qualifier');
for(const file of ['web/tests/file-menu.spec.ts','web/tests/helpers/native-app.ts','web/tests/helpers/native-input.ts','web/tests/native-long-repeat.spec.ts','web/tests/b17-paced-input.spec.ts','web/tests/output-concurrency.spec.ts','web/tests/helpers/perf-test.ts','web/tests/writing-performance063.spec.ts','ci/performance/budget.mjs','web/playwright.tauri.config.ts','web/tests/tauri-sharpness.spec.ts','web/tests/helpers/sharpness.ts','ci/performance/budgets.json'])execFileSync('git',['diff','--exit-code',head,'HEAD','--',file]);
const steps=['Verify the original archive and extract afresh','Actual extracted portable start without developer tools','Required K1 Windows glyph smoothing before clicks and after project tabs','Original visible DOM, fonts and same-snapshot independent PDFs','Current Story Room, model comparison, files and OAuth configuration','Fixed-cadence PDF concurrency and independent sustained deletion','Same strict sustained deletion in the real maximized foreground window','Repeated large-project sessions release resources','All six offered zooms, original shared budgets'];
for(let n=0;;n++){
 const jobs=api(`actions/runs/${run}/jobs?per_page=100`).jobs,w=jobs.find(j=>j.name==='windows'),images=jobs.find(j=>j.name==='audit33-visual-evidence');
 if(w?.status==='completed'){
  if(w.conclusion!=='success')throw Error('Native qualification failed; cannot reuse');
  for(const name of steps)if(!w.steps.some(s=>s.name===name&&s.conclusion==='success'))throw Error('Missing native gate: '+name);
  if(images?.status==='completed'){
   if(images.conclusion!=='success')throw Error('Native image proof failed');
   console.log(JSON.stringify({nativeQualificationRun:run,nativeTools:head,allRequiredWindowsGates:true,originalPackageUnchanged:true,actualImagesVerified:true}));break;
  }
 }
 if(n>=60)throw Error('Native qualification did not complete');
 console.log('Awaiting the independently running native qualification; no rebuild or waived gate.');await new Promise(r=>setTimeout(r,20000));
}
