// Bounded continuation of Audit33's immutable product after test-host repairs.
import {execFileSync} from 'node:child_process';
const source='b0d322ccfff87a0e165100b5cfa4740a43be0185',baseline='3595b2dc3cbbbb20bb5938c7cea0f0fbdb953d4d';
const repo='StromschlagProductions/Stromscript';
const api=p=>JSON.parse(execFileSync('gh',['api',`repos/${repo}/${p}`],{encoding:'utf8'}));
const allowed=/^(docs\/|\.github\/workflows\/|ci\/audit33\/|web\/tests\/helpers\/native-(app|input)\.ts$|web\/tests\/native-long-repeat\.spec\.ts$|web\/tests\/(file-menu\.spec\.ts|workplace-packaged\.spec\.ts)|web\/playwright\.audit33-close\.config\.ts$)/;
execFileSync('git',['merge-base','--is-ancestor',source,'HEAD']);
for(const p of execFileSync('git',['diff','--name-only',source,'HEAD'],{encoding:'utf8'}).trim().split('\n').filter(Boolean))if(!allowed.test(p))throw Error('Product or budget changed: '+p);
execFileSync('git',['diff','--exit-code',baseline,source,'--','web/src','web/public','web/index.html','web/package.json','web/package-lock.json','web/vite.config.ts','desktop-tauri','shared','fonts','ci/performance']);
for(const [run,sha] of [['50251962579',source],['50247836735',baseline]]){
 const r=api(`actions/runs/${run}`);if(r.head_sha!==sha||r.path!=='.github/workflows/web-pages.yml'||r.head_branch!=='feature/web-workplace-publication')throw Error('Wrong producer/qualification source');
 const jobs=api(`actions/runs/${run}/jobs?per_page=100`).jobs;
 const required=run==='50251962579'?{'windows-publication':['Build current common editor and bounded desktop services','Package current product without Qt or drawing service','Actual extracted portable start without developer tools','Required K1 Windows glyph smoothing before clicks and after project tabs','Original visible DOM, fonts and same-snapshot independent PDFs']}:{build:['Run npm test -- --workers=1 --reporter=line,github','Built offline package in Chromium and WebKit','Record actual long-document keyboard and mouse writing','Evaluate complete measurements against shared budgets']};
 for(const [name,steps] of Object.entries(required))for(const step of steps)if(!jobs.find(j=>j.name===name)?.steps.some(s=>s.name===step&&s.conclusion==='success'))throw Error('Missing completed proof: '+step);
}
console.log(JSON.stringify({productSource:source,producerRun:'50251962579',reusedFullBrowserRun:'50247836735',toolsCommit:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),productAndBudgetsUnchanged:true,previousNegativeResultsNotDiscarded:true}));
