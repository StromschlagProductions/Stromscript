import type {AnalysisDocument,Options,Span,Diagnostic} from '../index.js';
export interface Parameters {
 speechScale:number;gapScale:number;mediaScale:number;syllableWeight:number;referenceSyllables:number;
 longWordWeight:number;structureWeight:number;clauseComplexityWeight:number;narratorRateFactor:number;
 productionLogSD:number;speakerLogSD:number;sceneLogSD:number;utteranceCV:number;unitCV:number;
 gapCV:number;mediaCV:number;emotionCV:number;compensation:number;
 unknownDirectionProbability:number;unknownDirectionMean:number;nonverbalMean:number;sustainedFactor:number;
}
export interface CandidateOptions extends Options {parameters?:Partial<Parameters>;samples?:number;seed?:number;family?:'lognormal'|'gamma';eventDetails?:boolean}
export interface Distribution {mean:number;standardDeviation:number;p05:number;p50:number;p95:number;meanStandardError:number}
export interface Forecast {
 modelVersion:typeof PROBABILISTIC_VERSION;featureVersion:string;calibrated:false;intervalsValidated:false;distributionKind:'prior-predictive';samples:number;seed:number;family:'lognormal'|'gamma';parameters:Parameters;parameterId:string;
 total:Span;distribution:Distribution;words:number;deterministicMeanGraphSeconds:number;nonlinearMeanDifferenceSeconds:number;
 scenes:Array<{id:string;words:number;start:Span;duration:Span;end:Span;distribution:Distribution;endDistribution:Distribution}>;
 diagnostics:Diagnostic[];coverage:{unknownDurations:number;assumedPlacements:number};
 events?:Array<{id:string;sourceBlockId:string;sceneId:string;kind:string;placement:unknown;start:Span;end:Span;duration:Span}>;
}
export const PROBABILISTIC_VERSION:'runtime-probabilistic/hierarchical-1';
export const DEFAULT_PARAMETERS:Readonly<Parameters>;
export function configureCandidate(parameters?:Partial<Parameters>):Parameters;
export function analyzeProbabilistic(document:AnalysisDocument,options?:CandidateOptions):Forecast;
