// Publish only selected synthetic screenshots as normal review documentation.
// This branch is evidence, never a build/deployment input. No force pushes.
import {execFileSync} from 'node:child_process';
import {readdirSync,statSync,mkdirSync,copyFileSync,writeFileSync,mkdtempSync} from 'node:fs';
import {join,basename,resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
const root=resolve(process.argv[2]),kind=process.argv[3],source=process.env.GITHUB_SHA,run=process.env.GITHUB_RUN_ID;
if(!['candidates','package'].includes(kind)||!/^[a-f0-9]{40}$/.test(source)||!/^\d+$/.test(run))throw Error('Explicit proof identity required');
const walk=d=>readdirSync(d).flatMap(n=>{const p=join(d,n);return statSync(p).isDirectory()?walk(p):[p];});
const files=walk(root).filter(p=>kind==='candidates'
 ? /[\\/]1-(basis-neu-0-start|ohne-will-change-neu-(0-start|2-klick-absatz4))\.png$/.test(p)
 : /[\\/](1(?:\.25|\.5)?-basis-z(?:125|150)-origin\.json|1-basis-z(125|150)-import-(0-start|2-klick-absatz4|6-returned-tab|7-click-after-tab)\.(png|json)|Forge-[A-Za-z0-9-]+-Windows(?:-OS\.png|-window\.json|\.png)|Windows-Heldenreise-[A-Za-z0-9-]+(?:-OS\.png|-window\.json|\.png)|StoryRoom-[A-Za-z0-9-]+-Windows(?:-OS\.png|-window\.json|\.png)|real-clipboard\.json|process-restart\.json|02-loaded\.png|03-story-room\.png|01-expanded\.png|02-collapsed\.png|0[1-5]-(?:rechts-offen|rechts-geschlossen|beide-geschlossen|schmal|szene-oben)-(?:125|150)-Windows(?:-OS\.png|-window\.json|\.png)|icon-(?:original|from-exe|from-window|actual-dark-caption)\.png)$/.test(p));
if(files.length<3)throw Error('Expected actual synthetic proof images are missing');
const git=(args,cwd)=>execFileSync('git',args,{cwd,encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();
const branch='evidence/audit33-native',dir=mkdtempSync(join(process.env.RUNNER_TEMP,'audit33-proof-git-'));
let base='feebf053f416b92cd19e14f905963f4fac77c62b';
if(git(['ls-remote','--heads','origin',branch])){git(['fetch','origin',branch]);base='FETCH_HEAD';}
git(['worktree','add','-b',branch,dir,base]);
const relative=`docs/audit33-media/${kind}-${run}`,target=join(dir,relative);mkdirSync(target,{recursive:true});
const productSource=kind==='candidates'?'b995f90f18c0501fddbfafcbd14516e8a39841d2':(process.env.STROM_PROOF_PRODUCT_SOURCE??source);
if(!/^[a-f0-9]{40}$/.test(productSource))throw Error('Explicit product source required');
const captureRun=process.env.STROM_PROOF_CAPTURE_RUN??run,captureToolsCommit=process.env.STROM_PROOF_CAPTURE_TOOLS??source;
if(!/^\d+$/.test(captureRun)||!/^[a-f0-9]{40}$/.test(captureToolsCommit))throw Error('Invalid capture provenance');
const manifest={kind,toolsCommit:source,run,captureRun,captureToolsCommit,productSource,cssInjection:kind==='candidates',files:[]};
for(const f of files){const name=basename(f);copyFileSync(f,join(target,name));manifest.files.push({name,sha256:createHash('sha256').update(readFileSync(f)).digest('hex')});}
writeFileSync(join(target,'provenance.json'),JSON.stringify(manifest,null,2));
git(['config','user.name','github-actions[bot]'],dir);git(['config','user.email','41898282+github-actions[bot]@users.noreply.github.com'],dir);
git(['add',relative],dir);git(['commit','-m',`docs: preserve synthetic ${kind} Windows frames from run ${run}`],dir);
git(['push','origin',`HEAD:refs/heads/${branch}`],dir);
console.log(JSON.stringify({branch,commit:git(['rev-parse','HEAD'],dir),path:relative,images:files.length}));
