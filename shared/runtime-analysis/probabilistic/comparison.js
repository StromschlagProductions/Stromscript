import {analyze} from '../index.js';
import {analyzeProbabilistic,PROBABILISTIC_VERSION} from './model.js';
import {compareMeasurements} from '../measurement-comparison.js';
import {fingerprint} from './random.js';
export const FORECAST_COMPARISON_VERSION='runtime-forecast-comparison/1';
export function compareRuntimeModels(document,options={}){
 const {candidate={},config,annotations}=options;
 const existing=analyze(document,{config,annotations});
 const proposed=analyzeProbabilistic(document,{...candidate,config,annotations});
 const rate=existing.config.wordsPerMinute;
 return {comparisonVersion:FORECAST_COMPARISON_VERSION,activeModel:'runtime-analysis/1',calibrated:false,
  existing,wordBaseline:{modelVersion:'word-count/1',wordsPerMinute:rate,totalSeconds:existing.words*60/rate,scenes:existing.scenes.map(s=>({id:s.id,seconds:s.words*60/rate}))},candidate:proposed};
}
const identityKey=r=>JSON.stringify([r.productionId,r.revision,r.cutId]);
export function compareProductionDataset(dataset,{candidate={},config}={}){
 const {documents,references}=dataset||{};
 if(!Array.isArray(documents)||!documents.length||!Array.isArray(references)||!references.length)throw new TypeError('Expected production documents and measured references');
 const docs=new Map();
 for(const d of documents){
  if(!d||!['productionId','revision','cutId'].every(k=>typeof d[k]==='string'&&d[k])||docs.has(identityKey(d)))throw new TypeError('Invalid or duplicate production identity');
  docs.set(identityKey(d),d);
 }
 if(references.some(r=>!docs.has(identityKey(r))))throw new TypeError('Reference has no matching script/cut identity');
 const predictions=[[],[],[]],forecasts=new Map();
 for(const [key,record]of docs){
  const refs=references.filter(r=>identityKey(r)===key);if(!refs.length)throw new TypeError('Script without reference measurements');
  const comparison=compareRuntimeModels(record.document,{candidate,config});forecasts.set(key,comparison);
  for(const r of refs){
   const scene=r.scope==='scene'?comparison.existing.scenes.find(s=>s.id===r.sceneId):undefined;
   if(r.scope==='scene'&&(!scene||comparison.existing.scenes[r.sceneIndex]?.id!==r.sceneId))throw new TypeError('Measured scene identity/order differs from script');
   const proposed=scene?comparison.candidate.scenes.find(s=>s.id===scene.id):comparison.candidate;
   const seconds=[scene?scene.words*60/comparison.existing.config.wordsPerMinute:comparison.wordBaseline.totalSeconds,scene?scene.duration.estimate:comparison.existing.total.estimate,scene?proposed.duration.estimate:proposed.total.estimate];
   for(let i=0;i<3;i++)predictions[i].push({...r,seconds:seconds[i]});
  }
 }
 const candidates=[['word-only','word-baseline','word-count/1'],['core-v1','existing-model','runtime-analysis/1'],['hierarchical','candidate',PROBABILISTIC_VERSION]].map(([id,kind,version],i)=>({id,kind,version,configurationId:fingerprint(i===2?{candidate,config}:{config}),provenance:'local-script-and-cut-matched/1',predictions:predictions[i]}));
 // Reuse the established strict split, cut, identity and cumulative-prefix validator.
 const report=compareMeasurements(references,candidates);
 const intervals=[];
 for(const r of references){
  const result=forecasts.get(identityKey(r)).candidate;
  const d=r.scope==='scene'?result.scenes.find(s=>s.id===r.sceneId).distribution:result.distribution;
  const alpha=.1,covered=r.actualSeconds>=d.p05&&r.actualSeconds<=d.p95;
  const intervalScore=d.p95-d.p05+(r.actualSeconds<d.p05?2/alpha*(d.p05-r.actualSeconds):r.actualSeconds>d.p95?2/alpha*(r.actualSeconds-d.p95):0);
  intervals.push({productionId:r.productionId,revision:r.revision,cutId:r.cutId,scope:r.scope,sceneId:r.sceneId,split:r.split,p05:d.p05,p95:d.p95,covered,intervalScore});
 }
 const cumulative=report.reports.find(r=>r.id==='hierarchical').cumulative.map(row=>{
  const d=forecasts.get(identityKey(row)).candidate.scenes.find(s=>s.id===row.sceneId).endDistribution;
  return {...row,p05:row.available?d.p05:null,p95:row.available?d.p95:null,covered:row.available?row.actualEndSeconds>=d.p05&&row.actualEndSeconds<=d.p95:null};
 });
 const intervalGroups=[];
 for(const split of ['train','validation','test'])for(const scope of ['scene','production']){
  const rows=intervals.filter(r=>r.split===split&&r.scope===scope);if(!rows.length)continue;
  const productions=[...new Set(rows.map(r=>r.productionId))];
  intervalGroups.push({split,scope,count:rows.length,independentProductions:productions.length,coverage:rows.filter(r=>r.covered).length/rows.length,
   productionBalancedCoverage:productions.reduce((sum,id)=>{const a=rows.filter(r=>r.productionId===id);return sum+a.filter(r=>r.covered).length/a.length;},0)/productions.length,
   meanIntervalScore:rows.reduce((sum,r)=>sum+r.intervalScore,0)/rows.length});
 }
 return {...report,intervals,intervalGroups,candidateCumulative:cumulative,intervalsValidated:false};
}
