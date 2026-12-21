// Build the frozen previous-public reader with current UUID compatibility.
// Same production configuration; exact reader commit, no unrecorded patch.
import {execFileSync} from 'node:child_process';
import {resolve} from 'node:path';
import {cpSync,writeFileSync,mkdirSync} from 'node:fs';
const root=resolve(import.meta.dirname,'../..');
const source='f5fcef7728d0ed0a8865e614e0cfd236de7f93f1';
const scratch=resolve(process.env.RUNNER_TEMP||root+'/work','stromscript-compatible-rollback');
const output=resolve(root,'rollback-proof');
if(!process.env.STROMSCRIPT_DRIVE_CONFIG)throw Error('Production configuration is required');
const run=(cmd,args,opts={})=>execFileSync(cmd,args,{cwd:root,stdio:'inherit',...opts});
run('git',['fetch','origin',source]);run('git',['worktree','add','--detach',scratch,source]);
// The frozen reader has its own byte-pinned renderer patch. Sharing the current
// node_modules would give its prebuild a different patch and could also mutate
// the already-qualified current package's dependencies. Install its exact lock.
run('npm',['ci'],{cwd:resolve(scratch,'web')});
run('npm',['run','build'],{cwd:resolve(scratch,'web'),env:{...process.env,GITHUB_SHA:source,VITE_WORKPLACE_PREVIEW:'0'}});
mkdirSync(output,{recursive:true});cpSync(resolve(scratch,'web/dist'),resolve(output,'site'),{recursive:true});
run(process.execPath,[resolve(root,'ci/workplace/audit.mjs'),resolve(output,'site'),resolve(output,'audit.json')]);
writeFileSync(resolve(output,'source.txt'),source+'\n');
// Actual current -> fallback lifecycle, including durable text and held upload.
run('npx',['playwright','test','-c','playwright.workplace.config.ts','--project=chromium','--grep','built package:|public old program:','--reporter=line,github'],{cwd:resolve(root,'web'),env:{...process.env,STROM_WEB_ROOT:resolve(output,'site'),STROM_UPDATE_FROM:resolve(root,'web/dist')}});
console.log('Compatible fallback built and lifecycle tested before deployment.');
