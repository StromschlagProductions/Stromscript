// Development/evaluation CLI only. Browser/Tauri use the same pure ES modules without Node.
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {createHash} from 'node:crypto';
import {compareRuntimeModels,compareProductionDataset} from './comparison.js';
import {fitRuntimeParameters} from './calibration.js';
import {analysisSnapshot} from '../worker-client.js';
import {analyze} from '../index.js';
const args=process.argv.slice(2),command=args.shift(),input=args.shift();
function option(flag){const at=args.indexOf(flag);if(at<0)return undefined;const value=args[at+1];if(value===undefined||value.startsWith('--'))throw Error('Missing option value');args.splice(at,2);return value;}
try{
 const output=option('--out'),profile=option('--profile'),sampleString=option('--samples');
 if(args.length||!['compare','evaluate','fit','pack','prepare'].includes(command)||!input)throw Error('Usage: cli.mjs compare SCRIPT | evaluate/fit/pack/prepare MANIFEST [--profile PROFILE] [--samples N] [--out PRIVATE_FILE]');
 const loadedProfile=profile?JSON.parse(readFileSync(profile,'utf8')):undefined;
 const parameters=loadedProfile?.parameters??loadedProfile;
 const samples=sampleString===undefined?undefined:Number(sampleString);
 const candidate={...(parameters?{parameters}:{}),...(samples===undefined?{}:{samples})};
 let result;
 if(command==='compare'){
  const bytes=readFileSync(input);result={sourceRevision:createHash('sha256').update(bytes).digest('hex'),...compareRuntimeModels(JSON.parse(bytes),{candidate})};
 }else{
  const manifest=JSON.parse(readFileSync(input,'utf8')),records=new Map();
  const documents=manifest.documents.map(item=>{
   if(!item.file)throw Error('CLI manifests require a local file per production');
   const bytes=readFileSync(resolve(dirname(resolve(input)),item.file)),revision=createHash('sha256').update(bytes).digest('hex');
   if(item.revision&&item.revision!==revision)throw Error('Script revision mismatch');
   const key=JSON.stringify([item.productionId,item.cutId]);if(records.has(key))throw Error('Ambiguous production/cut identity');records.set(key,revision);
   return {productionId:item.productionId,cutId:item.cutId,revision,file:item.file,document:analysisSnapshot(JSON.parse(bytes))};
  });
  const references=(manifest.references||[]).map(ref=>({...ref,revision:ref.revision==='$script'?records.get(JSON.stringify([ref.productionId,ref.cutId])):ref.revision}));
  const dataset={documents,references};
  if(command==='prepare'){
   const blank=[];
   for(const record of documents){
    const source=manifest.documents.find(d=>d.productionId===record.productionId&&d.cutId===record.cutId),timeline=analyze(record.document);
    const identity={schemaVersion:1,productionId:record.productionId,revision:record.revision,cutId:record.cutId,split:source.split||'train'};
    const measurement={status:'unmeasured',definition:'FILL FROM MATCHING FINISHED AUDIO CUT',startSeconds:null,endSeconds:null,toleranceSeconds:null};
    for(const [sceneIndex,scene]of timeline.scenes.entries())blank.push({...identity,scope:'scene',sceneId:scene.id,sceneIndex,actualSeconds:null,measurement:{...measurement}});
    blank.push({...identity,scope:'production',actualSeconds:null,measurement:{...measurement}});
   }
   result={schemaVersion:1,documents,references:blank,reportedTotals:manifest.reportedTotals||[],notice:'UNMEASURED template. Reported approximate totals are not training values. Keep this file private: it contains script text.'};
  }else if(command==='pack'){compareProductionDataset(dataset,{candidate:{...candidate,samples:8}});result=dataset;}
  else result=command==='fit'?fitRuntimeParameters(dataset,{parameters,...(samples===undefined?{}:{samples})}):compareProductionDataset(dataset,{candidate});
 }
 const json=JSON.stringify(result,null,2)+'\n';
 if(output)writeFileSync(output,json,{mode:0o600,flag:'wx'});else process.stdout.write(json);
}catch(error){
 // No source text, file contents, or private paths in error output.
 process.stderr.write('Local runtime analysis failed: '+(error instanceof SyntaxError?'invalid JSON':error.code==='ENOENT'?'input file unavailable':error.code==='EEXIST'?'output already exists':error instanceof TypeError||error instanceof RangeError?'invalid data or model options':'invalid command, identity or input')+'.\n');process.exitCode=1;
}
