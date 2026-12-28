import {readFile,writeFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {createHash} from 'node:crypto';
import {zipSync,strToU8} from 'fflate';
import wabtFactory from 'wabt';
import {validateManifest} from '../src/extensions/package.ts';
const [source,output]=process.argv.slice(2);if(!source||!output)throw Error('Aufruf: node scripts/package-plugin.mjs <Pluginordner> <Ausgabe.stromplugin>');
const root=resolve(source),manifest=validateManifest(JSON.parse(await readFile(join(root,'manifest.json'),'utf8')));let wasm;
try{wasm=new Uint8Array(await readFile(join(root,'plugin.wasm')));}catch(error){if(error.code!=='ENOENT')throw error;const wabt=await wabtFactory(),module=wabt.parseWat('plugin.wat',await readFile(join(root,'plugin.wat'),'utf8'));wasm=module.toBinary({}).buffer;module.destroy();}
const compiled=await WebAssembly.compile(wasm);for(const i of WebAssembly.Module.imports(compiled))if(i.module!=='stromscript'||!['memory','emit'].includes(i.name))throw Error('Nicht freigegebener Import.');
const bytes=zipSync({'manifest.json':strToU8(JSON.stringify(manifest)),'plugin.wasm':wasm});if(bytes.length>2*1024*1024)throw Error('Plugin-Paket zu groß.');
await writeFile(output,bytes);const offer={manifest,url:`https://raw.githubusercontent.com/StromschlagProductions/Stromscript/extensions-catalog/releases/${manifest.id}/${manifest.version}.stromplugin`,sha256:createHash('sha256').update(bytes).digest('hex')};await writeFile(output+'.offer.json',JSON.stringify(offer,null,2)+'\n');console.log('Paket und Katalogangebot erstellt: '+output);
