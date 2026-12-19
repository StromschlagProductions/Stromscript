// Reuse only the exact original product after a proven test-only correction.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const repo='StromschlagProductions/Stromscript',source='7af744ffa6c6e71c1293b42eb61a71a686d8c1f5',run=50474920590;
assert.equal(process.env.STROM_SOURCE_RUN,String(run));
const api=p=>JSON.parse(execFileSync('gh',['api',`repos/${repo}/${p}`],{encoding:'utf8'}));
const original=api(`actions/runs/${run}`);
assert.equal(original.head_sha,source);assert.equal(original.head_branch,'feature/web-workplace-publication');
assert.equal(original.path,'.github/workflows/web-pages.yml');assert.equal(original.status,'completed');assert.equal(original.conclusion,'failure');
execFileSync('git',['merge-base','--is-ancestor',source,'HEAD']);
const allowed=new Set(['web/tests/dark-shell.spec.ts','web/tests/save-pending-input.spec.ts','.github/workflows/web-pages.yml','.github/workflows/qualify-pr46-built.yml','ci/pr46/verify-qualified.mjs','docs/RESULT_PR46_TECHNICAL_CLOSEOUT.md','docs/BACKLOG.md']);
for(const f of execFileSync('git',['diff','--name-only',source,'HEAD'],{encoding:'utf8'}).trim().split('\n').filter(Boolean))assert(allowed.has(f)||f.startsWith('docs/pr46-closeout-evidence/'),'Product/calibration/font/budget/measurement code changed: '+f);
const jobs=api(`actions/runs/${run}/jobs?per_page=100`).jobs;
for(const name of ['windows-publication','windows-all-zooms','audit33-visual-evidence'])assert.equal(jobs.find(j=>j.name===name)?.conclusion,'success',name);
const build=jobs.find(j=>j.name==='build');assert(build);
assert.deepEqual(build.steps.filter(s=>s.conclusion==='failure').map(s=>s.name),['Run npm test -- --workers=1 --reporter=line,github','Evaluate complete measurements against shared budgets']);
assert.equal(build.steps.find(s=>s.name==='Record actual long-document keyboard and mouse writing')?.conclusion,'skipped','Missing measurement must never be treated as passed');
for(const name of ['Configure packaged Google Picker','Run npm run build','Actual built first-reload paper, both engines, 125 and 150 percent'])assert(build.steps.some(s=>s.name===name&&s.conclusion==='success'),name);

if(process.env.STROM_WRITING_RUN){
 assert.equal(process.env.STROM_WRITING_RUN,'50480440689');
 const prior=api('actions/runs/50480440689');assert.equal(prior.head_sha,'34c6656f4fc15e91b7fe0c927d1d455fcd8802c1');assert.equal(prior.head_branch,'feature/web-workplace-publication');assert.equal(prior.path,'.github/workflows/web-pages.yml');assert.equal(prior.status,'completed');
 const qualified=api('actions/runs/50480440689/jobs?per_page=100').jobs.find(j=>j.name==='finish-pr46 / browser-all-zooms');assert.equal(qualified?.conclusion,'success');
 for(const name of ['Run the previously skipped full 54-case writing measurement','Evaluate the complete original writing matrix against unchanged budgets','Actual built browser input at every offered zoom'])assert(qualified.steps.some(s=>s.name===name&&s.conclusion==='success'),name);
 const artifacts=api('actions/runs/50480440689/artifacts?per_page=100').artifacts;
 for(const [name,digest]of [['Web-064-writing','sha256:6d8b286f328ff15d4e6cc3bc20d833d631d3c28a21fc99c2566c7e0b38056943'],['STROMSCRIPT-Browser-All-Zooms','sha256:3fcab2693e66611faf78d6a76d637b800ad95fedd2413a7ab1397898bc2ab0f7']])assert(artifacts.some(a=>a.name===name&&a.digest===digest&&!a.expired),'Missing original writing artifact '+name);
 const fingerprints={"docs/pr46-closeout-evidence/browser-original-writing/measurements.json": "40bc3be5bc166de9c4010b3662202813c46a4cabc8a6d599bda095d634244755", "docs/pr46-closeout-evidence/browser-built-writing/perf-built-125/measurements.json": "e43091894de30bcba559629f86c2786c013a3bd186355ca7b9be51639fda6172", "docs/pr46-closeout-evidence/browser-built-writing/perf-built-150/measurements.json": "3b42aeb4521c538017399d55f9dc7fe9c3719e23040cb2069b8606bdc6c63863", "docs/pr46-closeout-evidence/browser-built-writing/perf-built-100/measurements.json": "5268b41711d76a2007cc3e12cde51de3ff22d27cf844d3330219815fb57d557a", "docs/pr46-closeout-evidence/browser-built-writing/perf-built-200/measurements.json": "30d3241dd0fe1742c8b62540219b94f06fec9814c94f2b59d77ea094128b49be", "docs/pr46-closeout-evidence/browser-built-writing/perf-built-50/measurements.json": "b8885dc9a2a42b73088f5cf3e877c4ebf2b95f2b92a778052b044f0144f3358a", "docs/pr46-closeout-evidence/browser-built-writing/perf-built-75/measurements.json": "47688bf7dbcc327f1b3fbcaace9ccc2bece3ac25bbcc49a33b1b88b3f44db5f6"};
 for(const [path,digest]of Object.entries(fingerprints)){
  const bytes=readFileSync(path);assert.equal(createHash('sha256').update(bytes).digest('hex'),digest,path);const data=JSON.parse(bytes);assert.equal(data.sourceCommit,source);assert.equal(data.complete,true);assert.deepEqual(data.protocol,{typedKeys:8,keyIntervalMs:80});
  const full=path.includes('/browser-original-writing/'),expected=full?54:/perf-built-(125|150)\//.test(path)?8:4;assert.equal(data.expectedCases,expected);assert.equal(data.results.length,expected);
  if(!full)assert(data.runtimeEnabled&&data.results.every(r=>r.visiblePlanningIdeas===50&&r.pages===224));
  execFileSync(process.execPath,['ci/performance/budget.mjs','web',path],{encoding:'utf8',env:{...process.env,STROM_PERF_SOURCE:source}});
 }
 console.log('Exact original full 54-case and six-built-zoom writing datasets verified and all original budgets re-evaluated.');
}

if(process.argv.includes('--package')){
 const info=JSON.parse(readFileSync('web/dist/build-info.json','utf8'));assert.equal(info.sourceCommit,source);assert.equal(info.mode,'production');
 execFileSync(process.execPath,['ci/workplace/audit.mjs','web/dist'],{stdio:'inherit'});
}
console.log(JSON.stringify({productSource:source,sourceRun:run,qualificationTools:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),productAndCalibrationAndBudgetsAndMeasurementProtocolUnchanged:true,previousNativeAndSixZoomQualificationVerified:true,originalWebWriting:'skipped; no valid measurement in original run',qualifiedWritingReuse:process.env.STROM_WRITING_RUN||null}));
