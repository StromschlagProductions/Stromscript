export class RevisionError extends Error {
  constructor(code) { super(code);this.name='RevisionError';this.code=code; }
}
export const fail = code => {throw new RevisionError(code);};
export const object = v => v !== null && typeof v === 'object' && !Array.isArray(v);
export const id = v => typeof v === 'string' && v.length > 0 && v.length <= 300;
export const hashId = v => typeof v === 'string' && /^[a-f0-9]{64}$/u.test(v);
export const clone = v => structuredClone(v);
export const textOf = b => b.runs.map(r=>r[0]).join('');
export const now = () => new Date().toISOString();
export function date(v) { return typeof v === 'string' && !Number.isNaN(Date.parse(v)) && new Date(v).toISOString() === v; }
export function jsonValue(v,depth=0,ancestors=new Set()) {
  if(depth>128)fail('json-depth');
  if(v===null || typeof v==='boolean')return;
  if(typeof v==='number') {if(!Number.isFinite(v))fail('json-number');return;}
  if(typeof v==='string') {if(!v.isWellFormed())fail('json-unicode');return;}
  if(!object(v) && !Array.isArray(v))fail('json-type');
  if(!Array.isArray(v) && ![Object.prototype,null].includes(Object.getPrototypeOf(v)))fail('json-prototype');
  if(ancestors.has(v))fail('json-cycle');
  ancestors.add(v);
  if(Array.isArray(v)) {for(let i=0;i<v.length;i++)jsonValue(v[i],depth+1,ancestors);}
  else for(const key of Object.keys(v)) {if(!key.isWellFormed())fail('json-unicode');jsonValue(v[key],depth+1,ancestors);}
  ancestors.delete(v);
}
function encoded(v) {
  if(Array.isArray(v))return '['+v.map(encoded).join(',')+']';
  if(object(v))return '{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+encoded(v[k])).join(',')+'}';
  return JSON.stringify(v);
}
export function canonical(v) {jsonValue(v);return encoded(v);}
export const equal = (a,b) => canonical(a) === canonical(b);
export async function hashText(text) {
  const digest=await globalThis.crypto.subtle.digest('SHA-256',new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map(n=>n.toString(16).padStart(2,'0')).join('');
}
export const fingerprint = v => hashText(canonical(v));
export function boundary(text,n) {
  return Number.isInteger(n) && n>=0 && n<=text.length && !(n>0 && n<text.length &&
    /[\uD800-\uDBFF]/u.test(text[n-1]) && /[\uDC00-\uDFFF]/u.test(text[n]));
}
export function validateDocument(doc,{allowEmpty=false}={}) {
  if(!object(doc)||doc.format!=='stromscript'||![1,2].includes(doc.version)||!Array.isArray(doc.blocks)||
    (!allowEmpty&&!doc.blocks.length)||doc.blocks.length>100000)fail('document-shape');
  if(doc.project!==undefined&&!object(doc.project))fail('document-project');
  if(doc.project?.roles!==undefined&&(!object(doc.project.roles)||Object.entries(doc.project.roles).some(([key,value])=>!id(key)||!object(value)||typeof value.name!=='string')))fail('document-role-register');
  if(doc.speakers!==undefined&&(!object(doc.speakers)||Object.entries(doc.speakers).some(([key,value])=>!id(key)||typeof value!=='string')))fail('document-speakers');
  const ids=new Set();
  for(const b of doc.blocks) {
    if(!object(b)||!id(b.id)||ids.has(b.id)||!Number.isInteger(b.kind)||b.kind<0||b.kind>10||!Array.isArray(b.runs)||
      b.runs.some(r=>!Array.isArray(r)||![3,4].includes(r.length)||typeof r[0]!=='string'||r.slice(1).some(v=>typeof v!=='boolean')||/[\r\n\u2029]/u.test(r[0]))||
      (b.role!==undefined&&!id(b.role)))fail('document-block');
    if(b.kind===2&&textOf(b).trim()&&!id(b.role))fail('document-role');
    ids.add(b.id);
  }
  jsonValue(doc);return doc;
}
export function structure(doc,{allowEmpty=false}={}) {
  validateDocument(doc,{allowEmpty});
  const scenes=[],takes=[],byId=new Map(),blocks=[];
  let scene=null,take=null;
  for(let i=0;i<doc.blocks.length;i++) {
    const block=doc.blocks[i];
    if(block.kind===0) {scene={id:block.id,start:i,end:doc.blocks.length,blocks:[],takes:[]};if(scenes.length)scenes.at(-1).end=i;scenes.push(scene);if(take)take.end=i;take=null;}
    if(block.kind===2) {
      if(take)take.end=i;take=null;
      if(textOf(block).trim()) {take={id:block.id,sceneId:scene?.id??null,roleId:block.role,start:i,end:doc.blocks.length,blocks:[]};takes.push(take);scene?.takes.push(take.id);}
    }
    const row={block,index:i,sceneId:scene?.id??null,takeId:take?.id??null,roleId:take?.roleId??null};
    blocks.push(row);byId.set(block.id,row);scene?.blocks.push(block.id);take?.blocks.push(block.id);
  }
  return {scenes,takes,blocks,byId};
}
export function selectBlockIds(doc,selection) {
  const s=structure(doc);if(!object(selection))fail('selection');
  let ids=[];
  if(selection.type==='blocks')ids=selection.ids;
  else if(['scenes','takes'].includes(selection.type)) {
    if(!Array.isArray(selection.ids)||!selection.ids.length)fail('selection');
    const items=selection.type==='scenes'?s.scenes:s.takes;
    for(const key of selection.ids) {const item=items.find(v=>v.id===key);if(!item)fail('selection-missing');ids.push(...item.blocks);}
  } else if(selection.type==='range') {
    const from=s.byId.get(selection.fromBlockId)?.index,to=s.byId.get(selection.toBlockId)?.index;
    if(from===undefined||to===undefined||from>to)fail('selection-range');ids=doc.blocks.slice(from,to+1).map(b=>b.id);
  } else fail('selection');
  if(!Array.isArray(ids)||!ids.length||ids.some(v=>!id(v)||!s.byId.has(v)))fail('selection-missing');
  const wanted=new Set(ids);return doc.blocks.filter(b=>wanted.has(b.id)).map(b=>b.id);
}
