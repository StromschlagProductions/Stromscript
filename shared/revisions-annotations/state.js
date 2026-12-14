import {clone,object,id,jsonValue,validateDocument,structure,selectBlockIds,textOf,equal,fail} from './common.js';
import {validateAnnotation} from './annotation-model.js';

export function createState(document,{projectId=document.documentId,layoutProfile={}}={}) {
  const state={schemaVersion:1,projectId,document:clone(document),layoutProfile:clone(layoutProfile),alternatives:[],disabledBlockIds:[],annotations:[]};
  return validateState(state);
}
export function validateState(state) {
  if(!object(state)||state.schemaVersion!==1||!id(state.projectId)||!object(state.layoutProfile)||
    !Array.isArray(state.alternatives)||!Array.isArray(state.disabledBlockIds)||!Array.isArray(state.annotations))fail('state-shape');
  validateDocument(state.document);
  if(state.document.documentId!==undefined&&state.document.documentId!==state.projectId)fail('project-identity');
  jsonValue(state);
  const s=structure(state.document),ids=new Set(state.document.blocks.map(b=>b.id)),seen=new Set(),owners=new Map(s.blocks.map(r=>[r.block.id,r.takeId]));
  if(new Set(state.disabledBlockIds).size!==state.disabledBlockIds.length||state.disabledBlockIds.some(v=>!ids.has(v)))fail('disabled-reference');
  for(const group of state.alternatives) {
    const take=s.takes.find(t=>t.id===group.takeId);
    if(!take||seen.has(group.takeId)||!Array.isArray(group.variants)||!group.variants.length)fail('alternative-take');
    seen.add(group.takeId);const variants=new Set(),outside=new Set(state.document.blocks.filter((_,i)=>i<=take.start||i>=take.end).map(b=>b.id));
    for(const v of group.variants) {
      if(!object(v)||!id(v.id)||variants.has(v.id)||typeof v.label!=='string'||!v.label.trim()||!Array.isArray(v.blocks))fail('alternative-shape');
      variants.add(v.id);validateDocument({...state.document,blocks:v.blocks},{allowEmpty:true});
      if(v.blocks.some(b=>[0,2].includes(b.kind)||outside.has(b.id)))fail('alternative-collision');
      for(const b of v.blocks) {if(owners.has(b.id)&&owners.get(b.id)!==group.takeId)fail('alternative-owner-collision');owners.set(b.id,group.takeId);}
      if(v.disabledIds!==undefined&&(!Array.isArray(v.disabledIds)||new Set(v.disabledIds).size!==v.disabledIds.length||
        v.disabledIds.some(key=>!v.blocks.some(b=>b.id===key))))fail('alternative-disabled-reference');
    }
    const active=group.variants.find(v=>v.id===group.activeId);
    if(!active||!equal(active.blocks,state.document.blocks.slice(take.start+1,take.end)))fail('alternative-active-mismatch');
  }
  const notes=new Set();
  for(const note of state.annotations) {validateAnnotation(note);if(notes.has(note.id)||note.anchor.projectId!==state.projectId)fail('state-annotation');notes.add(note.id);}
  return state;
}
export function addAlternative(state,takeId,{id:variantId,label,blocks,baseId='original',baseLabel='Original'}={}) {
  validateState(state);const out=clone(state),take=structure(out.document).takes.find(t=>t.id===takeId);if(!take)fail('take-missing');
  let group=out.alternatives.find(g=>g.takeId===takeId);
  const body=out.document.blocks.slice(take.start+1,take.end);
  if(!group) {group={takeId,activeId:baseId,variants:[{id:baseId,label:baseLabel,blocks:clone(body)}]};out.alternatives.push(group);}
  if(group.variants.some(v=>v.id===variantId))fail('alternative-id-exists');
  group.variants.push({id:variantId,label,blocks:clone(blocks??body)});
  return validateState(out);
}
export function renameAlternative(state,takeId,variantId,label) {
  validateState(state);const out=clone(state),v=out.alternatives.find(g=>g.takeId===takeId)?.variants.find(v=>v.id===variantId);
  if(!v)fail('alternative-missing');v.label=label;return validateState(out);
}
export function switchAlternative(state,takeId,variantId) {
  validateState(state);const out=clone(state),s=structure(out.document),take=s.takes.find(t=>t.id===takeId),group=out.alternatives.find(g=>g.takeId===takeId);
  const variant=group?.variants.find(v=>v.id===variantId);if(!take||!variant)fail('alternative-missing');
  const previousBody=new Set(out.document.blocks.slice(take.start+1,take.end).map(b=>b.id));
  // Disabled IDs are a semantic property of a paragraph. An inactive-only ID is
  // retained with its variant instead of silently applied to an unrelated block.
  const activeIds=new Set(variant.blocks.map(b=>b.id));
  group.variants.find(v=>v.id===group.activeId).disabledIds=out.disabledBlockIds.filter(v=>previousBody.has(v));
  out.disabledBlockIds=out.disabledBlockIds.filter(v=>!previousBody.has(v));
  out.disabledBlockIds.push(...(variant.disabledIds??[]).filter(v=>activeIds.has(v)));
  out.document.blocks.splice(take.start+1,take.end-take.start-1,...clone(variant.blocks));group.activeId=variantId;
  return validateState(out);
}
export function deleteAlternative(state,takeId,variantId) {
  validateState(state);const out=clone(state),g=out.alternatives.find(g=>g.takeId===takeId);
  if(!g||!g.variants.some(v=>v.id===variantId))fail('alternative-missing');
  if(g.activeId===variantId)fail('alternative-active-delete');
  g.variants=g.variants.filter(v=>v.id!==variantId);return validateState(out);
}
export function updateDocument(state,document) {
  validateState(state);validateDocument(document);const out=clone(state);out.document=clone(document);
  const s=structure(document),ids=new Set(document.blocks.map(b=>b.id));
  if(out.disabledBlockIds.some(v=>!ids.has(v))||out.alternatives.some(g=>!s.takes.some(t=>t.id===g.takeId)))fail('edit-would-orphan-archive-metadata');
  for(const group of out.alternatives) {
    const t=s.takes.find(t=>t.id===group.takeId);
    const active=group.variants.find(v=>v.id===group.activeId);
    active.blocks=clone(document.blocks.slice(t.start+1,t.end));
    if(active.disabledIds)active.disabledIds=out.disabledBlockIds.filter(key=>active.blocks.some(b=>b.id===key));
  }
  return validateState(out);
}
export function setDisabled(state,selection,disabled=true) {
  validateState(state);if(typeof disabled!=='boolean')fail('disabled-boolean');
  const out=clone(state),selected=selectBlockIds(out.document,selection),set=new Set(out.disabledBlockIds);
  for(const key of selected) disabled?set.add(key):set.delete(key);
  out.disabledBlockIds=[...set];return validateState(out);
}
export function productionProjection(state) {
  validateState(state);const s=structure(state.document),excluded=new Set(state.disabledBlockIds);
  for(const scene of s.scenes)if(excluded.has(scene.id))for(const b of scene.blocks)excluded.add(b);
  for(const take of s.takes)if(excluded.has(take.id))for(const b of take.blocks)excluded.add(b);
  const document=clone(state.document);document.blocks=document.blocks.filter(b=>!excluded.has(b.id));
  const projected=structure(document,{allowEmpty:true});
  return {document,excludedBlockIds:[...excluded],impliedExcludedIds:[...excluded].filter(v=>!state.disabledBlockIds.includes(v)),
    empty:!document.blocks.length,requiredRoleIds:[...new Set(projected.takes.map(t=>t.roleId))],statistics:statistics(document),
    warnings:projected.blocks.filter(v=>v.block.kind===3&&!v.takeId&&textOf(v.block).trim()).map(v=>({code:'orphan-dialogue',blockId:v.block.id}))};
}
export function statistics(document) {
  const s=structure(document,{allowEmpty:true});
  return {scenes:s.scenes.length,takes:s.takes.length,roles:new Set(s.takes.map(t=>t.roleId)).size,
    words:document.blocks.filter(b=>b.kind===3).reduce((n,b)=>n+(textOf(b).normalize('NFC').match(/[\p{L}\p{N}][\p{L}\p{N}\p{M}]*/gu)??[]).length,0)};
}
