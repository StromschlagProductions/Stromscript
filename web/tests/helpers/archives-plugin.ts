import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {zipSync,strToU8} from 'fflate';
import wabtFactory from 'wabt';
import type {Offer} from '../../src/extensions/package';
/** Compile the actual shipped module, never a substitute form/test plugin. */
export async function archivesPlugin(){const manifest=JSON.parse(await readFile(new URL('../../../plugins/the-archives/manifest.json',import.meta.url),'utf8')),source=await readFile(new URL('../../../plugins/the-archives/plugin.wat',import.meta.url),'utf8'),wabt=await wabtFactory(),module=wabt.parseWat('the-archives.wat',source),wasm=module.toBinary({}).buffer;module.destroy();const bytes=zipSync({'manifest.json':strToU8(JSON.stringify(manifest)),'plugin.wasm':wasm}),offer:Offer={manifest,url:`https://raw.githubusercontent.com/StromschlagProductions/Stromscript/extensions-catalog/releases/${manifest.id}/${manifest.version}.stromplugin`,sha256:createHash('sha256').update(bytes).digest('hex')};return {offer,bytes};}
