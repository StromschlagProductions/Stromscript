import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync,spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {syntheticDataset} from '../fixtures/probabilistic-synthetic.js';
const cli=fileURLToPath(new URL('../probabilistic/cli.mjs',import.meta.url));
test('private CLI verifies exact script hashes, packs/evaluates/fits, and refuses to overwrite inputs',()=>{
 const dir=mkdtempSync(join(tmpdir(),'runtime-cli-'));
 try{
  const data=syntheticDataset(),documents=data.documents.map((d,i)=>{const file=`script-${i}.stromscript`;writeFileSync(join(dir,file),JSON.stringify(d.document));return {productionId:d.productionId,cutId:d.cutId,file};});
  const manifest={documents,references:data.references.map(r=>({...r,revision:'$script'}))};writeFileSync(join(dir,'manifest.json'),JSON.stringify(manifest));
  const template=JSON.parse(execFileSync(process.execPath,[cli,'prepare',join(dir,'manifest.json')]));assert.ok(template.references.every(r=>r.actualSeconds===null&&r.measurement.status==='unmeasured'));assert.equal(template.references[0].sceneId,data.references[0].sceneId);
  execFileSync(process.execPath,[cli,'pack',join(dir,'manifest.json'),'--out',join(dir,'packed.json')]);
  const packed=JSON.parse(readFileSync(join(dir,'packed.json')));assert.equal(packed.documents[0].revision,createHash('sha256').update(readFileSync(join(dir,documents[0].file))).digest('hex'));assert.equal(packed.references[0].revision,packed.documents[0].revision);
  const report=JSON.parse(execFileSync(process.execPath,[cli,'evaluate',join(dir,'manifest.json'),'--samples','16']));assert.equal(report.reports.length,3);assert.equal(report.dataKind,'synthetic');
  const profile=JSON.parse(execFileSync(process.execPath,[cli,'fit',join(dir,'manifest.json'),'--samples','16']));assert.equal(profile.status,'fitted');assert.equal(profile.calibrated,false);
  const before=readFileSync(join(dir,documents[0].file),'utf8');const rejected=spawnSync(process.execPath,[cli,'compare',join(dir,documents[0].file),'--out',join(dir,documents[0].file)]);assert.equal(rejected.status,1);assert.equal(readFileSync(join(dir,documents[0].file),'utf8'),before);
  manifest.documents[0].revision='wrong';writeFileSync(join(dir,'manifest.json'),JSON.stringify(manifest));const invalid=spawnSync(process.execPath,[cli,'evaluate',join(dir,'manifest.json')]);assert.equal(invalid.status,1);assert.equal(invalid.stdout.length,0);assert.ok(!invalid.stderr.toString().includes(dir));
 }finally{rmSync(dir,{recursive:true,force:true});}
});
