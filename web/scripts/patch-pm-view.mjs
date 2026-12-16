// A version- and byte-pinned dependency patch, never a renderer monkey patch.
// See patches/README.md and the retained upstream MIT license.
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
const web = fileURLToPath(new URL('../', import.meta.url));
const patch = JSON.parse(readFileSync(join(web, 'patches/prosemirror-view-1.44.3.json'), 'utf8'));
const root = dirname(dirname(fileURLToPath(import.meta.resolve('prosemirror-view'))));
const installed = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
if (installed.name !== patch.package || installed.version !== patch.version) throw Error('ProseMirror-Patch: unerwartete Version; Abhängigkeit und Patch gemeinsam prüfen.');
const hash = source => createHash('sha256').update(source).digest('hex');
const writes = [];
// Validate both module variants before writing either one. A repeated or
// interrupted install recognizes already-patched exact bytes.
for (const file of patch.files) {
  const path = join(root, file.file), source = readFileSync(path, 'utf8'), original = hash(source);
  if (original === file.patchedSha256) continue;
  if (original !== file.originalSha256) throw Error('ProseMirror-Patch: unerwarteter Quellstand; keine Änderung vorgenommen.');
  let result = source;
  for (const change of file.changes) {
    if (result.split(change.before).length !== 2) throw Error('ProseMirror-Patch: nicht eindeutige Änderungsstelle.');
    result = result.replace(change.before, change.after);
  }
  if (hash(result) !== file.patchedSha256) throw Error('ProseMirror-Patch: Ergebnisprüfung fehlgeschlagen.');
  writes.push({ path, result });
}
for (const { path, result } of writes) writeFileSync(path, result);
if (writes.length) rmSync(join(web, 'node_modules/.vite'), { recursive: true, force: true });
console.log(`ProseMirror ${patch.version}: geprüfter Dekorationspatch aktiv.`);
