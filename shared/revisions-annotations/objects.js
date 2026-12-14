import {canonical,hashText,hashId,object,fail,clone} from './common.js';
import {validateState} from './state.js';
import {AnnotationBook} from './annotations.js';
const TYPES=new Set(['value','piece','snapshot','annotations']);
export class ObjectStore {
  #objects=new Map();
  async put(type,data) {
    if(!TYPES.has(type))fail('object-type');
    const payload=canonical({type,data}),id=await hashText(payload);
    if(this.#objects.has(id)&&this.#objects.get(id)!==payload)fail('object-collision');
    this.#objects.set(id,payload);return id;
  }
  get(id,type) {
    if(!hashId(id)||!this.#objects.has(id))fail('object-missing');
    const value=JSON.parse(this.#objects.get(id));if(type&&value.type!==type)fail('object-type');return value.data;
  }
  records() {return [...this.#objects].map(([id,payload])=>({id,payload}));}
  stats() {
    const types={};let bytes=0;
    for(const payload of this.#objects.values()) {bytes+=new TextEncoder().encode(payload).length;const type=JSON.parse(payload).type;types[type]=(types[type]??0)+1;}
    return {objects:this.#objects.size,bytes,types};
  }
  static async fromRecords(records) {
    if(!Array.isArray(records))fail('object-records');const store=new ObjectStore();
    for(let i=0;i<records.length;i+=64) {
      await Promise.all(records.slice(i,i+64).map(async r=>{
        if(!object(r)||!hashId(r.id)||typeof r.payload!=='string'||store.#objects.has(r.id))fail('object-record');
        let parsed;try{parsed=JSON.parse(r.payload);}catch{fail('object-json');}
        if(!object(parsed)||!TYPES.has(parsed.type)||Object.keys(parsed).sort().join(',')!=='data,type'||canonical(parsed)!==r.payload||await hashText(r.payload)!==r.id)fail('object-integrity');
        if(store.#objects.has(r.id))fail('object-duplicate');store.#objects.set(r.id,r.payload);
      }));
    }
    return store;
  }
}
async function pack(store,value) {
  const refs=[];
  async function visit(v,path) {
    if(typeof v==='string'&&v.length>=4096) {refs.push({path,id:await store.put('value',v)});return null;}
    if(Array.isArray(v)) {const result=[];for(let i=0;i<v.length;i++)result.push(await visit(v[i],[...path,i]));return result;}
    if(object(v)) {const pairs=[];for(const k of Object.keys(v))pairs.push([k,await visit(v[k],[...path,k])]);return Object.fromEntries(pairs);}
    return v;
  }
  return {value:await visit(value,[]),refs};
}
function unpack(store,packed) {
  if(!object(packed)||!Array.isArray(packed.refs)||!Object.hasOwn(packed,'value'))fail('packed-shape');
  if(Object.keys(packed).sort().join(',')!=='refs,value')fail('packed-field');
  let value=clone(packed.value);const paths=new Set();
  for(const ref of packed.refs) {
    if(!object(ref)||!Array.isArray(ref.path)||!hashId(ref.id)||paths.has(JSON.stringify(ref.path)))fail('packed-reference');
    if(Object.keys(ref).sort().join(',')!=='id,path'||ref.path.some(k=>typeof k!=='string'&&!Number.isSafeInteger(k)))fail('packed-reference');
    paths.add(JSON.stringify(ref.path));const content=store.get(ref.id,'value');if(typeof content!=='string')fail('packed-value');
    if(!ref.path.length) {if(value!==null)fail('packed-placeholder');value=content;continue;}
    let target=value;
    for(const key of ref.path.slice(0,-1)) {if((!object(target)&&!Array.isArray(target))||!Object.hasOwn(target,key))fail('packed-path');target=target[key];}
    const key=ref.path.at(-1);
    if((!object(target)&&!Array.isArray(target))||!Object.hasOwn(target,key)||target[key]!==null)fail('packed-placeholder');
    Object.defineProperty(target,key,{value:content,writable:true,enumerable:true,configurable:true});
  }
  return value;
}
export async function storeState(store,input) {
  const state=clone(validateState(input));new AnnotationBook(state.annotations);
  const blocks=[];
  for(let i=0;i<state.document.blocks.length;i+=64)blocks.push(...await Promise.all(state.document.blocks.slice(i,i+64).map(async b=>store.put('piece',await pack(store,b)))));
  const metadata={...state.document};delete metadata.blocks;
  const body={...state};delete body.document;
  const documentMeta=await store.put('piece',await pack(store,metadata));
  const stateMeta=await store.put('piece',await pack(store,body));
  return store.put('snapshot',{schemaVersion:1,blocks,documentMeta,stateMeta});
}
export function readState(store,root) {
  const manifest=store.get(root,'snapshot');
  if(!object(manifest)||manifest.schemaVersion!==1||!Array.isArray(manifest.blocks)||!hashId(manifest.documentMeta)||!hashId(manifest.stateMeta))fail('snapshot-shape');
  if(Object.keys(manifest).sort().join(',')!=='blocks,documentMeta,schemaVersion,stateMeta')fail('snapshot-field');
  const metadata=unpack(store,store.get(manifest.documentMeta,'piece'));
  const state=unpack(store,store.get(manifest.stateMeta,'piece'));
  if(!object(metadata)||Object.hasOwn(metadata,'blocks')||!object(state)||Object.hasOwn(state,'document'))fail('snapshot-metadata');
  state.document={...metadata,blocks:manifest.blocks.map(ref=>unpack(store,store.get(ref,'piece')))};
  validateState(state);new AnnotationBook(state.annotations);return state;
}
