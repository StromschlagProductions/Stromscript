// Resume the immutable product, never replace successful checks with a newer build.
import {execFileSync} from 'node:child_process';
import {readFileSync,appendFileSync} from 'node:fs';
const repo='StromschlagProductions/Stromscript',run=String(process.env.STROM_SOURCE_RUN),source='b995f90f18c0501fddbfafcbd14516e8a39841d2';
if(run!=='50156811482')throw Error('This bounded continuation is only for the recorded immutable common product');
const api=path=>JSON.parse(execFileSync('gh',['api',`repos/${repo}/${path}`],{encoding:'utf8'}));
const original=api(`actions/runs/${run}`);
if(original.head_sha!==source||original.head_branch!=='feature/web-workplace-publication'||original.path!=='.github/workflows/web-pages.yml')throw Error('Wrong source publication');
execFileSync('git',['merge-base','--is-ancestor',source,'HEAD']);
const allowed=/^(docs\/|\.github\/workflows\/|ci\/current-display\/|web\/scripts\/check-public\.mjs$|web\/tests\/writing-performance063\.spec\.ts$|web\/tests\/helpers\/(native-input\.ts|native-app\.ts|paced-native-worker\.mjs)$)/;
for(const file of execFileSync('git',['diff','--name-only',source,'HEAD'],{encoding:'utf8'}).trim().split('\n').filter(Boolean))if(!allowed.test(file))throw Error('Product or budget changed after qualification: '+file);
const jobs=api(`actions/runs/${run}/jobs?per_page=100`).jobs,win=jobs.find(j=>j.name==='windows-publication');
for(const name of ['Build current common editor and bounded desktop services','Package current product without Qt or drawing service','Actual extracted portable start without developer tools','Original visible DOM, fonts and same-snapshot independent PDFs','Current Story Room, model comparison, files and OAuth configuration'])
 if(!win?.steps.some(s=>s.name===name&&s.conclusion==='success'))throw Error('Missing previous Windows proof: '+name);
if(process.argv.includes('--web')){
 const required=['build'];
 for(let attempt=0;;attempt++){
  const current=api(`actions/runs/${run}/jobs?per_page=100`).jobs;
  const pending=required.filter(name=>current.find(j=>j.name===name)?.status!=='completed');
  for(const name of required){const j=current.find(j=>j.name===name);if(j?.status==='completed'&&j.conclusion!=='success')throw Error('Original Web qualification failed: '+name);}
  if(!pending.length)break;if(attempt>=60)throw Error('Original Web qualification did not finish');
  console.log('Awaiting original Web proof: '+pending.join(', '));await new Promise(resolve=>setTimeout(resolve,20000));
 }
}
if(process.env.GITHUB_OUTPUT)appendFileSync(process.env.GITHUB_OUTPUT,`source=${source}\nrun=${run}\n`);
console.log(JSON.stringify({productSource:source,qualificationTools:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),sourceRun:run,previousWindowsCoreVerified:true,productAndBudgetsUnchanged:true}));

if(process.argv.includes('--native')){
 const nativeRun='50162116167',nativeHead='bb9e31bf7d7841c58e6bba7323edf33a82857742';
 const previous=api(`actions/runs/${nativeRun}`);if(previous.head_sha!==nativeHead)throw Error('Wrong native qualification source');
 for(const file of ['web/tests/helpers/native-input.ts','web/tests/helpers/native-app.ts','web/tests/helpers/paced-native-worker.mjs'])
  if(execFileSync('git',['show',nativeHead+':'+file],{encoding:'utf8'})!==readFileSync(file,'utf8'))throw Error('Qualified native instrument changed');
 for(let n=0;;n++){
  const job=api(`actions/runs/${nativeRun}/jobs?per_page=100`).jobs.find(j=>j.name==='resume / windows');
  if(job?.status==='completed'){
   if(job.conclusion!=='success')throw Error('Previous immutable native qualification failed');
   for(const name of ['Independent prepared controller, same fixed input and application limits','Remaining repeated large-project resource qualification','Every offered zoom against unchanged shared budgets'])
    if(!job.steps.some(s=>s.name===name&&s.conclusion==='success'))throw Error('Missing resumed native proof: '+name);
   console.log('Unchanged native product and accurate-controller qualification verified: '+nativeRun);break;
  }
  if(n>=60)throw Error('Native qualification did not finish');await new Promise(resolve=>setTimeout(resolve,20000));
 }
}

if(process.argv.includes('--browser')){
 const browserRun='50163836878',browserHead='39501a1815bb61154d6106bd39b705a2dca2acfa';
 const previous=api(`actions/runs/${browserRun}`);if(previous.head_sha!==browserHead)throw Error('Wrong built-browser qualification source');
 for(const file of ['web/tests/writing-performance063.spec.ts','web/tests/helpers/perf-test.ts'])
  if(execFileSync('git',['show',browserHead+':'+file],{encoding:'utf8'})!==readFileSync(file,'utf8'))throw Error('Qualified built-browser instrument changed');
 const job=api(`actions/runs/${browserRun}/jobs?per_page=100`).jobs.find(j=>j.name==='resume / browser');
 if(job?.conclusion!=='success'||!job.steps.some(s=>s.name==='Built shared Save commands and original writing budgets at both working zooms'&&s.conclusion==='success'))throw Error('Built browser writing is not qualified');
 console.log('Unchanged built browser qualification and four independently re-evaluated zooms verified: '+browserRun);
}

if(process.argv.includes('--public')){
 const publicRun='50164649515',publicHead='19e3933b1a13218ec45e3a8ffe59fb5706e8a22a';
 if(api(`actions/runs/${publicRun}`).head_sha!==publicHead)throw Error('Wrong public proof source');
 const job=api(`actions/runs/${publicRun}/jobs?per_page=100`).jobs.find(j=>j.name==='resume / verify-and-release');
 for(const name of ['Actual public source, assets, writing, offline, models and PDFs','Actual public initial paper and complete menu paths, both engines'])
  if(!job?.steps.some(s=>s.name===name&&s.conclusion==='success'))throw Error('Missing completed public proof: '+name);
 const response=await fetch('https://larseickstaedt.de/Stromscript/build-info.json',{headers:{'Cache-Control':'no-cache'}});
 if(!response.ok)throw Error('Public source is unreachable');const current=await response.json();
 if(current.sourceCommit!==source||current.mode!=='production')throw Error('Public source changed since its completed qualification');
 console.log('Published Web identity and completed independent public proof verified: '+publicRun);
}
