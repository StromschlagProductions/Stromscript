import type {AnalysisDocument,AnalysisResult,Options} from '../index.js';
import type {CandidateOptions,Forecast,Parameters} from './model.js';
export interface ComparisonOptions extends Options {candidate?:CandidateOptions}
export interface RuntimeComparison {comparisonVersion:string;activeModel:'runtime-analysis/1';calibrated:false;existing:AnalysisResult;candidate:Forecast;wordBaseline:{modelVersion:string;wordsPerMinute:number;totalSeconds:number;scenes:Array<{id:string;seconds:number}>}}
export interface ProductionDataset {documents:Array<{productionId:string;revision:string;cutId:string;document:AnalysisDocument}>;references:Array<{schemaVersion:1;productionId:string;revision:string;cutId:string;scope:'scene'|'production';sceneId?:string;sceneIndex?:number;actualSeconds:number;split:'train'|'validation'|'test';measurement:{status:'synthetic'|'measured';definition:string;startSeconds:number;endSeconds:number;toleranceSeconds:number}}>}
export function compareRuntimeModels(document:AnalysisDocument,options?:ComparisonOptions):RuntimeComparison;
export function compareProductionDataset(dataset:ProductionDataset,options?:ComparisonOptions):unknown;
