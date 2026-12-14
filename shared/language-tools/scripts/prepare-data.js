// Build-time only, no fetch/network. npm ci supplies the pinned Hunspell data.
import {readFile,mkdir,writeFile,cp} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
const root = new URL('../',import.meta.url), output = new URL('generated/',root);
const manifest = JSON.parse(await readFile(new URL('data/manifest.json',root),'utf8'));
const sha = data => createHash('sha256').update(data).digest('hex');
async function verified(path, hash) {
  const data = await readFile(new URL(path,root));
  if (sha(data) !== hash) throw Error('Language data checksum mismatch');
  return data;
}
await verified('data/hunspell-source.tar.gz',manifest.hunspell.sourceArchiveSha256);
const originalAff = await verified('node_modules/dictionary-de/index.aff',manifest.dictionary.affSha256);
if (/^ICONV\s/mu.test(originalAff.toString('utf8'))) throw Error('Review compatibility addition against updated affix data');
const addition = await verified('data/capital-sharp-s.aff.txt',manifest.dictionary.compatibilityAdditionSha256);
const aff = Buffer.concat([originalAff,addition]);
if (sha(aff) !== manifest.dictionary.preparedAffSha256) throw Error('Prepared dictionary checksum mismatch');
const dic = await verified('node_modules/dictionary-de/index.dic',manifest.dictionary.dicSha256);
await verified('node_modules/hunspell-wasm/wasm/hunspell.wasm',manifest.hunspell.wasmSha256);
const zipped = await verified('data/openthesaurus.txt.gz',manifest.thesaurus.gzipSha256);
const text = gunzipSync(zipped);
if (sha(text) !== manifest.thesaurus.textSha256) throw Error('Thesaurus content checksum mismatch');
await mkdir(output,{recursive:true});
await writeFile(new URL('de.aff',output),aff);
await writeFile(new URL('de.dic',output),dic);
await writeFile(new URL('openthesaurus.txt',output),text);
await cp(new URL('node_modules/hunspell-wasm/dist/',root),new URL('vendor/hunspell/dist/',output),{recursive:true});
await cp(new URL('node_modules/hunspell-wasm/wasm/',root),new URL('vendor/hunspell/wasm/',output),{recursive:true});
await cp(new URL('data/hunspell-source.tar.gz',root),new URL('hunspell-source.tar.gz',output));
await cp(new URL('licenses/',root),new URL('licenses/',output),{recursive:true});
await cp(new URL('../../licenses/GPL-3',root),new URL('licenses/GPL-3.txt',output));
await cp(new URL('data/manifest.json',root),new URL('manifest.json',output));
console.log(JSON.stringify({affBytes:aff.length,dicBytes:dic.length,thesaurusBytes:text.length,verified:true}));
