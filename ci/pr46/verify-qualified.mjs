// Reuse only the exact original product after a proven test-only correction.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
const repo='StromschlagProductions/Stromscript',source='7af744ffa6c6e71c1293b42eb61a71a686d8c1f5',run=50474920590;
assert.equal(process.env.STROM_SOURCE_RUN,String(run));
const api=p=>JSON.parse(execFileSync('gh',['api',`repos/${repo}/${p}`],{encoding:'utf8'}));
const original=api(`actions/runs/${run}`);
assert.equal(original.head_sha,source);assert.equal(original.head_branch,'feature/web-workplace-publication');
assert.equal(original.path,'.github/workflows/web-pages.yml');assert.equal(original.status,'completed');assert.equal(original.conclusion,'failure');
execFileSync('git',['merge-base','--is-ancestor',source,'HEAD']);
const allowed=new Set(['web/tests/dark-shell.spec.ts','.github/workflows/web-pages.yml','.github/workflows/qualify-pr46-built.yml','ci/pr46/verify-qualified.mjs','docs/RESULT_PR46_TECHNICAL_CLOSEOUT.md','docs/BACKLOG.md']);
for(const f of execFileSync('git',['diff','--name-only',source,'HEAD'],{encoding:'utf8'}).trim().split('\n').filter(Boolean))assert(allowed.has(f)||f.startsWith('docs/pr46-closeout-evidence/'),'Product/calibration/font/budget/measurement code changed: '+f);
const jobs=api(`actions/runs/${run}/jobs?per_page=100`).jobs;
for(const name of ['windows-publication','windows-all-zooms','audit33-visual-evidence'])assert.equal(jobs.find(j=>j.name===name)?.conclusion,'success',name);
const build=jobs.find(j=>j.name==='build');assert(build);
assert.deepEqual(build.steps.filter(s=>s.conclusion==='failure').map(s=>s.name),['Run npm test -- --workers=1 --reporter=line,github','Evaluate complete measurements against shared budgets']);
assert.equal(build.steps.find(s=>s.name==='Record actual long-document keyboard and mouse writing')?.conclusion,'skipped','Missing measurement must never be treated as passed');
for(const name of ['Configure packaged Google Picker','Run npm run build','Actual built first-reload paper, both engines, 125 and 150 percent'])assert(build.steps.some(s=>s.name===name&&s.conclusion==='success'),name);
if(process.argv.includes('--package')){
 const info=JSON.parse(readFileSync('web/dist/build-info.json','utf8'));assert.equal(info.sourceCommit,source);assert.equal(info.mode,'production');
 execFileSync(process.execPath,['ci/workplace/audit.mjs','web/dist'],{stdio:'inherit'});
}
console.log(JSON.stringify({productSource:source,sourceRun:run,qualificationTools:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),productAndCalibrationAndBudgetsAndMeasurementProtocolUnchanged:true,previousNativeAndSixZoomQualificationVerified:true,oldWebWriting:'skipped; no valid measurement; must run before publication'}));
