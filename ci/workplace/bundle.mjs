// Static web artifact only; no server or installation requirement for its users.
import {readFileSync,readdirSync,writeFileSync,mkdirSync} from 'node:fs';
import {resolve,relative} from 'node:path';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
const require=createRequire(new URL('../../web/package.json',import.meta.url));
const {zipSync}=require('fflate');
const root=resolve(import.meta.dirname,'../..'),app=resolve(root,'web/dist');
const info=JSON.parse(readFileSync(resolve(app,'build-info.json'),'utf8'));
execFileSync(process.execPath,[resolve(import.meta.dirname,'audit.mjs'),app],{stdio:'inherit'});
const files={};
for(const entry of readdirSync(app,{recursive:true,withFileTypes:true})){
  if(!entry.isFile())continue;
  const path=resolve(entry.parentPath,entry.name);files[relative(app,path).replaceAll('\\','/')]=readFileSync(path);
}
mkdirSync(resolve(root,'dist'),{recursive:true});
const name=`STROMSCRIPT-Web-Workplace-${info.sourceCommit.slice(0,12)}-${info.mode}.zip`;
writeFileSync(resolve(root,'dist',name),zipSync(files,{level:6}));
writeFileSync(resolve(root,'dist/workplace-package.json'),JSON.stringify({...info,artifact:name,files:Object.keys(files).length,publicDeployment:false},null,2)+'\n');
console.log(name);
