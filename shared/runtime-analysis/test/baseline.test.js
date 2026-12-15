import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {analyze} from '../index.js';
import {analyzeForEditor} from '../editor.js';
import {handleRuntimeRequest} from '../worker-handler.js';
import {baselineCases} from '../fixtures/baseline-cases.js';

const digest = value => createHash('sha256').update(value).digest('hex');
const baseline = JSON.parse(readFileSync(new URL('../fixtures/baseline-v1.json', import.meta.url)));

test('model source remains byte-identical to frozen runtime-analysis branch', () => {
  assert.equal(digest(readFileSync(new URL('../index.js', import.meta.url))), baseline.coreSha256);
});

test('all frozen full-result digests match core, cursor wrapper and worker handler', () => {
  for (const [i, c] of baselineCases().entries()) {
    const expected = baseline.cases.find(b => b.name === c.name);
    const result = analyze(c.document, c.options);
    assert.equal(digest(JSON.stringify(result)), expected.resultSha256, c.name);
    assert.deepEqual(analyzeForEditor(c.document, c.options).timeline, result);
    const response = handleRuntimeRequest({type: 'runtime/analyze', requestId: i + 1,
      documentId: 'synthetic', contentRevision: i, document: c.document, options: c.options});
    assert.equal(response.type, 'runtime/result');
    assert.deepEqual(response.result.timeline, result);
  }
});
