import {spawnSync} from 'node:child_process';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {readFileSync} from 'node:fs';
import {createHunspellEngine} from '../hunspell.js';
const root=fileURLToPath(new URL('../',import.meta.url));
if(!process.argv[2]) throw Error('Expected native probe executable argument');
const words=['Haus','Häuser','Straße','Strasse','Öl','Äpfel','dass','daß','Hörspielskript',
 'Donaudampfschifffahrtsgesellschaft','STRAẞE','STRAẞEN','Straẞe','gegangen','Computer','E-Mail','Fehla','Zzyqvzz','geht\'s','hörn'];
const result=spawnSync(path.resolve(process.argv[2]),[path.join(root,'generated/de.aff'),path.join(root,'generated/de.dic')],
 {input:words.join('\n')+'\n',encoding:'utf8'});
assert.equal(result.status,0,result.stderr);
const native=result.stdout.trim().split(/\r?\n/u).map(s=>s==='1');
const engine=await createHunspellEngine({aff:readFileSync(path.join(root,'generated/de.aff')),dic:readFileSync(path.join(root,'generated/de.dic'))});
try {
 const wasm=words.map(word=>engine.check(word));
 assert.deepEqual(native,wasm);
 console.log(JSON.stringify({vectors:words.length,nativeWasmParity:true}));
} finally {engine.dispose();}
