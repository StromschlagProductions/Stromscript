import {structure,textOf,equal,boundary,fail} from './common.js';
import {validateState,productionProjection,statistics} from './state.js';
const kinds=['scene','action','role','dialogue','direction','atmosphere','sfx','music','transition','note','general-direction'];
function displaced(before,after) {
  const positions=new Map(before.map((v,i)=>[v,i])),items=after.filter(v=>positions.has(v));
  const tails=[],indices=[],previous=new Array(items.length).fill(-1);
  for(let i=0;i<items.length;i++) {
    const n=positions.get(items[i]);let lo=0,hi=tails.length;
    while(lo<hi) {const mid=(lo+hi)>>1;if(tails[mid]<n)lo=mid+1;else hi=mid;}
    if(lo)previous[i]=indices[lo-1];tails[lo]=n;indices[lo]=i;
  }
  const retained=new Set();let p=indices.at(-1);
  while(p!==undefined&&p>=0) {retained.add(items[p]);p=previous[p];}
  return items.filter(v=>!retained.has(v));
}
function changes(before,after,metadata=()=>({})) {
  const a=new Map(before.map(v=>[v.id,v])),b=new Map(after.map(v=>[v.id,v]));
  const ai=new Map(before.map((v,i)=>[v.id,i])),bi=new Map(after.map((v,i)=>[v.id,i]));
  return {added:after.filter(v=>!a.has(v.id)).map(v=>({id:v.id,...metadata(v)})),
    removed:before.filter(v=>!b.has(v.id)).map(v=>({id:v.id,...metadata(v)})),
    moved:displaced(before.map(v=>v.id),after.map(v=>v.id)).map(id=>({id,from:ai.get(id),to:bi.get(id)}))};
}
function style(block) {
  const parts=[];
  for(const r of block.runs) {if(!r[0])continue;const marks=[r[1],r[2],r[3]??false];
    if(parts.length&&equal(parts.at(-1).marks,marks))parts.at(-1).length+=r[0].length;
    else parts.push({marks,length:r[0].length});}
  return parts;
}
function textChange(a,b) {
  let prefix=0;while(prefix<a.length&&prefix<b.length&&a[prefix]===b[prefix])prefix++;
  while(!boundary(a,prefix)||!boundary(b,prefix))prefix--;
  let suffix=0;while(suffix<a.length-prefix&&suffix<b.length-prefix&&a[a.length-1-suffix]===b[b.length-1-suffix])suffix++;
  while(!boundary(a,a.length-suffix)||!boundary(b,b.length-suffix))suffix--;
  return {before:a,after:b,oldRange:{from:prefix,to:a.length-suffix},newRange:{from:prefix,to:b.length-suffix}};
}
function roles(state,s) {
  const map=new Map(Object.entries(state.document.project?.roles??{}));
  for(const t of s.takes)if(!map.has(t.roleId))map.set(t.roleId,{name:textOf(state.document.blocks[t.start])});
  return map;
}
export function compareStates(before,after) {
  validateState(before);validateState(after);if(before.projectId!==after.projectId)fail('compare-project');
  const a=structure(before.document),b=structure(after.document),sceneChanges=changes(a.scenes,b.scenes),takeChanges=changes(a.takes,b.takes,t=>({sceneId:t.sceneId,roleId:t.roleId}));
  // Reordering a scene does not independently move every take inside it.
  takeChanges.moved=[];
  const oldTakes=new Map(a.takes.map(t=>[t.id,t]));
  for(const t of b.takes) {
    const old=oldTakes.get(t.id);if(old&&old.sceneId!==t.sceneId)takeChanges.moved.push({id:t.id,fromSceneId:old.sceneId,toSceneId:t.sceneId});
  }
  for(const sceneId of new Set([...a.takes,...b.takes].map(t=>t.sceneId))) {
    const old=a.takes.filter(t=>t.sceneId===sceneId).map(t=>t.id),current=b.takes.filter(t=>t.sceneId===sceneId).map(t=>t.id);
    for(const key of displaced(old,current))if(!takeChanges.moved.some(t=>t.id===key))takeChanges.moved.push({id:key,fromSceneId:sceneId,toSceneId:sceneId});
  }
  const blocks={added:[],removed:[],changed:[],moved:[]};
  for(const row of b.blocks) {
    const old=a.byId.get(row.block.id);
    if(!old) {blocks.added.push({id:row.block.id,kind:row.block.kind,semantic:kinds[row.block.kind]});continue;}
    const oldText=textOf(old.block),newText=textOf(row.block),oldStyle=style(old.block),newStyle=style(row.block);
    const textChanged=oldText!==newText;
    const formatChanged=(old.block.alignment??null)!==(row.block.alignment??null)||
      (textChanged ? !equal(oldStyle.map(v=>v.marks),newStyle.map(v=>v.marks)) : !equal(oldStyle,newStyle));
    const kindChanged=old.block.kind!==row.block.kind,roleChanged=old.block.role!==row.block.role;
    const extras=v=>Object.fromEntries(Object.entries(v).filter(([k])=>!['id','kind','role','runs'].includes(k)));
    const metadataChanged=!equal(extras(old.block),extras(row.block));
    if(textChanged||formatChanged||kindChanged||roleChanged||metadataChanged) {
      const change={id:row.block.id,kind:row.block.kind,semantic:kinds[row.block.kind],textChanged,formatChanged,kindChanged,roleChanged,metadataChanged,
        formatComparison:textChanged?'marks-only':'exact'};
      if(textChanged)change.text=textChange(oldText,newText);blocks.changed.push(change);
    }
    if(old.sceneId!==row.sceneId||old.takeId!==row.takeId)blocks.moved.push({id:row.block.id,fromSceneId:old.sceneId,toSceneId:row.sceneId,fromTakeId:old.takeId,toTakeId:row.takeId});
  }
  for(const row of a.blocks)if(!b.byId.has(row.block.id))blocks.removed.push({id:row.block.id,kind:row.block.kind,semantic:kinds[row.block.kind]});
  const grouped=rows=>{
    const map=new Map();for(const r of rows) {const key=JSON.stringify([r.sceneId,r.takeId]);if(!map.has(key))map.set(key,[]);map.get(key).push(r.block.id);}return map;
  };
  const ag=grouped(a.blocks),bg=grouped(b.blocks),movedIds=new Set(blocks.moved.map(v=>v.id));
  for(const [key,current] of bg)for(const keyId of displaced(ag.get(key)??[],current))if(!movedIds.has(keyId)) {
    blocks.moved.push({id:keyId,fromSceneId:a.byId.get(keyId).sceneId,toSceneId:b.byId.get(keyId).sceneId,
      fromTakeId:a.byId.get(keyId).takeId,toTakeId:b.byId.get(keyId).takeId});movedIds.add(keyId);
  }
  const ar=roles(before,a),br=roles(after,b);
  const roleChanges={added:[...br.keys()].filter(k=>!ar.has(k)),removed:[...ar.keys()].filter(k=>!br.has(k)),
    changed:[...br.keys()].filter(k=>ar.has(k)&&!equal(ar.get(k),br.get(k)))};
  const metadata=s=>Object.fromEntries(Object.entries(s.document).filter(([k])=>k!=='blocks'));
  const am=metadata(before),bm=metadata(after);
  const statisticsBefore=productionProjection(before).statistics,statisticsAfter=productionProjection(after).statistics;
  return {schemaVersion:1,projectId:before.projectId,scenes:sceneChanges,takes:takeChanges,blocks,roles:roleChanges,
    coverChanged:!equal(before.document.project?.cover??null,after.document.project?.cover??null),
    layoutChanged:!equal(before.layoutProfile,after.layoutProfile)||!equal(before.document.project?.layout??null,after.document.project?.layout??null),
    documentFieldsChanged:[...new Set([...Object.keys(am),...Object.keys(bm)])].filter(k=>Object.hasOwn(am,k)!==Object.hasOwn(bm,k)||!equal(am[k],bm[k])),
    alternativesChanged:!equal(before.alternatives,after.alternatives),disabledChanged:!equal(before.disabledBlockIds,after.disabledBlockIds),
    annotationsChanged:!equal(before.annotations,after.annotations),
    statistics:{before:statisticsBefore,after:statisticsAfter,delta:Object.fromEntries(Object.keys(statisticsBefore).map(k=>[k,statisticsAfter[k]-statisticsBefore[k]])),
      archiveBefore:statistics(before.document),archiveAfter:statistics(after.document)}};
}
