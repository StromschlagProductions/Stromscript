import {test} from 'node:test';
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
import {RuntimeWorkerClient} from '../worker-client.js';
import {handleRuntimeRequest} from '../worker-handler.js';
import {shortDocument, longDocument, syntheticId as id} from '../fixtures/editor-synthetic.js';
import {analyzeForEditor} from '../editor.js';

class FakeWorker {
  listeners = {}; sent = []; terminated = false;
  addEventListener(type, fn) { this.listeners[type] = fn; }
  postMessage(message) { this.sent.push(structuredClone(message)); }
  emit(message) { this.listeners.message({data: message}); }
  finish(index = this.sent.length - 1) { this.emit(handleRuntimeRequest(this.sent[index])); }
  terminate() { this.terminated = true; }
}
const request = (revision = 1, documentId = 'synthetic-project') => ({documentId,
  contentRevision: revision, document: shortDocument(), cursor: {blockId: id(4), offset: 2}});
async function until(predicate) {
  for (let i = 0; i < 100; i++) { if (predicate()) return; await delay(2); }
  assert.fail('Timed out waiting for isolated worker test');
}
const setup = (t, options = {}) => {
  const worker = new FakeWorker(), client = new RuntimeWorkerClient({workerFactory: () => worker,
    debounceMs: 0, ...options});
  t.after(() => client.dispose());
  return {worker, client};
};

test('real handler preserves baseline output and identity; never reflects private exception text', () => {
  const r = {type: 'runtime/analyze', requestId: 1, ...request()};
  const response = handleRuntimeRequest(r);
  assert.equal(response.documentId, r.documentId);
  assert.equal(response.contentRevision, 1);
  assert.deepEqual(response.result, analyzeForEditor(r.document, {cursor: r.cursor}));
  const error = handleRuntimeRequest(r, () => { throw Error('SYNTHETIC PRIVATE TEXT'); });
  assert.equal(error.code, 'ANALYSIS_FAILED');
  assert.ok(!JSON.stringify(error).includes('PRIVATE TEXT'));
  assert.equal(handleRuntimeRequest({...r, contentRevision: null}), null);
  assert.equal(handleRuntimeRequest({...r, type: 'other'}), null);
});

test('debounce dispatches just the latest snapshot; keeps project/import data out of worker', async t => {
  const {client, worker} = setup(t, {debounceMs: 15});
  const first = client.analyze(request(1)), next = client.analyze(request(2));
  assert.deepEqual(await first, {status: 'superseded'});
  assert.equal(worker.sent.length, 0);
  await until(() => worker.sent.length === 1);
  assert.equal(worker.sent[0].contentRevision, 2);
  assert.ok(!JSON.stringify(worker.sent).includes('SYNTHETIC-PRIVATE'));
  worker.finish();
  assert.equal((await next).status, 'ready');
});

test('edits during calculation invalidate immediately and coalesce into one newest pending job', async t => {
  const {client, worker} = setup(t);
  const first = client.analyze({...request(1), document: longDocument(5000)});
  await until(() => worker.sent.length === 1);
  const discarded = [];
  for (let i = 2; i < 50; i++) discarded.push(client.analyze(request(i)));
  const latest = client.analyze(request(50));
  assert.equal((await first).status, 'superseded');
  assert.ok((await Promise.all(discarded)).every(r => r.status === 'superseded'));
  await delay(5);
  assert.equal(worker.sent.length, 1);
  worker.finish(0); // simulated held long calculation completes after edits
  await until(() => worker.sent.length === 2);
  assert.equal(worker.sent[1].contentRevision, 50);
  worker.emit(handleRuntimeRequest(worker.sent[0])); // late duplicate must not release job 50
  assert.equal(client.active.request.contentRevision, 50);
  worker.finish(1);
  const response = await latest;
  assert.equal(response.contentRevision, 50);
  assert.equal(response.status, 'ready');
});

test('document switch at same revision, mismatched identities and cursor updates cannot accept old responses', async t => {
  const {client, worker} = setup(t);
  const a = client.analyze(request(1, 'A'));
  await until(() => worker.sent.length === 1);
  const b = client.analyze(request(1, 'B'));
  await delay(5);
  worker.finish(0);
  await until(() => worker.sent.length === 2);
  const good = handleRuntimeRequest(worker.sent[1]);
  for (const bad of [{...good, documentId: 'A'}, {...good, contentRevision: 0}, {...good, requestId: 1}])
    worker.emit(bad);
  assert.ok(client.active);
  const c = client.analyze({...request(1, 'B'), cursor: {blockId: id(4), offset: 5}});
  worker.emit(good);
  assert.equal((await a).status, 'superseded');
  assert.equal((await b).status, 'superseded');
  await until(() => worker.sent.length === 3);
  worker.finish();
  assert.equal((await c).result.summary.cursor.offset, 5);
});

test('worker analysis errors, platform failure, postMessage failure and timeout settle requests', async t => {
  const {client, worker} = setup(t);
  const invalid = client.analyze({...request(), document: {blocks: []}});
  const rejected = assert.rejects(invalid, /analysis failed/);
  await until(() => worker.sent.length === 1);
  worker.finish(); await rejected;
  const pending = client.analyze(request(2));
  const failed = assert.rejects(pending, /worker failed/);
  await until(() => worker.sent.length === 2);
  worker.listeners.error(); await failed;
  assert.ok(worker.terminated);
  const broken = new RuntimeWorkerClient({debounceMs: 0,
    workerFactory: () => { throw Error('not supported'); }});
  await assert.rejects(broken.analyze(request()), /worker failed/); broken.dispose();
  const throwingWorker = new FakeWorker();
  throwingWorker.postMessage = () => { throw Error('clone failed'); };
  const cloning = new RuntimeWorkerClient({debounceMs: 0, workerFactory: () => throwingWorker});
  await assert.rejects(cloning.analyze(request()), /worker failed/); cloning.dispose();
  const timed = new RuntimeWorkerClient({debounceMs: 0, timeoutMs: 10, workerFactory: () => new FakeWorker()});
  await assert.rejects(timed.analyze(request()), /timed out/); timed.dispose();
});

test('dispose settles pending and active jobs; invalid identity never schedules analysis', async t => {
  const {client, worker} = setup(t);
  for (const contentRevision of [undefined, null, '', -1, 1.5, Infinity])
    await assert.rejects(client.analyze({...request(), contentRevision}));
  assert.equal(worker.sent.length, 0);
  const a = client.analyze(request());
  await until(() => worker.sent.length === 1);
  const b = client.analyze(request(2));
  client.dispose();
  assert.equal((await a).status, 'superseded'); assert.equal((await b).status, 'superseded');
  assert.ok(worker.terminated);
  worker.finish(0);
  await assert.rejects(client.analyze(request(3)), /disposed/);
});
