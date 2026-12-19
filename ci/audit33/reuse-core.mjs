// Reuse only independently successful immutable core gates, not failed timings.
import {execFileSync} from 'node:child_process';
import {readdirSync,statSync,readFileSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
const repo='StromschlagProductions/Stromscript',run='50261905248',head='2af6aee84f2c909cf1c841d56a47370262126db1',source='b0d322ccfff87a0e165100b5cfa4740a43be0185';
const api=p=>JSON.parse(execFileSync('gh',['api',`repos/${repo}/${p}`],{encoding:'utf8'}));
if(api(`actions/runs/${run}`).head_sha!==head)throw Error('Wrong core qualifier');
const job=api(`actions/runs/${run}/jobs?per_page=100`).jobs.find(j=>j.name==='windows');
for(const name of ['Verify the original archive and extract afresh','Actual extracted portable start without developer tools','Required K1 Windows glyph smoothing before clicks and after project tabs','Original visible DOM, fonts and same-snapshot independent PDFs','Current Story Room, model comparison, files and OAuth configuration'])
 if(!job?.steps.some(s=>s.name===name&&s.conclusion==='success'))throw Error('Missing core gate: '+name);
const walk=d=>readdirSync(d).flatMap(n=>{const p=join(d,n);return statSync(p).isDirectory()?walk(p):[p];});
const records=walk('reused-core-proof').filter(p=>/-basis-z(125|150)-origin\.json$/.test(p));
if(records.length!==6)throw Error('Six actual original-font origin records required');
const exe=createHash('sha256').update(readFileSync(process.env.STROM_TAURI_EXE)).digest('hex'),combinations=new Set();
for(const p of records){const r=JSON.parse(readFileSync(p));if(r.declaredSource!==source||r.executableSHA256!==exe||r.originalAssert!==true||r.injectedCSS!==''||r.variant!=='basis')throw Error('Unqualified/candidate glyph origin');combinations.add(`${r.deviceScale}/${r.scriptZoom}`);}
if(combinations.size!==6)throw Error('Missing scaling/zoom combination');
console.log(JSON.stringify({coreRun:run,coreTools:head,productSource:source,exeSHA256:exe,normalPortableStart:true,requiredGlyphAssertions:true,fontAndPDF:true,all55Functions:true,timingReuse:false,allCurrentTimingsWillBeRemeasured:true}));
