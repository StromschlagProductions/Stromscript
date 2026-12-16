export interface Span { low: number; estimate: number; high: number | null }
export interface Config {
  wordsPerMinute: number;
  slowFactor: number;
  fastFactor: number;
  speechUncertainty: number;
  sentencePause: number;
  clausePause: number;
  roleGap: number;
  sceneGap: number;
  unknownPause: number;
  unknownSound: number;
  unknownMusic: number;
  unknownAtmosphere: number;
  unknownAction: number;
}
export interface AnalysisDocument {
  format: 'stromscript';
  version: 1 | 2;
  blocks: Array<{
    id: string;
    kind: number;
    role?: string;
    runs: Array<[string, boolean, boolean, boolean?]>;
  }>;
}
export interface Placement {
  mode: 'sequence' | 'parallel' | 'scene';
  /** Earlier event ID in the same scene; scene beds cannot be anchors. */
  anchorId?: string;
  edge?: 'start' | 'end';
  offset?: number;
}
export interface Annotations {
  version: 1;
  roleWordsPerMinute?: Record<string, number>;
  blocks?: Record<string, {
    duration?: number | Span;
    placement?: Placement;
    wordsPerMinute?: number;
  }>;
}
export interface Options { config?: Partial<Config>; annotations?: Annotations }
export interface Diagnostic { code: string; blockId: string }
export interface RuntimeEvent {
  id: string;
  sourceBlockId: string;
  kind: 'dialogue' | 'pause' | 'action' | 'atmosphere' | 'sfx' | 'music' | 'transition';
  trackId: string;
  words: number;
  /** null only for a normalized scene bed; scheduler replaces it with scene duration. */
  duration: Span | null;
  placement: Placement;
  takeId?: string;
  roleId?: string;
  wordsPerMinute?: number;
  evidence: string[];
}
export interface TakeIdentity {
  id: string;
  sceneId: string;
  roleId: string | null;
  number: number;
}
export interface NormalizedTimeline {
  schemaVersion: 1;
  modelVersion: typeof MODEL_VERSION;
  config: Config;
  scenes: Array<{id: string; implicit?: boolean; events: RuntimeEvent[]}>;
  takes: TakeIdentity[];
  diagnostics: Diagnostic[];
}
export interface ScheduledEvent extends Omit<RuntimeEvent, 'duration'> {
  sceneId: string;
  start: Span;
  end: Span;
  duration: Span;
}
export interface AnalysisResult {
  schemaVersion: 1;
  modelVersion: typeof MODEL_VERSION;
  config: Config;
  calibrated: false;
  total: Span;
  words: number;
  speechDuration: Span;
  scenes: Array<{
    id: string; implicit: boolean; start: Span; end: Span; duration: Span;
    words: number; eventIds: string[];
  }>;
  takes: Array<TakeIdentity & {
    start: Span | null; end: Span | null; duration: Span; words: number;
    speechDuration: Span; eventIds: string[];
  }>;
  events: ScheduledEvent[];
  diagnostics: Diagnostic[];
  coverage: {unresolvedDirections: number; unknownDurations: number; assumedPlacements: number};
}
export const MODEL_VERSION: 'runtime-analysis/1';
export const DEFAULT_CONFIG: Readonly<Config>;
export function configure(config?: Partial<Config>): Config;
export function countWords(text: string): number;
export function estimateSpeech(text: string, wordsPerMinute?: number, config?: Partial<Config>): {
  words: number; sentenceStops: number; clauseStops: number; duration: Span;
};
export function normalizeDocument(document: AnalysisDocument, options?: Options): NormalizedTimeline;
export function scheduleTimeline(input: NormalizedTimeline): AnalysisResult;
export function analyze(document: AnalysisDocument, options?: Options): AnalysisResult;
