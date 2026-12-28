import {unzipSync,strFromU8} from 'fflate';
export const API_VERSION=2;
export const permissions=['storage','project.read','project.insert','projects.list','library','library.media','library.sync','library.capture','projects.read','projects.navigate'] as const;
export type Permission=typeof permissions[number];
export type Manifest={format:'stromscript.plugin';formatVersion:1;apiVersion:1|2;id:string;name:string;description:string;icon:string;version:string;host:{min:string;maxExclusive:string};permissions:Permission[];main:'plugin.wasm'};
export type Offer={manifest:Manifest;url:string;sha256:string};
export const catalogURL='https://raw.githubusercontent.com/StromschlagProductions/Stromscript/extensions-catalog/catalog.json';
const root='https://raw.githubusercontent.com/StromschlagProductions/Stromscript/extensions-catalog/';
export function compareVersion(a:string,b:string){const parse=(s:string)=>{if(!/^\d{1,5}\.\d{1,5}\.\d{1,5}$/.test(s))throw Error('Ungültige Versionsnummer.');return s.split('.').map(Number);};const x=parse(a),y=parse(b);return x[0]-y[0]||x[1]-y[1]||x[2]-y[2];}
export function validateManifest(m:any,host?:string):Manifest{
 if(m?.format!=='stromscript.plugin'||m.formatVersion!==1||![1,2].includes(m.apiVersion)||!/^de\.stromscript\.[a-z][a-z0-9.-]{0,100}$/.test(m.id)||typeof m.name!=='string'||!m.name.length||m.name.length>100||typeof m.description!=='string'||m.description.length>1000||typeof m.icon!=='string'||m.icon.length>8||m.main!=='plugin.wasm'||!Array.isArray(m.permissions)||m.permissions.some((p:any)=>!permissions.includes(p)))throw Error('Ungültiges Plugin-Manifest oder nicht unterstützte Schnittstelle.');
 if(m.apiVersion===1&&m.permissions.some((p:string)=>p.startsWith('library')||p==='projects.read'||p==='projects.navigate'))throw Error('Diese Berechtigungen benötigen API 2.');compareVersion(m.version,m.version);if(!m.host)throw Error('Host-Version fehlt.');if(compareVersion(m.host.min,m.host.maxExclusive)>=0)throw Error('Ungültiger Host-Versionsbereich.');if(host&&(compareVersion(host,m.host.min)<0||compareVersion(host,m.host.maxExclusive)>=0))throw Error('Diese Erweiterung ist mit der geladenen STROMSCRIPT-Version nicht kompatibel.');return m;
}
export function trustedOffer(o:Offer,host?:string){validateManifest(o.manifest,host);const url=new URL(o.url);if(!url.href.startsWith(root+'releases/')||url.search||url.hash||!/^([a-f0-9]{64})$/.test(o.sha256)||!url.pathname.endsWith('.stromplugin'))throw Error('Die Erweiterung stammt nicht aus dem freigegebenen STROMSCRIPT-Katalog.');return o;}
export async function digest(bytes:Uint8Array){return [...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes as Uint8Array<ArrayBuffer>))].map(b=>b.toString(16).padStart(2,'0')).join('');}
export async function unpack(bytes:Uint8Array,offer:Offer,host:string){
 trustedOffer(offer,host);if(bytes.byteLength>2*1024*1024||await digest(bytes)!==offer.sha256)throw Error('Die Integrität des Plugin-Pakets wurde nicht bestätigt.');
 const files=unzipSync(bytes,{filter:f=>{if(f.originalSize>2*1024*1024)throw Error('Plugin-Ressource zu groß.');return true;}});
 if(Object.keys(files).some(n=>n.includes('..')||n.startsWith('/')||n.includes('\\')||!['manifest.json','plugin.wasm'].includes(n)))throw Error('Nicht unterstützte Plugin-Ressource.');
 if(!files['manifest.json']||files['manifest.json'].length>16384||!files['plugin.wasm'])throw Error('Plugin-Paket ist unvollständig.');
 const manifest=validateManifest(JSON.parse(strFromU8(files['manifest.json'])),host);
 if(JSON.stringify(manifest)!==JSON.stringify(offer.manifest))throw Error('Katalog und Paketmanifest stimmen nicht überein.');
 return {manifest,wasm:files['plugin.wasm']};
}
