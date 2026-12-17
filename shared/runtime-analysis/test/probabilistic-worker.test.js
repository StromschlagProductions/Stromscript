import {test} from 'node:test';
import assert from 'node:assert/strict';
import {analyze} from '../index.js';
import {handleComparisonRequest} from '../probabilistic/worker.js';
import {syntheticScript} from '../fixtures/probabilistic-synthetic.js';
test('comparison worker keeps the exact editor baseline and adds a separately labelled candidate',()=>{
 const d=syntheticScript(),r=handleComparisonRequest({type:'runtime/analyze',requestId:7,documentId:'active',contentRevision:'r4',document:d,options:{candidate:{samples:16}}});
 assert.equal(r.type,'runtime/result');assert.equal(r.contentRevision,'r4');assert.deepEqual(r.result.timeline,analyze(d));assert.deepEqual(r.result.comparison.existing,r.result.timeline);assert.equal(r.result.comparison.candidate.distributionKind,'prior-predictive');
});
test('comparison worker errors preserve identity and never reflect source text',()=>{const r=handleComparisonRequest({type:'runtime/analyze',requestId:1,documentId:'a',contentRevision:1,document:syntheticScript(),options:{candidate:{samples:0}}});assert.deepEqual(r,{type:'runtime/error',requestId:1,documentId:'a',contentRevision:1,code:'ANALYSIS_FAILED'});});

test('exported comparison carries a directly reusable local parameter profile',()=>{const r=handleComparisonRequest({type:'runtime/analyze',requestId:1,documentId:'a',contentRevision:1,document:syntheticScript(),options:{candidate:{samples:8,parameters:{speechScale:1.2}}}});assert.deepEqual(r.result.parameters,r.result.comparison.candidate.parameters);assert.equal(r.result.parameters.speechScale,1.2);});
