import {analyzeProbabilistic,configureCandidate,type Parameters} from '../probabilistic/model.js';
import {compareRuntimeModels,compareProductionDataset,type ProductionDataset} from '../probabilistic/comparison.js';
import {fitRuntimeParameters} from '../probabilistic/calibration.js';
import type {AnalysisDocument} from '../index.js';
declare const document:AnalysisDocument;
declare const dataset:ProductionDataset;
const parameters:Parameters=configureCandidate({productionLogSD:.1});
const r=analyzeProbabilistic(document,{parameters,samples:512});const high:number|null=r.total.high;const q:number=r.distribution.p95;
compareRuntimeModels(document,{candidate:{family:'gamma'}});compareProductionDataset(dataset);fitRuntimeParameters(dataset,{fitParameters:['speechScale']});
// @ts-expect-error unsupported distribution
analyzeProbabilistic(document,{family:'normal'});
// @ts-expect-error no unknown parameters
configureCandidate({inventedFactor:2});
void high;void q;
