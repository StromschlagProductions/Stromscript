// Build-time public assets for dictation (I07). No network, no personal data.
import { readFile, mkdir, writeFile, cp, rm } from 'node:fs/promises';
import { createHash } from 'node:crypto';
const target = 'public/dictation/', runtime = 'node_modules/onnxruntime-web/dist/', name = 'ort-wasm-simd-threaded.asyncify';
const hash = data => createHash('sha256').update(data).digest('hex');
const expected = JSON.parse(await readFile('../shared/dictation/manifest.json', 'utf8'));
async function verified(path, sum) {
  const data = await readFile(path);
  if (hash(data) !== sum) throw Error('Dictation asset checksum mismatch: ' + path);
  return data;
}
await rm(target, { recursive: true, force: true });
await mkdir(target, { recursive: true });
await writeFile(target + 'transformers.min.js', await verified('node_modules/@huggingface/transformers/dist/transformers.min.js', expected.transformers));
for (const type of ['mjs', 'wasm']) await writeFile(target + name + '.' + type, await verified(runtime + name + '.' + type, expected[type]));
await cp('src/dictation/worker.js', target + 'worker.js');
await cp('../shared/dictation/LICENSES.txt', target + 'LICENSES.txt');
