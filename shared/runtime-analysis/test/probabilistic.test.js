import {test} from 'node:test';
import assert from 'node:assert/strict';
import {analyze} from '../index.js';
import {analyzeProbabilistic,configureCandidate,DEFAULT_PARAMETERS} from '../probabilistic/model.js';
import {speechFeatures} from '../probabilistic/features.js';
import {random,normal,unitNoise,describe} from '../probabilistic/random.js';
import {linearLognormalMoments,momentMatchedLognormal} from '../probabilistic/algebra.js';
import {compareRuntimeModels,compareProductionDataset} from '../probabilistic/comparison.js';
import {fitRuntimeParameters} from '../probabilistic/calibration.js';
import {syntheticScript,syntheticDataset} from '../fixtures/probabilistic-synthetic.js';
const block=(id,kind,text,role)=>({id,kind,runs:[[text,false,false]],...(role?{role}:{})});
const doc=(...blocks)=>({format:'stromscript',version:2,blocks});
const quiet={roleGap:0,sceneGap:0,sentencePause:0,clausePause:0};
const fixedParams={productionLogSD:0,speakerLogSD:0,sceneLogSD:0,utteranceCV:0,unitCV:0,gapCV:0,mediaCV:0,emotionCV:0};
const close=(a,b,tol=1e-9)=>assert.ok(Math.abs(a-b)<=tol,`${a} != ${b}`);

test('candidate is reproducible, source is immutable, original model remains exact in comparison',()=>{
 const source=syntheticScript();source.project={private:'PRIVATE-PAYLOAD-NOT-ANALYZED'};source.blocks[2].future={retain:true};const before=JSON.stringify(source),baseline=analyze(source);
 const a=compareRuntimeModels(source,{candidate:{samples:64}}),b=compareRuntimeModels(source,{candidate:{samples:64}});
 assert.deepEqual(a,b);assert.deepEqual(a.existing,baseline);assert.equal(JSON.stringify(source),before);assert.equal(a.activeModel,'runtime-analysis/1');assert.equal(a.candidate.calibrated,false);assert.equal(a.candidate.intervalsValidated,false);assert.equal(a.candidate.total.high,null);assert.ok(!JSON.stringify(a.candidate).includes('PRIVATE-PAYLOAD-NOT-ANALYZED'));
 assert.notEqual(analyzeProbabilistic(source,{samples:64,seed:1}).total.estimate,a.candidate.total.estimate);
});
test('Unicode word/syllable and punctuation features are explicit proxies with decimal/abbreviation protection',()=>{
 const f=speechFeatures('Dr. Müller zählt 3.14 Dinge. Wirklich?!');assert.equal(f.sentenceStops,2);assert.ok(f.syllables>=f.words);assert.deepEqual(speechFeatures('äußere'),speechFeatures('a\u0308ußere'));
 const a=doc(block('s',0,'S'),block('r',2,'ADA','v'),block('a',3,'Haus Haus Haus.'));
 const b=structuredClone(a);b.blocks[2].runs=[['Unabhängigkeit Unabhängigkeit Unabhängigkeit.',false,false]];
 assert.ok(analyzeProbabilistic(b,{samples:64}).total.estimate>analyzeProbabilistic(a,{samples:64}).total.estimate);
});
test('exact marks remain exact and bounded marks remain hard bounded; empty script is zero',()=>{
 const d=doc(block('s',0,'S'),block('x',7,'[solo] [Dauer: 10 s]'));
 const r=analyzeProbabilistic(d,{samples:128});assert.deepEqual(r.total,{low:10,estimate:10,high:10});assert.equal(r.distribution.standardDeviation,0);
 d.blocks[1].runs=[['[solo] [Dauer: 3–7 s]',false,false]];const b=analyzeProbabilistic(d,{samples:2048});assert.equal(b.total.low,3);assert.equal(b.total.high,7);assert.ok(b.distribution.p05>=3&&b.distribution.p95<=7);close(b.total.estimate,5,.1);
 assert.deepEqual(analyzeProbabilistic(doc(block('e',3,'')),{samples:8}).total,{low:0,estimate:0,high:0});
});
test('parallel tails use maximum; solos use sequence; anchors honor simultaneous dialogue',()=>{
 const d=doc(block('s',0,'S'),block('fx',6,'[Dauer: 10 s]'),block('r',2,'ADA','v'),block('a',3,'Text'));
 const options={samples:8,config:quiet,annotations:{version:1,blocks:{a:{duration:4}}},eventDetails:true};
 const r=analyzeProbabilistic(d,options);close(r.total.estimate,10);close(r.events.find(e=>e.sourceBlockId==='a').start.estimate,0);
 d.blocks[1].runs=[['[solo] [Dauer: 10 s]',false,false]];close(analyzeProbabilistic(d,options).total.estimate,14);
 const both=doc(block('s',0,'S'),block('r1',2,'A','v1'),block('a',3,'Links'),block('r2',2,'B','v2'),block('b',3,'Rechts'));
 close(analyzeProbabilistic(both,{samples:8,config:quiet,annotations:{version:1,blocks:{a:{duration:10},b:{duration:7,placement:{mode:'parallel',anchorId:'a:0',edge:'start'}}}}}).total.estimate,10);
});
test('candidate automatically recognizes narrowly defined pause wording without changing v1 grammar',()=>{
 const d=doc(block('s',0,'S'),block('p',4,'(Pause von 3 Sekunden)'));
 assert.equal(analyze(d).total.estimate,2);assert.deepEqual(analyzeProbabilistic(d,{samples:8}).total,{low:3,estimate:3,high:3});
});
test('narrator identity is inferred from exact role names; delivery changes variance without invented emotional tempo',()=>{
 const d=doc(block('s',0,'S'),block('r',2,'ERZÄHLERIN','voice'),block('a',3,'Der Abend war ruhig.'));
 const base=analyzeProbabilistic(d,{samples:256});const slower=analyzeProbabilistic(d,{samples:256,parameters:{narratorRateFactor:.8}});assert.ok(slower.total.estimate>base.total.estimate);
 d.blocks.splice(2,0,block('stage',4,'(wütend)'));const emotional=analyzeProbabilistic(d,{samples:2048});assert.ok(emotional.diagnostics.some(x=>x.code==='candidate-emotion-variance-assumption'));
 d.blocks[2].runs=[['(lacht)',false,false]];const laughter=analyzeProbabilistic(d,{samples:256});assert.ok(laughter.total.estimate>base.total.estimate);
 d.blocks[2].runs=[['nicht langsam',false,false]];assert.ok(analyzeProbabilistic(d,{samples:8}).diagnostics.some(x=>x.code==='unresolved-direction'));
});
test('conditional cumulative quantiles are computed pathwise, not by adding marginal quantiles',()=>{
 const d=syntheticScript({scenes:2,turns:1});const r=analyzeProbabilistic(d,{samples:4096,config:quiet,parameters:{...fixedParams,utteranceCV:.4}});
 close(r.total.estimate,r.scenes.reduce((a,s)=>a+s.duration.estimate,0),1e-7);
 assert.ok(r.distribution.p95<r.scenes.reduce((a,s)=>a+s.distribution.p95,0));close(r.scenes[1].endDistribution.p95,r.distribution.p95);
});
test('local variation averages out but shared production effects remain on long scripts',()=>{
 const short=syntheticScript({scenes:1,turns:1}),long=syntheticScript({scenes:1,turns:100});
 const options={samples:1024,config:quiet,parameters:{...fixedParams,productionLogSD:.2}};
 const a=analyzeProbabilistic(short,options).distribution,b=analyzeProbabilistic(long,options).distribution;
 close(a.standardDeviation/a.mean,b.standardDeviation/b.mean,1e-10);
 options.parameters={...fixedParams,utteranceCV:.4};const x=analyzeProbabilistic(short,options).distribution,y=analyzeProbabilistic(long,options).distribution;
 assert.ok(y.standardDeviation/y.mean<x.standardDeviation/x.mean*.2);
});
test('lognormal/gamma positive samplers have specified means and variance; algebraic covariance matches simulation',()=>{
 for(const family of ['lognormal','gamma']){
  const rng=random(12,family),samples=Array.from({length:30000},()=>unitNoise(.5,rng,family)),d=describe(samples);assert.ok(samples.every(x=>x>0));close(d.mean,1,.02);close(d.standardDeviation,.5,.03);
 }
 const terms=[{mean:10,loadings:{production:.2,a:.1}},{mean:5,loadings:{production:.2,b:.3}}];
 const expected=linearLognormalMoments(terms),rng=random(17,'algebra'),sample=[];
 for(let i=0;i<30000;i++){const z=normal(rng);sample.push(10*Math.exp(.2*z+.1*normal(rng)-.025)+5*Math.exp(.2*z+.3*normal(rng)-.065));}
 const observed=describe(sample);close(observed.mean,expected.mean,.1);close(observed.standardDeviation,expected.standardDeviation,.15);const q=momentMatchedLognormal(expected);assert.ok(q.p05<q.p50&&q.p50<q.p95);
 const positive=linearLognormalMoments([{mean:10,loadings:{scene:.3}},{mean:5,loadings:{scene:.3}}]);
 const compensated=linearLognormalMoments([{mean:10,loadings:{scene:.3}},{mean:5,loadings:{scene:-.3}}]);assert.ok(compensated.variance<positive.variance);close(compensated.mean,positive.mean);
});
test('normalizing event means before a maximum is biased; candidate propagates overlap distributions',()=>{
 const d=doc(block('s',0,'S'),block('a',6,'A'),block('b',6,'B'));
 const r=analyzeProbabilistic(d,{samples:4096,parameters:{...fixedParams,mediaCV:.8},config:quiet});
 assert.ok(r.total.estimate>r.deterministicMeanGraphSeconds*1.2);
});
test('bad inputs, unsafe anchors and oversized simulations are rejected without source text in worker errors',()=>{
 const d=syntheticScript();for(const options of [{samples:0},{samples:5000},{seed:-1},{parameters:{speechScale:0}},{parameters:{compensation:2}},{family:'normal'}])assert.throws(()=>analyzeProbabilistic(d,options));
 assert.throws(()=>configureCandidate({unknown:2}));
 assert.throws(()=>analyzeProbabilistic(d,{annotations:{version:1,blocks:{[d.blocks[2].id]:{placement:{mode:'parallel',anchorId:'future'}}}}}));
});
test('local evaluation checks identities and separates scene/production/cumulative and prior coverage',()=>{
 const data=syntheticDataset(),r=compareProductionDataset(data,{candidate:{samples:32}});assert.equal(r.dataKind,'synthetic');assert.equal(r.reports.length,3);assert.equal(r.candidateCumulative.length,12);assert.ok(r.candidateCumulative.every(x=>x.available));assert.equal(r.intervalGroups.find(x=>x.split==='train'&&x.scope==='scene').independentProductions,2);
 const missing=structuredClone(data);missing.references=missing.references.filter(x=>!(x.productionId==='SYNTHETIC-0'&&x.sceneIndex===0));const b=compareProductionDataset(missing,{candidate:{samples:8}});assert.equal(b.candidateCumulative.find(x=>x.productionId==='SYNTHETIC-0').p95,null);
 const wrong=structuredClone(data);wrong.references[0].sceneIndex=2;assert.throws(()=>compareProductionDataset(wrong,{candidate:{samples:8}}));
 const leak=structuredClone(data);leak.references[0].split='test';assert.throws(()=>compareProductionDataset(leak,{candidate:{samples:8}}));
});
test('bounded local calibration fits only training scenes; held-out labels do not change parameters',()=>{
 const data=syntheticDataset(),fit=fitRuntimeParameters(data,{samples:32,iterations:3});assert.equal(fit.status,'fitted');assert.ok(fit.finalObjective<fit.initialObjective);assert.ok(fit.parameters.speechScale>=.5&&fit.parameters.speechScale<=2);assert.equal(fit.dataKind,'synthetic');assert.equal(fit.intervalsValidated,false);
 const changed=structuredClone(data);for(const r of changed.references)if(r.split!=='train'){r.actualSeconds*=3;r.measurement.startSeconds*=3;r.measurement.endSeconds*=3;}
 const same=fitRuntimeParameters(changed,{samples:32,iterations:3});assert.deepEqual(same.parameters,fit.parameters);
});
test('two reported totals cannot trigger artificial fitting; rank deficiency is explicit',()=>{
 const data=syntheticDataset();data.references=data.references.filter(r=>r.scope==='production');assert.equal(fitRuntimeParameters(data,{samples:8}).status,'insufficient-data');
 const enough=syntheticDataset();const result=fitRuntimeParameters(enough,{samples:8,fitParameters:['speechScale','mediaScale']});assert.equal(result.status,'unidentifiable');
 const approximate=syntheticDataset();approximate.references[0].measurement.status='approximate';assert.throws(()=>fitRuntimeParameters(approximate));
});

test('finite large durations cannot turn numerical moments into misleading JSON nulls',()=>{
 const d=describe([1e250,1.1e250,1.2e250]);assert.ok(Object.values(d).every(Number.isFinite));assert.ok(d.standardDeviation>0);assert.throws(()=>describe([Infinity]));assert.throws(()=>describe([]));
});

test('partial given durations preserve known lower/central time and never turn an open upper bound into zero',()=>{
 for(const kind of [1,3,4,5,6,7,8,10]){
  const d=doc(block('s',0,'S'),block('r',2,'ADA','v'),block('x',kind,'Existing timing'));
  const result=analyzeProbabilistic(d,{samples:2048,config:quiet,parameters:{speechScale:2,gapScale:2,mediaScale:2},annotations:{version:1,blocks:{x:{duration:{low:2,estimate:5,high:null},placement:{mode:'sequence'}}}}});
  assert.equal(result.total.low,2);assert.equal(result.total.high,null);close(result.total.estimate,5,.25);assert.ok(result.distribution.p05>=2);
 }
});
test('all finite duration annotations stay within original support for every timed block type',()=>{
 for(const kind of [1,3,4,5,6,7,8,10])for(const duration of [0,5,{low:2,estimate:3,high:8}]){
  const d=doc(block('s',0,'S'),block('r',2,'ADA','v'),block('x',kind,'Existing timing'));
  const r=analyzeProbabilistic(d,{samples:128,config:quiet,annotations:{version:1,blocks:{x:{duration,placement:{mode:'sequence'}}}}});
  const low=typeof duration==='number'?duration:duration.low,high=typeof duration==='number'?duration:duration.high;
  assert.equal(r.total.low,low);assert.equal(r.total.high,high);assert.ok(r.distribution.p05>=low&&r.distribution.p95<=high);
 }
});
