import type {ProductionDataset} from './comparison.js';
import type {Parameters} from './model.js';
export interface FitResult {status:'fitted'|'insufficient-data'|'unidentifiable';parameters:Parameters;calibrated:false;reason?:string;dataKind?:string;trainingProductions?:number;trainingScenes?:number;validation?:unknown}
export interface FitOptions {parameters?:Partial<Parameters>;fitParameters?:Array<'speechScale'|'gapScale'|'mediaScale'>;samples?:number;seed?:number;iterations?:number;shrinkage?:number}
export function fitRuntimeParameters(dataset:ProductionDataset,options?:FitOptions):FitResult & {profileId?:string;initialObjective?:number;finalObjective?:number};
