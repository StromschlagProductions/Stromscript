import type {AnalysisDocument, AnalysisResult, Options, Span} from './index.js';

export interface Cursor {
  blockId: string;
  /** UTF-16 code units in concatenated original runs; surrogate-pair interiors are rejected. */
  offset: number;
}
export type CursorLocation = (Cursor & {
  available: true; sceneId: string; position: Span; approximate: true; method: 'word-model-prefix/1';
}) | (Cursor & {available: false; sceneId: string; reason: 'not-dialogue'});
export interface SceneSummary {sceneId: string; duration: Span; start: Span; end: Span}
export interface EditorSummary {
  calibrated: false;
  totalDuration: Span;
  scenes: SceneSummary[];
  currentScene: SceneSummary | null;
  cursor: CursorLocation | null;
}
export interface EditorResult {timeline: AnalysisResult; summary: EditorSummary}
export function locateCursor(document: AnalysisDocument, timeline: AnalysisResult, cursor: Cursor): CursorLocation;
export function editorSummary(document: AnalysisDocument, timeline: AnalysisResult, cursor?: Cursor): EditorSummary;
export function analyzeForEditor(document: AnalysisDocument, options?: Options & {cursor?: Cursor}): EditorResult;
