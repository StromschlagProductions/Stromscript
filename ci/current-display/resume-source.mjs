// Resume the immutable product, never replace successful checks with a newer build.
import {execFileSync} from 'node:child_process';
import {readFileSync,appendFileSync} from 'node:fs';
const repo='StromschlagProductions/Stromscript',run=String(process.env.STROM_SOURCE_RUN),source='b995f90f18c0501fddbfafcbd14516e8a39841d2';
if(run!=='50156811482')throw Error('This bounded continuation is only for the recorded immutable common product');
const api=path=>JSON.parse(execFileSync('gh',['api',`repos/${repo}/${path}`],{encoding:'utf8'}));
const original=api(`actions/runs/${run}`);
if(original.head_sha!==source||original.head_branch!=='feature/web-workplace-publication'||original.path!=='.github/workflows/web-pages.yml')throw Error('Wrong source publication');
execFileSync('git',['merge-base','--is-ancestor',source,'HEAD']);
const allowed=/^(docs\/|\.github\/workflows\/|ci\/current-display\/|web\/tests\/helpers\/(native-input\.ts|native-app\.ts|paced-native-worker\.mjs)$)/;
for(const file of execFileSync('git',['diff','--name-only',source,'HEAD'],{encoding:'utf8'}).trim().split('\n').filter(Boolean))if(!allowed.test(file))throw Error('Product or budget changed after qualification: '+file);
const jobs=api(`actions/runs/${run}/jobs?per_page=100`).jobs,win=jobs.find(j=>j.name==='windows-publication');
for(const name of ['Build current common editor and bounded desktop services','Package current product without Qt or drawing service','Actual extracted portable start without developer tools','Original visible DOM, fonts and same-snapshot independent PDFs','Current Story Room, model comparison, files and OAuth configuration'])
 if(!win?.steps.some(s=>s.name===name&&s.conclusion==='success'))throw Error('Missing previous Windows proof: '+name);
if(process.argv.includes('--web')){
 const required=['build','browser-all-zooms'];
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
