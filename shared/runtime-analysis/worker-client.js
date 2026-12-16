import {validRevision} from './worker-protocol.js';

/** Copy only consumed script fields AFTER debounce, excluding private project/import payloads.
 * Source documents must be immutable snapshots until their request is dispatched/superseded.
 */
export function analysisSnapshot(document) {
  return {format: document.format, version: document.version, blocks: document.blocks.map(b => ({
    id: b.id, kind: b.kind, ...(b.role === undefined ? {} : {role: b.role}),
    runs: b.runs.map(r => [...r]),
  }))};
}

/** One calculation in flight, one newest pending snapshot; no synchronous analysis here. */
export class RuntimeWorkerClient {
  constructor({workerFactory = () => new Worker(new URL('./worker.js', import.meta.url), {type: 'module'}),
    debounceMs = 180, timeoutMs = 30000} = {}) {
    if (!Number.isFinite(debounceMs) || debounceMs < 0 || !Number.isFinite(timeoutMs) || timeoutMs <= 0)
      throw new TypeError('Invalid worker timing');
    this.factory = workerFactory;
    this.delay = debounceMs;
    this.timeout = timeoutMs;
    this.nextId = 0;
    this.disposed = false;
  }

  analyze({documentId, contentRevision, document, options, cursor}) {
    if (this.disposed) return Promise.reject(new Error('Runtime client disposed'));
    if (typeof documentId !== 'string' || !documentId || !validRevision(contentRevision))
      return Promise.reject(new TypeError('Document identity and content revision required'));
    // Invalidate immediately, including while a worker is still calculating or debounce is pending.
    this.latest?.resolve({status: 'superseded'});
    clearTimeout(this.timer);
    return new Promise((resolve, reject) => {
      const request = {type: 'runtime/analyze', requestId: ++this.nextId,
        documentId, contentRevision, document, options, cursor};
      this.latest = this.pending = {request, resolve, reject, ready: false};
      this.timer = setTimeout(() => {
        if (!this.pending) return;
        this.pending.ready = true;
        this.pump();
      }, this.delay);
    });
  }

  pump() {
    if (this.disposed || this.active || !this.pending?.ready) return;
    const job = this.active = this.pending;
    this.pending = null;
    try {
      if (!this.worker) {
        const worker = this.worker = this.factory();
        worker.addEventListener('message', event => {
          if (worker === this.worker) this.receive(event.data);
        });
        worker.addEventListener('error', () => { if (worker === this.worker) this.failed(); });
        worker.addEventListener('messageerror', () => { if (worker === this.worker) this.failed(); });
      }
      this.watchdog = setTimeout(() => this.failed(), this.timeout);
      this.worker.postMessage({...job.request, document: analysisSnapshot(job.request.document)});
      // Do not retain a full private document after posting its script projection.
      job.request.document = undefined;
    } catch { this.failed(); }
  }

  receive(response) {
    const job = this.active, request = job?.request;
    if (!request || response?.requestId !== request.requestId ||
        response.documentId !== request.documentId || response.contentRevision !== request.contentRevision ||
        !['runtime/result', 'runtime/error'].includes(response.type)) return;
    clearTimeout(this.watchdog);
    this.active = null;
    if (job === this.latest) {
      this.latest = null;
      if (response.type === 'runtime/error') job.reject(new Error('Runtime analysis failed'));
      else job.resolve({status: 'ready', ...response});
    }
    this.pump();
  }

  failed() {
    clearTimeout(this.watchdog);
    this.worker?.terminate();
    this.worker = null;
    if (this.active && this.active === this.latest) {
      this.latest.reject(new Error('Runtime worker failed or timed out'));
      this.latest = null;
    }
    this.active = null;
    this.pump();
  }

  dispose() {
    this.disposed = true;
    clearTimeout(this.timer);
    clearTimeout(this.watchdog);
    this.latest?.resolve({status: 'superseded'});
    this.worker?.terminate();
    this.worker = this.latest = this.pending = this.active = null;
  }
}
