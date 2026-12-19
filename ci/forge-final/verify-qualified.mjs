// Bounded continuation of one immutable product, never a new application build.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
const repo='StromschlagProductions/Stromscript',source='e1b24a137ea317668294bfd3a1659a01e05b9d7e',run=50455677446;
assert.equal(process.env.STROM_SOURCE_RUN,String(run));
const api=p=>JSON.parse(execFileSync('gh',['api',`repos/${repo}/${p}`],{encoding:'utf8'}));
const original=api(`actions/runs/${run}`);
assert.equal(original.head_sha,source);assert.equal(original.head_branch,'feature/web-workplace-publication');
assert.equal(original.path,'.github/workflows/web-pages.yml');assert.equal(original.status,'completed');
execFileSync('git',['merge-base','--is-ancestor',source,'HEAD']);
const allowed=new Set(['web/tests/workplace-packaged.spec.ts','.github/workflows/web-pages.yml','.github/workflows/qualify-forge-built.yml','ci/forge-final/verify-qualified.mjs','docs/RESULT_STORY_FORGE_GESAMT.md','docs/BACKLOG.md']);
for(const file of execFileSync('git',['diff','--name-only',source,'HEAD'],{encoding:'utf8'}).trim().split('\n').filter(Boolean))assert(allowed.has(file),'Product, font, budget or measurement instrument changed: '+file);
const jobs=api(`actions/runs/${run}/jobs?per_page=100`).jobs;
for(const name of ['windows-publication','windows-all-zooms','audit33-visual-evidence'])assert.equal(jobs.find(j=>j.name===name)?.conclusion,'success',name);
const build=jobs.find(j=>j.name==='build');assert(build);
assert.deepEqual(build.steps.filter(s=>s.conclusion==='failure').map(s=>s.name),['Prepare and test compatible fallback before switching']);
for(const name of ['Configure packaged Google Picker','Run npm run build','Actual built first-reload paper, both engines, 125 and 150 percent','Run npm test -- --workers=1 --reporter=line,github','Built offline package in Chromium and WebKit','Integrated PR38 navigation in the actual built offline Web package','Integrated PR41 phase band and growing table in the actual built offline Web package','Integrated PR43/44 fitted timeline, transparent portraits and editable ideas in the built offline package','Record actual long-document keyboard and mouse writing','Evaluate complete measurements against shared budgets'])assert(build.steps.some(s=>s.name===name&&s.conclusion==='success'),'Missing original qualified step: '+name);
const pr=api('actions/runs/50455682021');assert.equal(pr.head_sha,source);
for(const job of api('actions/runs/50455682021/jobs?per_page=100').jobs)assert.equal(job.conclusion,'success',job.name);
if(process.argv.includes('--package')){
 const info=JSON.parse(readFileSync('web/dist/build-info.json','utf8'));assert.equal(info.sourceCommit,source);assert.equal(info.mode,'production');
 execFileSync(process.execPath,['ci/workplace/audit.mjs','web/dist'],{stdio:'inherit'});
}
console.log(JSON.stringify({productSource:source,sourceRun:run,qualificationTools:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),applicationAndBudgetsAndMeasurementProtocolUnchanged:true,previousNativeAndBrowserAndOfflineAndWritingStepsVerified:true}));
