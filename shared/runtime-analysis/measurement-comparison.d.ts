export interface MeasurementKey {
  productionId: string; revision: string; cutId: string; scope: 'scene' | 'production'; sceneId?: string;
}
export interface MeasuredReference extends MeasurementKey {
  schemaVersion: 1;
  sceneIndex?: number;
  actualSeconds: number;
  split: 'train' | 'validation' | 'test';
  measurement: {
    status: 'measured' | 'synthetic'; startSeconds: number; endSeconds: number;
    toleranceSeconds: number; definition: string;
  };
}
export interface ComparisonCandidate {
  id: string; kind: 'word-baseline' | 'existing-model' | 'candidate' | 'reported-reference';
  version: string; configurationId: string; provenance: string;
  predictions: Array<MeasurementKey & {seconds: number}>;
}
export interface ComparisonRow extends MeasurementKey {
  split: MeasuredReference['split']; actualSeconds: number; predictedSeconds: number;
  errorSeconds: number; absoluteErrorSeconds: number; relativeError: number;
}
export interface ComparisonReport {
  comparisonVersion: typeof COMPARISON_VERSION;
  dataKind: 'measured' | 'synthetic'; probabilisticValidation: false;
  reports: Array<Omit<ComparisonCandidate, 'predictions'> & {
    rows: ComparisonRow[];
    groups: Array<{split: MeasuredReference['split']; scope: 'scene' | 'production'; count: number;
      maeSeconds: number; biasSeconds: number; mape: number; productionBalancedMaeSeconds: number}>;
    cumulative: Array<Omit<MeasurementKey, 'scope'> & {sceneIndex: number; available: boolean;
      actualEndSeconds: number; predictedEndSeconds: number | null; errorSeconds: number | null;
      reason?: 'missing-or-noncontiguous-scene-prefix'}>;
  }>;
}
export const COMPARISON_VERSION: 'runtime-measurement-comparison/1';
export function compareMeasurements(references: MeasuredReference[], candidates: ComparisonCandidate[]): ComparisonReport;
