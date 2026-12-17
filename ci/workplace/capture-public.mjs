// Read-only capture of the currently served OLD program, never of browser/user data.
import {mkdir, writeFile} from 'node:fs/promises';
import {resolve, dirname, sep} from 'node:path';
import {createHash} from 'node:crypto';
const folder = resolve(process.argv[2]);
const origin = 'https://larseickstaedt.de';
const fetchBytes = async path => {
  for (let attempt = 0; attempt < 3; attempt++) {
    const pause = () => new Promise(resolve => setTimeout(resolve, (attempt + 1) * 1000));
    let response;
    try { response = await fetch(origin+path, {cache:'no-store',signal:AbortSignal.timeout(60000)}); }
    catch (error) { if (attempt === 2) throw error; await pause(); continue; }
    if ([408,429,500,502,503,504].includes(response.status) && attempt < 2) {
      await response.body?.cancel(); await pause(); continue;
    }
    if (!response.ok) throw Error('Public baseline unavailable: '+response.status);
    const bytes = Buffer.from(await response.arrayBuffer());
    if (bytes.length > 10*1024*1024) throw Error('Unexpected public asset size');
    return bytes;
  }
  throw Error('Public baseline unavailable after retries');
};
const worker = await fetchBytes('/Stromscript/sw.js');
const match = worker.toString().match(/(URLS|ENTRIES)=(\[[\s\S]*?\]);/);
if (!match) throw Error('Public baseline format changed; inspect it before updating the test');
const manifest = JSON.parse(match[2]);
const paths = match[1] === 'ENTRIES' ? manifest.map(entry => entry[0]) : manifest;
if (!Array.isArray(paths) || paths.length > 300) throw Error('Invalid public manifest');
const entries = [];
for (const path of new Set([...paths,'/Stromscript/sw.js'])) {
  if (typeof path !== 'string' || !/^\/Stromscript\/[\w./-]*$/.test(path) || path.includes('..')) throw Error('Invalid public path');
  const file = resolve(folder,path.slice(13) || 'index.html');
  if (!file.startsWith(folder+sep)) throw Error('Invalid baseline path');
  const bytes = path.endsWith('/sw.js') ? worker : await fetchBytes(path);
  await mkdir(dirname(file),{recursive:true}); await writeFile(file,bytes);
  entries.push({path,sha256:createHash('sha256').update(bytes).digest('hex')});
}
await writeFile(resolve(folder,'public-source.json'),JSON.stringify({url:origin+'/Stromscript/',capturedAt:new Date().toISOString(),entries},null,2));
console.log('Public baseline captured: '+entries.length+' program files; no user data');
