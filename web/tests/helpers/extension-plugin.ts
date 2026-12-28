import wabtFactory from 'wabt';
import {zipSync,strToU8} from 'fflate';
import {createHash} from 'node:crypto';
import type {Offer,Manifest} from '../../src/extensions/package';
export const catalogURL='https://raw.githubusercontent.com/StromschlagProductions/Stromscript/extensions-catalog/catalog.json';
export async function testPlugin(version='1.0.0',options:{trap?:boolean;incompatible?:boolean;invalidView?:boolean;spin?:boolean}={}){
 const manifest:Manifest={format:'stromscript.plugin',formatVersion:1,apiVersion:1,id:'de.stromscript.internal-proof',name:'Interner Architekturtest',description:'Nur synthetische Testdaten, kein öffentliches Angebot.',icon:'◇',version,host:{min:options.incompatible?'99.0.0':'1.7.0',maxExclusive:options.incompatible?'100.0.0':'2.0.0'},permissions:['storage'],main:'plugin.wasm'};
 const view={title:'Prüfansicht '+version,text:'Isoliertes WebAssembly-Modul. Eigene Daten bleiben erhalten.',fields:[{key:'draft',label:'Eigener Testentwurf',kind:options.invalidView?'script':'textarea'}]};
 const entries=[{id:'home',kind:'navigation',label:'Plugin-Prüfansicht',view},{id:'side',kind:'sidebar',label:'Plugin-Reiter',view},{id:'menu',kind:'menu',label:'Plugin-Fenster',view},{id:'context',kind:'context',label:'Plugin-Kontext',view},{id:'key',kind:'shortcut',label:'Plugin-Kürzel',shortcut:'Ctrl+Alt+Shift+Y',view},{id:'settings',kind:'settings',label:'Plugin-Einstellungen',view},{id:'help',kind:'help',label:'Plugin-Hilfe',body:'Interne Hilfeseite für die sichere Host-Schnittstelle.'}];
 const messages=entries.map(entry=>JSON.stringify({op:'register',entry}));let at=4096;
 const data=messages.map(message=>{const bytes=Buffer.from(message),offset=at;at+=bytes.length+1;return {offset,length:bytes.length,literal:[...bytes].map(b=>'\\'+b.toString(16).padStart(2,'0')).join('')};});
 const wat=`(module (import "stromscript" "memory" (memory 16 256)) (import "stromscript" "emit" (func $emit (param i32 i32))) (export "memory" (memory 0)) (func (export "allocate") (param i32) (result i32) i32.const 32768) ${data.map(d=>`(data (i32.const ${d.offset}) "${d.literal}")`).join(' ')} (func (export "handle") (param $ptr i32) (param i32) ${options.trap?'unreachable':options.spin?'(loop $forever br $forever)':`(if (i32.eq (i32.load8_u (i32.add (local.get $ptr) (i32.const 9))) (i32.const 97)) (then ${data.map(d=>`i32.const ${d.offset} i32.const ${d.length} call $emit`).join(' ')}))`}))`;
 const wabt=await wabtFactory(),module=wabt.parseWat('internal-proof.wat',wat);const wasm=module.toBinary({}).buffer;module.destroy();
 const bytes=zipSync({'manifest.json':strToU8(JSON.stringify(manifest)),'plugin.wasm':wasm});const offer:Offer={manifest,url:'https://raw.githubusercontent.com/StromschlagProductions/Stromscript/extensions-catalog/releases/internal-proof/'+version+'.stromplugin',sha256:createHash('sha256').update(bytes).digest('hex')};return {offer,bytes};
}
