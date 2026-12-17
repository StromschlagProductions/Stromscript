import {RuntimeWorkerClient,type AnalysisRequest,type WorkerOutcome} from '../worker-client.js';
import type {RuntimeComparison,ComparisonOptions,ProductionDataset} from './comparison.js';
import type {Parameters} from './model.js';
import type {FitResult} from './calibration.js';
export interface ComparisonRequest extends Omit<AnalysisRequest,'options'> {options?:ComparisonOptions & {calibrationDataset?:ProductionDataset}}
export type ComparisonOutcome=Extract<WorkerOutcome,{status:'superseded'}>|(Omit<Extract<WorkerOutcome,{status:'ready'}>,'result'>&{result:Extract<WorkerOutcome,{status:'ready'}>['result']&{parameters:Parameters;comparison:RuntimeComparison;fit?:FitResult}});
export class RuntimeComparisonClient extends RuntimeWorkerClient {
 analyze(request:ComparisonRequest):Promise<ComparisonOutcome>;
}
