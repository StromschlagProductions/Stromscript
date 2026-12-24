import {test,expect} from '@playwright/test';
import {assessRelease,verifyPublishedVersion} from '../scripts/check-product-version.mjs';
import {productLabel} from '../src/product-label.mjs';
import {mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
const pack=(version='0.7.0')=>({version,stromscript:{channel:'DEV'},dependencies:{example:'1'}});
test('functional source and runtime dependencies require a conscious advance, while docs, tests and retries do not',()=>{
 expect(()=>assessRelease(pack(),pack(),['web/src/ideas.ts'])).toThrow('ohne neue');expect(assessRelease(pack(),pack('0.7.1'),['web/src/ideas.ts']).functional).toBe(true);
 for(const paths of [[],['docs/BACKLOG.md'],['web/tests/example.spec.ts'],['docs/hilfe/01-start.md'],['web/src/release-history.json']])expect(assessRelease(pack(),pack(),paths).functional).toBe(false);
 expect(()=>assessRelease(pack(),pack('0.7.1'),['docs/BACKLOG.md'])).toThrow('Dokumentation');expect(()=>assessRelease(pack(),pack('0.6.4'),['web/src/ideas.ts'])).toThrow('fortgeschrieben');
 expect(()=>assessRelease(pack(),{...pack(),dependencies:{example:'2'}},[])).toThrow('ohne neue');expect(()=>assessRelease(pack(),pack('1.0.0'),['web/src/ideas.ts'])).toThrow('kanal');const stable=(v:string)=>({...pack(v),stromscript:{channel:'stable'}});expect(assessRelease(pack(),stable('1.0.0'),['web/src/ideas.ts']).version).toBe('1.0.0');expect(assessRelease(stable('1.0.0'),stable('1.0.1'),['web/src/ideas.ts']).functional).toBe(true);expect(()=>assessRelease(stable('1.0.0'),pack('1.1.0'),['web/src/ideas.ts'])).toThrow('kanal');expect(()=>assessRelease(stable('1.0.0'),stable('1.0.0'),['web/src/ideas.ts'])).toThrow('ohne neue');
 expect([productLabel(pack('0.7.3')),productLabel(stable('1.0.0')),productLabel(stable('1.0.1')),productLabel(stable('1.2.0'))]).toEqual(['0.7.3 DEV','V1.0','V1.0.1','V1.2']);expect(()=>assessRelease(pack(),{...pack('0.8.0'),stromscript:{channel:'stable'}},['web/src/ideas.ts'])).toThrow('kanal');
});
test('real git comparison uses captured public source rather than current branch guesses and validates bundled history',()=>{
 const root=mkdtempSync(join(tmpdir(),'strom-version-'));const git=(...args:string[])=>execFileSync('git',['-C',root,...args],{encoding:'utf8'}).trim();
 const save=(path:string,value:any)=>{mkdirSync(join(root,path,'..'),{recursive:true});writeFileSync(join(root,path),typeof value==='string'?value:JSON.stringify(value));};
 const commit=()=>{git('add','.');git('-c','user.name=Synthetic','-c','user.email=synthetic@example.invalid','commit','-m','synthetic');};
 try{git('init');save('web/package.json',pack('0.6.4'));save('web/src/main.ts','old');commit();const previous=git('rev-parse','HEAD');save('captured/build-info.json',{sourceCommit:previous,productVersion:'0.6.4 DEV'});save('web/package.json',pack());save('web/src/main.ts','changed');save('web/src/release-history.json',[{version:'0.7.0 DEV',date:'2026-12-23',new:['Synthetic'],improved:[],fixed:[]}]);commit();expect(verifyPublishedVersion(join(root,'captured'),root)).toEqual({functional:true,version:'0.7.0'});
  save('web/package.json',pack('0.6.4'));expect(()=>verifyPublishedVersion(join(root,'captured'),root)).toThrow('ohne neue');save('web/package.json',pack());save('web/src/release-history.json',[{version:'0.6.4 DEV'}]);expect(()=>verifyPublishedVersion(join(root,'captured'),root)).toThrow('Änderungseintrag');
 }finally{rmSync(root,{recursive:true,force:true});}
});
