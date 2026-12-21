// Bounded continuation of one failed publication. Never rebuild its program.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync,appendFileSync,readdirSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {createHash} from 'node:crypto';
const source='c0ded29b4918a1f6847991e91d065b67b17dcda4',run='50824184870';
const entry='/Stromscript/assets/main-DHygVDe8.js';
const previous='facb6abb134fee0463d95d17b604fc3d31b03e20';
const previousEntry='/Stromscript/assets/main-DmPhdMUc.js';
const repo='StromschlagProductions/Stromscript';
const phase=process.argv[2]||'source';
const json=path=>JSON.parse(readFileSync(path,'utf8'));
const git=args=>execFileSync('git',args,{encoding:'utf8'}).trim();
const api=path=>JSON.parse(execFileSync('gh',['api',`repos/${repo}/${path}`],{encoding:'utf8'}));
const save=(path,data)=>writeFileSync(path,JSON.stringify(data,null,2)+'\n');
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const files=root=>{
  const result={};
  function walk(folder,prefix=''){for(const item of readdirSync(folder,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name))){const name=prefix+item.name;assert(!item.isSymbolicLink(),'No package symlinks');if(item.isDirectory())walk(join(folder,item.name),name+'/');else result[name]=sha(readFileSync(join(folder,item.name)));}}
  walk(root);return result;
};
if(phase==='source'){
  assert.equal(process.env.GITHUB_REPOSITORY,repo);
  assert.equal(process.env.GITHUB_EVENT_NAME,'workflow_dispatch');
  assert.equal(process.env.GITHUB_REF,'refs/heads/feature/web-workplace-publication');
  const inputs=json(process.env.GITHUB_EVENT_PATH).inputs;
  assert.equal(inputs.finish_from_run,run);assert(!inputs.restore_from_run&&!inputs.diagnostic_run);assert.equal(String(inputs.qa_only),'false');
  const prior=api(`actions/runs/${run}/attempts/1`);
  assert.equal(prior.head_sha,source);assert.equal(prior.head_branch,'feature/web-workplace-publication');assert.equal(prior.path,'.github/workflows/web-pages.yml');
  assert.equal(prior.event,'push');assert.equal(prior.status,'completed');assert.equal(prior.conclusion,'failure');
  const jobs=api(`actions/runs/${run}/attempts/1/jobs?per_page=100`).jobs;
  const build=jobs.find(j=>j.id===156854266471&&j.name==='build');assert(build);assert.equal(build.conclusion,'failure');
  const steps=build.steps.filter(s=>s.number<=42);assert.equal(steps.length,42);
  for(let n=1;n<=39;n++)assert.equal(steps.find(s=>s.number===n)?.conclusion,'success','Original gate '+n);
  const failed=steps.filter(s=>s.conclusion==='failure');assert.equal(failed.length,1);
  assert.equal(failed[0].number,40);assert.equal(failed[0].name,'Prepare and test compatible fallback before switching');
  for(const name of ['browser-all-zooms','deploy','verify-public','restore','diagnose'])assert.equal(jobs.find(j=>j.name===name)?.conclusion,'skipped',name);
  assert.equal(steps.find(s=>s.number===41)?.conclusion,'skipped');assert.equal(steps.find(s=>s.number===42)?.conclusion,'skipped');
  git(['merge-base','--is-ancestor',source,'HEAD']);
  const changed=git(['diff','--name-only',source,'HEAD']).split('\n').filter(Boolean);
  const allowed=new Set(['web/tests/workplace-packaged.spec.ts','ci/menu-intro/finish-publication.mjs','.github/workflows/web-pages.yml']);
  assert(changed.length===3&&changed.every(p=>allowed.has(p)),'Only the recovery test and bounded orchestration may differ');
  assert.equal(git(['diff','--name-only']),'');assert.equal(git(['diff','--cached','--name-only']),'');
  const artifacts=api(`actions/runs/${run}/artifacts?per_page=100`).artifacts;
  const pins=[['STROMSCRIPT-Current-Web-Package',17446982737,'sha256:14905513397678add017557d8adacdb9c12853b012883376d60216459328f1b6'],['STROMSCRIPT-Previous-Web-Before-Paper-Fix',17446897927,'sha256:20a03ee7c6681cc39c4896cebd25eb279ef80d91064c47071336d544d274765b']];
  for(const[name,id,digest]of pins){const matches=artifacts.filter(a=>a.name===name);assert.equal(matches.length,1);const a=matches[0];assert.equal(a.id,id);assert.equal(a.digest,digest);assert.equal(a.expired,false);assert.equal(a.workflow_run.head_sha,source);}
  const response=await fetch('https://larseickstaedt.de/Stromscript/build-info.json',{cache:'no-store',signal:AbortSignal.timeout(60000)});assert(response.ok);const publicInfo=await response.json();
  assert.equal(publicInfo.sourceCommit,previous);assert.equal(publicInfo.entry,previousEntry);assert.equal(publicInfo.mode,'production');
  const proof={programSource:source,sourceRun:run,sourceAttempt:1,qualificationTools:git(['rev-parse','HEAD']),changedFiles:changed,originalSuccessfulSteps:steps.filter(s=>s.number<=39),artifactPins:pins,previousPublic:publicInfo,noOriginalDeployment:true};
  save('continuation-proof.json',proof);console.log(JSON.stringify(proof));
}else if(phase==='package'||phase==='after'){
  const proof=json('continuation-proof.json');assert.equal(proof.programSource,source);assert.equal(proof.qualificationTools,git(['rev-parse','HEAD']));
  const roots=[['program',resolve('web/dist'),source,entry,87],['previous',resolve(process.env.RUNNER_TEMP,'paper-previous-web'),previous,previousEntry,83]];
  const snapshot={};
  for(const[name,root,expectedSource,expectedEntry,count]of roots){
    const info=json(join(root,'build-info.json'));assert.equal(info.sourceCommit,expectedSource);assert.equal(info.entry,expectedEntry);assert.equal(info.mode,'production');
    const audit=JSON.parse(execFileSync(process.execPath,['ci/workplace/audit.mjs',root],{encoding:'utf8'}));assert.equal(audit.verifiedFiles,count);
    snapshot[name]=files(root);
  }
  if(phase==='package'){
    const captured=json(resolve(process.env.RUNNER_TEMP,'paper-previous-web/public-source.json'));assert.equal(captured.url,'https://larseickstaedt.de/Stromscript/');
    for(const item of captured.entries){assert(item.path.startsWith('/Stromscript/')&&!item.path.includes('..'));assert.equal(snapshot.previous[item.path.slice(13)||'index.html'],item.sha256);}
    save('continuation-package-proof.json',{programSource:source,entry,files:snapshot});
    appendFileSync(process.env.GITHUB_OUTPUT,`source=${source}\nentry=${entry}\n`);
  }else{
    assert.deepEqual(snapshot,json('continuation-package-proof.json').files,'Original program and previous public bytes must remain unchanged');
    save('continuation-after-fallback.json',{programSource:source,entry,unchangedProgramAndPrevious:true,verifiedAt:new Date().toISOString()});
  }
  console.log(JSON.stringify({phase,programSource:source,entry,programFiles:Object.keys(snapshot.program).length,previousFiles:Object.keys(snapshot.previous).length,unchangedProgram:true}));
}else throw Error('Unknown continuation phase');
