import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cpuSummary, mainThreadSummary } from './profile-summary.mjs';
test('sampling weights are time based, ancestor costs overlap and URLs never enter the summary', () => {
  const result = cpuSummary({ nodes: [
    { id: 1, callFrame: { functionName: 'root', url: 'PRIVATE_URL' }, children: [2] },
    { id: 2, callFrame: { functionName: 'work', lineNumber: 8, columnNumber: 9, url: 'PRIVATE_URL' } }
  ], samples: [2, 1, 2], timeDeltas: [1000, 7000, 2000] });
  assert.equal(result.sampledMs, 10);
  assert.deepEqual(result.bySelf.map(frame => [frame.name, frame.selfMs, frame.inclusiveMs]), [['root', 7, 10], ['work', 3, 3]]);
  assert.ok(!JSON.stringify(result).includes('PRIVATE'));
});
test('trace attribution distinguishes renderer main thread and ignores payloads and overlapping incomplete events', () => {
  const result = mainThreadSummary({ traceEvents: [
    { ph: 'M', name: 'thread_name', pid: 1, tid: 2, args: { name: 'CrRendererMain' } },
    { ph: 'X', name: 'Layout', pid: 1, tid: 2, dur: 3000, args: { secret: 'PRIVATE' } },
    { ph: 'X', name: 'Layout', pid: 1, tid: 2, dur: 9000 },
    { ph: 'X', name: 'Layout', pid: 1, tid: 3, dur: 999999 },
    { ph: 'B', name: 'Paint', pid: 1, tid: 2 },
    { ph: 'X', name: 'PRIVATE', pid: 1, tid: 2, dur: 999999 }
  ] });
  assert.deepEqual(result, [{ name: 'Layout', count: 2, inclusiveMs: 12, longestMs: 9 }]);
});
