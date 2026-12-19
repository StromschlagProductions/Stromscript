import type { AnalysisDocument, AnalysisResult, Span } from './index.js';
export declare const TEMPO_MODEL_VERSION: 'hoerspieltempo/1';
export declare const DEFAULT_TEMPO: Readonly<{ wordsPerMinute: number; totalUncertainty: number; sceneUncertainty: number }>;
export declare function storyEndBlock(document: AnalysisDocument): number;
export interface TempoScene { afterStory?: true }
export type TempoResult = Omit<AnalysisResult, 'modelVersion' | 'scenes' | 'calibrated'> & {
  modelVersion: typeof TEMPO_MODEL_VERSION;
  coreModelVersion: string;
  calibrated: false;
  tempo: { wordsPerMinute: number; basis: string; storyEndBlockId: string | null };
  afterStory: { seconds: number; sceneIds: string[] } | null;
  scenes: (AnalysisResult['scenes'][number] & TempoScene)[];
  total: Span;
};
export declare function applyTempo(document: AnalysisDocument, timeline: AnalysisResult,
  options?: Partial<{ wordsPerMinute: number; totalUncertainty: number; sceneUncertainty: number }>): TempoResult;
