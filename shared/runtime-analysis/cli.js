#!/usr/bin/env node
// One UTF-8 JSON request on stdin, one response on stdout. Never log script text.
import {analyze} from './index.js';
const MAX_BYTES = 100 * 1024 * 1024;
try {
  const chunks = [];
  let size = 0;
  for await (const chunk of process.stdin) {
    size += chunk.length;
    if (size > MAX_BYTES) throw Error('Request too large');
    chunks.push(chunk);
  }
  const request = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  const result = analyze(request.document, request.options);
  process.stdout.write(JSON.stringify({ok: true, result}) + '\n');
} catch {
  process.stderr.write('Runtime analysis failed: invalid request or unsupported timing graph.\n');
  process.exitCode = 1;
}
