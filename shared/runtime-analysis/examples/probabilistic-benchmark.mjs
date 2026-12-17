// Reproducible manufactured controls; no real Hörspiel measurements.
import {writeFileSync,readFileSync,mkdirSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {performance} from 'node:perf_hooks';
import {analyzeProbabilistic} from '../probabilistic/model.js';
import {compareProductionDataset} from '../probabilistic/comparison.js';
import {fitRuntimeParameters} from '../probabilistic/calibration.js';
import {linearLognormalMoments,momentMatchedLognormal} from '../probabilistic/algebra.js';
import {random,normal,describe} from '../probabilistic/random.js';
import {syntheticScript,syntheticDataset} from '../fixtures/probabilistic-synthetic.js';
import {countWords} from '../index.js';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'../../..');
const out=resolve(process.argv[2]||'/tmp/stromscript-synthetic-benchmark');mkdirSync(out,{recursive:true});
const save=(name,data)=>writeFileSync(resolve(out,name),JSON.stringify(data,null,2)+'\n');
const sourceCommit=execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim();
const dirty=execFileSync('git',['status','--porcelain','--','shared/runtime-analysis/probabilistic/model.js','shared/runtime-analysis/probabilistic/random.js','shared/runtime-analysis/probabilistic/features.js','shared/runtime-analysis/probabilistic/calibration.js','shared/runtime-analysis/probabilistic/comparison.js','shared/runtime-analysis/fixtures/probabilistic-synthetic.js'],{cwd:root,encoding:'utf8'}).trim();
if(dirty)throw Error('Commit calculation sources before recording benchmarks');
const provenance={sourceCommit,benchmarkScriptSHA256:createHash('sha256').update(readFileSync(fileURLToPath(import.meta.url))).digest('hex'),dataKind:'synthetic',actualProductionData:false,platform:process.platform,node:process.version};
const dataset=syntheticDataset();save('synthetic-dataset.json',dataset);
const report=compareProductionDataset(dataset,{candidate:{samples:512}});save('comparison-prior.json',{...provenance,...report});
const fit=fitRuntimeParameters(dataset,{samples:128});save('synthetic-fit.json',{...provenance,...fit});
const fitted=compareProductionDataset(dataset,{candidate:{parameters:fit.parameters,samples:512}});save('comparison-fitted.json',{...provenance,...fitted});
const wordClock=structuredClone(dataset);
for(const record of wordClock.documents){
 let scene,words=0,end=0;const actual=new Map();
 for(const b of record.document.blocks){if(b.kind===0){scene=b.id;actual.set(scene,0);}if(b.kind===3)actual.set(scene,actual.get(scene)+countWords(b.runs.map(r=>r[0]).join(''))*60/150);}
 for(const ref of wordClock.references.filter(r=>r.productionId===record.productionId&&r.scope==='scene')){ref.actualSeconds=actual.get(ref.sceneId);ref.measurement.startSeconds=end;end+=ref.actualSeconds;ref.measurement.endSeconds=end;ref.measurement.definition='Manufactured pure word clock with zero pauses';}
 const total=wordClock.references.find(r=>r.productionId===record.productionId&&r.scope==='production');total.actualSeconds=end;total.measurement.endSeconds=end;
}
save('comparison-word-clock.json',{...provenance,...compareProductionDataset(wordClock,{candidate:{samples:512}})});
const terms=Array.from({length:20},(_,i)=>({mean:1+i/20,loadings:{global:.12,['local'+i]:.25}}));
const exact=linearLognormalMoments(terms),rng=random(77,'linear-control'),sums=[];
for(let sample=0;sample<16000;sample++){const z=normal(rng);let total=0;for(const term of terms)total+=term.mean*Math.exp(.12*z+.25*normal(rng)-(.12**2+.25**2)/2);sums.push(total);}
const observed=describe(sums);
const b=(id,kind,text)=>({id,kind,runs:[[text,false,false]]});
const parallel={format:'stromscript',version:2,blocks:[b('scene',0,'CONTROL'),b('a',6,'A'),b('b',6,'B')]};
const fixed={productionLogSD:0,sceneLogSD:0,speakerLogSD:0};
const methods=[];
for(const family of ['lognormal','gamma'])for(const samples of [128,512,2048,4096]){const before=performance.now();const r=analyzeProbabilistic(parallel,{family,samples,parameters:fixed});methods.push({family,samples,wallMs:performance.now()-before,distribution:r.distribution,plugInMeanGraph:r.deterministicMeanGraphSeconds});}
const sigma=Math.sqrt(Math.log1p(.85**2));
const phi=x=>{const t=1/(1+.2316419*Math.abs(x)),d=.3989422804014327*Math.exp(-x*x/2);const p=1-d*t*(.319381530+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))));return x>=0?p:1-p;};
const numerical={...provenance,linear:{exact,mc:observed,momentMatchedQuantiles:momentMatchedLognormal(exact)},parallel:{exactLognormalMaximumMean:4*phi(sigma/Math.sqrt(2)),methods}};
save('method-controls.json',numerical);
const runtime=[];
for(const [scenes,turns]of [[3,4],[30,30],[100,20]]){const script=syntheticScript({scenes,turns}),before=performance.now(),r=analyzeProbabilistic(script);runtime.push({scenes,turns,blocks:script.blocks.length,samples:r.samples,wallMs:performance.now()-before,totalSeconds:r.total.estimate,relativeSD:r.distribution.standardDeviation/r.total.estimate});}
save('calculation-cost.json',{...provenance,results:runtime});
const rows=report.reports.map(r=>({id:r.id,...r.groups.find(g=>g.split==='test'&&g.scope==='production')}));
const summary={...provenance,priorSyntheticTestProduction:rows,fitStatus:fit.status,fitParameters:fit.parameters,linearMeanError:observed.mean-exact.mean,parallelExactMean:numerical.parallel.exactLognormalMaximumMean,methodMeans:methods.map(m=>({family:m.family,samples:m.samples,mean:m.distribution.mean,mcse:m.distribution.meanStandardError})),runtime};
save('summary.json',summary);console.log(JSON.stringify(summary,null,2));
