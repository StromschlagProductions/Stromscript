// Build-time public assets only. No personal data and no network.
import { readFile, mkdir, writeFile, cp, rm } from 'node:fs/promises';
import { createHash } from 'node:crypto';
const source = '../shared/language-tools/', target = 'public/spelling/';
const manifest = JSON.parse(await readFile(source + 'data/manifest.json', 'utf8'));
const hash = data => createHash('sha256').update(data).digest('hex');
async function verified(path, expected) {
  const data = await readFile(path);
  if (hash(data) !== expected) throw Error('Spelling asset checksum mismatch: ' + path);
  return data;
}
await rm(target,{recursive:true,force:true});
await mkdir(target + 'licenses', { recursive: true });
const aff = await verified('node_modules/dictionary-de/index.aff', manifest.dictionary.affSha256);
if (/^ICONV\s/m.test(aff.toString())) throw Error('Review updated affix compatibility');
const addition = await verified(source + 'data/capital-sharp-s.aff.txt', manifest.dictionary.compatibilityAdditionSha256);
const prepared = Buffer.concat([aff, addition]);
if (hash(prepared) !== manifest.dictionary.preparedAffSha256) throw Error('Affix mismatch');
await writeFile(target + 'de.aff', prepared);
await writeFile(target + 'de.dic', await verified('node_modules/dictionary-de/index.dic', manifest.dictionary.dicSha256));
await verified('node_modules/hunspell-wasm/wasm/hunspell.wasm', manifest.hunspell.wasmSha256);
await verified(source + 'data/hunspell-source.tar.gz', manifest.hunspell.sourceArchiveSha256);
for (const name of ['document.js', 'spelling.js', 'dictionaries.js', 'hunspell.js']) await cp(source + name, target + name);
await cp('src/spelling-worker.js', target + 'worker.js');
await mkdir(target + 'vendor/dist',{recursive:true});
for (const name of ['Hunspell.js','Utilities.js','TypedArray.js','Utf8.js','WasmMemoryManager.js']) await cp('node_modules/hunspell-wasm/dist/'+name,target+'vendor/dist/'+name);
await cp('node_modules/hunspell-wasm/wasm', target + 'vendor/wasm', {recursive:true});
await cp(source + 'licenses', target + 'licenses', {recursive:true});
await cp('../licenses/GPL-3', target + 'licenses/GPL-3.txt');
await cp(source + 'data/hunspell-source.tar.gz', target + 'hunspell-source.tar.gz');
await cp(source + 'data/capital-sharp-s.aff.txt',target + 'capital-sharp-s.aff.txt');
await cp(source + 'WEB_LICENSES.txt', target + 'LICENSES.txt');
await writeFile(target + 'manifest.json', JSON.stringify({ ...manifest, thesaurus: undefined }, null, 2));
