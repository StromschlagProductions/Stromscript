import type {AnalysisDocument, Options} from './index.js';
import type {Cursor, EditorResult} from './editor.js';

export interface AnalysisRequest {
  documentId: string;
  /** Unique immutable content version, including undo/redo; not a save counter or cursor offset. */
  contentRevision: string | number;
  document: AnalysisDocument;
  options?: Options;
  cursor?: Cursor;
}
export interface WorkerLike {
  postMessage(message: unknown): void;
  addEventListener(type: 'message' | 'error' | 'messageerror', listener: (event: any) => void): void;
  terminate(): void;
}
export type WorkerOutcome = {status: 'superseded'} | {
  status: 'ready'; type: 'runtime/result'; requestId: number;
  documentId: string; contentRevision: string | number; result: EditorResult;
};
export function analysisSnapshot(document: AnalysisDocument): AnalysisDocument;
export class RuntimeWorkerClient {
  constructor(options?: {workerFactory?: () => WorkerLike; debounceMs?: number; timeoutMs?: number});
  analyze(request: AnalysisRequest): Promise<WorkerOutcome>;
  dispose(): void;
}
