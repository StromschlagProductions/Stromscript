import {analyzeForEditor} from './editor.js';
import {validIdentity} from './worker-protocol.js';

/** Injectable only for isolated tests. Never return exception messages or script content. */
export function handleRuntimeRequest(request, calculate = analyzeForEditor) {
  if (!validIdentity(request) || request.type !== 'runtime/analyze')
    return null;
  const identity = {requestId: request.requestId, documentId: request.documentId,
    contentRevision: request.contentRevision};
  try {
    const result = calculate(request.document, {...request.options, cursor: request.cursor});
    return {type: 'runtime/result', ...identity, result};
  } catch {
    return {type: 'runtime/error', ...identity, code: 'ANALYSIS_FAILED'};
  }
}
