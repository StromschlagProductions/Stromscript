import {compileCandidate,FEATURE_VERSION} from './features.js';
import {random,normal,unitNoise,bounded,describe,fingerprint} from './random.js';
export const PROBABILISTIC_VERSION='runtime-probabilistic/hierarchical-1';
// Transparent elicited starting priors. No values were fitted to GARWINDEL or CALVARIA.
export const DEFAULT_PARAMETERS=Object.freeze({
 speechScale:1,gapScale:1,mediaScale:1,syllableWeight:.22,referenceSyllables:1.7,
 longWordWeight:.015,structureWeight:.003,clauseComplexityWeight:.01,narratorRateFactor:1,
 productionLogSD:.08,speakerLogSD:.10,sceneLogSD:.12,utteranceCV:.12,unitCV:.35,
 gapCV:.50,mediaCV:.85,emotionCV:.18,compensation:0,
 unknownDirectionProbability:.35,unknownDirectionMean:2,nonverbalMean:1.2,sustainedFactor:1.5,
});
const positive=new Set(['speechScale','gapScale','mediaScale','referenceSyllables','narratorRateFactor','sustainedFactor']);
export function configureCandidate(overrides={}){
 if(!overrides||typeof overrides!=='object'||Array.isArray(overrides))throw new TypeError('Invalid candidate parameters');
 const p={...DEFAULT_PARAMETERS,...overrides};
 for(const [key,value]of Object.entries(p))if(!Object.hasOwn(DEFAULT_PARAMETERS,key)||!Number.isFinite(value)||value<0||value>100||(positive.has(key)&&value===0))throw new TypeError('Invalid candidate parameter');
 if(p.unknownDirectionProbability>1||p.compensation>1||p.productionLogSD>2||p.speakerLogSD>2||p.sceneLogSD>2)throw new TypeError('Invalid dependence parameters');
 return p;
}
const span=n=>({low:0,estimate:n,high:n===0?0:null});
function structuralMean(e,p,c){
 const f=e.features;
 const units=Math.max(.2*f.words,f.words+p.syllableWeight*(f.syllables-p.referenceSyllables*f.words)+p.longWordWeight*f.longWords);
 const complexity=1+Math.min(.25,p.structureWeight*Math.max(0,f.meanSentenceWords-20)+p.clauseComplexityWeight*f.clauses/Math.max(1,f.sentenceStops));
 const articulation=units*60/e.wordsPerMinute*complexity*p.speechScale/(e.context.narrator?p.narratorRateFactor:1);
 const pause=(f.sentenceStops*c.sentencePause+f.clauses*c.clausePause)*p.gapScale;
 return {articulation,pause,units};
}
function eventMean(e,p,c){
 if(e.placement.mode==='scene')return 0;
 if(e.explicit)return e.duration.estimate;
 if(e.kind==='dialogue'){const m=structuralMean(e,p,c);return m.articulation+m.pause;}
 if(e.evidence.includes('unresolved-direction'))return e.context.vocal?0:e.context.nonverbal?p.nonverbalMean:p.unknownDirectionProbability*p.unknownDirectionMean;
 if(e.kind==='pause'||e.evidence.some(x=>['role-gap','scene-gap'].includes(x)))return e.duration.estimate*p.gapScale;
 return e.duration.estimate*p.mediaScale*(e.sustained?p.sustainedFactor:1);
}
function schedule(compiled,durations,starts,ends,lengths,globalStarts){
 let global=0;
 for(let s=0;s<compiled.scenes.length;s++){
  let cursor=0,length=0;globalStarts[s]=global;
  for(const i of compiled.scenes[s].indices){
   const e=compiled.events[i];if(e.placement.mode==='scene')continue;
   let start=cursor;
   if(e.anchorIndex>=0){start=e.placement.edge==='end'?ends[e.anchorIndex]-global:starts[e.anchorIndex]-global;if(e.placement.mode==='sequence')start=Math.max(cursor,start);}
   start+=e.placement.offset||0;const end=start+durations[i];starts[i]=global+start;ends[i]=global+end;length=Math.max(length,end);
   if(e.placement.mode==='sequence')cursor=Math.max(cursor,end);
  }
  for(const i of compiled.scenes[s].indices)if(compiled.events[i].placement.mode==='scene'){starts[i]=global;ends[i]=global+length;durations[i]=length;}
  lengths[s]=length;global+=length;
 }
 return global;
}
/** Selected method: reproducible pathwise simulation of a correlated event DAG.
 * Quantiles describe this prior model, never a validated accuracy promise. */
export function analyzeProbabilistic(document,{parameters={},samples=512,seed=20261217,family='lognormal',config,annotations,eventDetails=false}={}){
 if(!Number.isSafeInteger(samples)||samples<8||samples>4096||!Number.isSafeInteger(seed)||seed<0||seed>4294967295||!['lognormal','gamma'].includes(family))throw new TypeError('Invalid simulation options');
 const p=configureCandidate(parameters),compiled=compileCandidate(document,{config,annotations});
 if(samples*(compiled.events.length+2*compiled.scenes.length)>32000000)throw new RangeError('Requested simulation exceeds operation budget');
 return simulateCompiled(compiled,{parameters:p,samples,seed,family,eventDetails});
}
export function simulateCompiled(compiled,{parameters,samples=512,seed=20261217,family='lognormal',eventDetails=false}={}){
 const p=configureCandidate(parameters),c=compiled.graph.config,n=compiled.events.length,sc=compiled.scenes.length;
 const durations=new Float64Array(n),starts=new Float64Array(n),ends=new Float64Array(n),lengths=new Float64Array(sc),globalStarts=new Float64Array(sc);
 const sceneDraws=Array.from({length:sc},()=>new Float64Array(samples)),endDraws=Array.from({length:sc},()=>new Float64Array(samples)),totals=new Float64Array(samples);
 const eventSums=eventDetails?Array.from({length:n},()=>({start:0,end:0,duration:0})):null;
 const means=compiled.events.map(e=>eventMean(e,p,c));
 const meanSchedule=schedule(compiled,Float64Array.from(means),starts,ends,lengths,globalStarts);
 const prepared=compiled.events.map(e=>e.kind==='dialogue'?structuralMean(e,p,c):null);
 for(let draw=0;draw<samples;draw++){
  const production=normal(random(seed,`draw:${draw}:production`));
  const sceneNormals=new Map(),speakerNormals=new Map();
  const sceneZ=id=>{if(!sceneNormals.has(id))sceneNormals.set(id,normal(random(seed,`draw:${draw}:scene:${id}`)));return sceneNormals.get(id);};
  const roleZ=id=>{if(!speakerNormals.has(id))speakerNormals.set(id,normal(random(seed,`draw:${draw}:role:${id}`)));return speakerNormals.get(id);};
  for(let i=0;i<n;i++){
   const e=compiled.events[i],rng=random(seed,`draw:${draw}:event:${e.id}`);
   if(e.placement.mode==='scene'){durations[i]=0;continue;}
   if(e.explicit){durations[i]=e.duration.high===null?e.duration.low+(e.duration.estimate-e.duration.low)*unitNoise(e.kind==='dialogue'?p.utteranceCV:e.kind==='pause'?p.gapCV:p.mediaCV,rng,family):e.duration.low===e.duration.high?e.duration.estimate:bounded(e.duration,rng);continue;}
   const z=sceneZ(e.sceneId);
   const speechLog=p.productionLogSD*production+p.speakerLogSD*roleZ(e.roleId||e.takeId||'unassigned')+p.sceneLogSD*z;
   const speechVariance=p.productionLogSD**2+p.speakerLogSD**2+p.sceneLogSD**2;
   const gapLog=p.productionLogSD*production-p.compensation*p.sceneLogSD*z;
   const gapVariance=p.productionLogSD**2+(p.compensation*p.sceneLogSD)**2;
   if(e.kind==='dialogue'){
    const m=prepared[i],cv=Math.sqrt(p.utteranceCV**2+p.unitCV**2/Math.max(1,m.units)+(e.context.emotion?p.emotionCV**2:0));
    durations[i]=m.articulation*Math.exp(speechLog-speechVariance/2)*unitNoise(cv,rng,family)+m.pause*Math.exp(gapLog-gapVariance/2)*unitNoise(p.gapCV,rng,family);
   }else if(e.evidence.includes('unresolved-direction')){
    durations[i]=e.context.vocal?0:e.context.nonverbal?p.nonverbalMean*unitNoise(p.mediaCV,rng,family):(rng()<p.unknownDirectionProbability?p.unknownDirectionMean*unitNoise(p.mediaCV,rng,family):0);
   }else if(e.kind==='pause'||e.evidence.some(x=>['role-gap','scene-gap'].includes(x))){
    durations[i]=means[i]*Math.exp(gapLog-gapVariance/2)*unitNoise(p.gapCV,rng,family);
   }else durations[i]=means[i]*Math.exp(p.productionLogSD*production+p.sceneLogSD*z-(p.productionLogSD**2+p.sceneLogSD**2)/2)*unitNoise(p.mediaCV,rng,family);
   if(!Number.isFinite(durations[i]))throw new RangeError('Non-finite simulated duration');
  }
  totals[draw]=schedule(compiled,durations,starts,ends,lengths,globalStarts);
  if(!Number.isFinite(totals[draw]))throw new RangeError('Non-finite simulated timeline');
  for(let s=0;s<sc;s++){sceneDraws[s][draw]=lengths[s];endDraws[s][draw]=globalStarts[s]+lengths[s];}
  if(eventSums)for(let i=0;i<n;i++){eventSums[i].start+=starts[i]/samples;eventSums[i].end+=ends[i]/samples;eventSums[i].duration+=durations[i]/samples;}
 }
 const total=describe(totals);let start=0,minimumStart=0,maximumStart=0;
 const support=[];
 const lower=Float64Array.from(compiled.events,e=>e.explicit?e.duration.low:0);
 const upper=Float64Array.from(compiled.events,e=>e.placement.mode==='scene'||(e.evidence.includes('unresolved-direction')&&e.context.vocal)?0:e.explicit?(e.duration.high===null?Infinity:e.duration.high):Infinity);
 const supportStarts=new Float64Array(n),supportEnds=new Float64Array(n),supportLength=new Float64Array(1),supportGlobal=new Float64Array(1);
 for(const scene of compiled.scenes){
  const one={...compiled,scenes:[scene]};
  support.push({low:schedule(one,lower,supportStarts,supportEnds,supportLength,supportGlobal),high:schedule(one,upper,supportStarts,supportEnds,supportLength,supportGlobal)});
 }

 const scenes=compiled.scenes.map((s,i)=>{const duration=describe(sceneDraws[i]),end=describe(endDraws[i]);const bounds=support[i],nextLow=minimumStart+bounds.low,nextHigh=maximumStart+bounds.high;const value={id:s.id,words:s.indices.reduce((sum,j)=>sum+compiled.events[j].words,0),start:{low:minimumStart,estimate:start,high:Number.isFinite(maximumStart)?maximumStart:null},duration:{low:bounds.low,estimate:duration.mean,high:Number.isFinite(bounds.high)?bounds.high:null},end:{low:nextLow,estimate:end.mean,high:Number.isFinite(nextHigh)?nextHigh:null},distribution:duration,endDistribution:end};start=end.mean;minimumStart=nextLow;maximumStart=nextHigh;return value;});
 return {modelVersion:PROBABILISTIC_VERSION,featureVersion:FEATURE_VERSION,calibrated:false,intervalsValidated:false,
  distributionKind:'prior-predictive',samples,seed,family,parameters:p,parameterId:fingerprint({version:PROBABILISTIC_VERSION,features:FEATURE_VERSION,parameters:p,family}),
  total:{low:minimumStart,estimate:total.mean,high:Number.isFinite(maximumStart)?maximumStart:null},distribution:total,scenes,words:compiled.words,
  deterministicMeanGraphSeconds:meanSchedule,nonlinearMeanDifferenceSeconds:total.mean-meanSchedule,
  diagnostics:compiled.diagnostics,coverage:{unknownDurations:compiled.events.filter(e=>e.duration?.high===null).length,assumedPlacements:compiled.diagnostics.filter(d=>d.code==='assumed-placement').length},
  ...(eventSums?{events:compiled.events.map((e,i)=>({id:e.id,sourceBlockId:e.sourceBlockId,sceneId:e.sceneId,kind:e.kind,placement:e.placement,start:span(eventSums[i].start),end:span(eventSums[i].end),duration:e.explicit?{...e.duration,estimate:eventSums[i].duration}:span(eventSums[i].duration)}))}:{}),
 };
}
