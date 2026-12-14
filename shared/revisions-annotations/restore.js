import {clone,selectBlockIds,structure,fingerprint,id,equal,fail} from './common.js';
import {validateState} from './state.js';
const own=(record,key)=>record&&Object.hasOwn(record,key)?record[key]:undefined;

/** Plan then apply. The plan is one proposed state, never an editor mutation. */
export async function planRestore(targetInput,sourceInput,{selection,mode='replace',targetSelection,beforeBlockId=null,idFactory=()=>crypto.randomUUID(),archivePolicy='preserve-current',deactivationPolicy='preserve-current'}={}) {
  const target=clone(validateState(targetInput)),source=clone(validateState(sourceInput));
  if(target.projectId!==source.projectId)fail('restore-project');if(!['replace','insert'].includes(mode))fail('restore-mode');
  if(!['preserve-current','source'].includes(archivePolicy)||!['preserve-current','source'].includes(deactivationPolicy))fail('restore-policy');
  const sourceIds=selectBlockIds(source.document,selection),sourceSet=new Set(sourceIds),sourceBlocks=source.document.blocks.filter(b=>sourceSet.has(b.id));
  const targetIds=mode==='replace'?selectBlockIds(target.document,targetSelection??selection):[],targetSet=new Set(targetIds);
  const sourceIndex=structure(source.document),targetIndex=structure(target.document),hunks=[];
  for(const entry of [...sourceIndex.scenes,...sourceIndex.takes])if(sourceSet.has(entry.id)&&!entry.blocks.every(key=>sourceSet.has(key)))fail('restore-incomplete-structural-unit');
  function hunk(sourceKeys,targetKeys) {
    const positions=targetKeys.map(key=>targetIndex.byId.get(key).index).sort((a,b)=>a-b);
    if(positions.at(-1)-positions[0]+1!==positions.length)fail('restore-target-must-be-contiguous');
    hunks.push({index:positions[0],count:positions.length,sourceKeys,targetKeys});
  }
  if(mode==='insert') {
    const insertion=beforeBlockId===null?target.document.blocks.length:target.document.blocks.findIndex(b=>b.id===beforeBlockId);
    if(insertion<0)fail('restore-target');hunks.push({index:insertion,count:0,sourceKeys:sourceIds,targetKeys:[]});
  } else if(!targetSelection&&['blocks','takes','scenes'].includes(selection.type)) {
    for(const key of new Set(selection.ids))hunk(selectBlockIds(source.document,{type:selection.type,ids:[key]}),selectBlockIds(target.document,{type:selection.type,ids:[key]}));
  } else hunk(sourceIds,targetIds);
  const outside=new Set(target.document.blocks.filter(b=>!targetSet.has(b.id)).map(b=>b.id)),mapping=new Map(),used=new Set(outside);
  function mapBlock(key) {
    if(mapping.has(key))return mapping.get(key);
    let next=mode==='insert'?idFactory(key):key;
    if(!id(next)||used.has(next))fail('restore-id-collision');mapping.set(key,next);used.add(next);return next;
  }
  for(const b of sourceBlocks)mapBlock(b.id);
  const restored=sourceBlocks.map(b=>({...clone(b),id:mapping.get(b.id)})),restoredBySource=new Map(sourceBlocks.map((b,i)=>[b.id,restored[i]]));
  const result=clone(target);
  for(const h of hunks.sort((a,b)=>b.index-a.index))result.document.blocks.splice(h.index,h.count,...h.sourceKeys.map(key=>clone(restoredBySource.get(key))));
  if(source.document.version===2)result.document.version=2;
  const newIndex=structure(result.document),conflicts=[],importedRoleIds=[];
  const roleIds=new Set(restored.filter(b=>b.kind===2).map(b=>b.role));
  for(const roleId of roleIds) {
    const metadata=own(source.document.project?.roles,roleId);
    if(metadata!==undefined) {
      const existing=own(result.document.project?.roles,roleId);
      if(existing===undefined) {
        result.document.project??={};result.document.project.roles??={};
        Object.defineProperty(result.document.project.roles,roleId,{value:clone(metadata),enumerable:true,writable:true,configurable:true});
        result.document.version=2;importedRoleIds.push(roleId);
      } else if(!equal(existing,metadata))conflicts.push({code:'role-metadata-retained',roleId});
    }
    const speaker=own(source.document.speakers,roleId);
    if(speaker!==undefined) {
      if(own(result.document.speakers,roleId)===undefined) {result.document.speakers??={};Object.defineProperty(result.document.speakers,roleId,{value:clone(speaker),enumerable:true,writable:true,configurable:true});}
      else if(result.document.speakers[roleId]!==speaker)conflicts.push({code:'speaker-assignment-retained',roleId});
    }
  }
  for(const b of sourceBlocks.filter(b=>[3,4].includes(b.kind))) {
    const old=sourceIndex.byId.get(b.id),row=newIndex.byId.get(mapping.get(b.id));
    if(old.roleId!==row.roleId)fail('restore-speaker-context');
  }
  const removedTakeIds=new Set(structure(target.document).takes.filter(t=>targetSet.has(t.id)).map(t=>t.id));
  const survivingTakeIds=new Set(newIndex.takes.map(t=>t.id));
  if(archivePolicy==='preserve-current'&&result.alternatives.some(g=>!survivingTakeIds.has(g.takeId)))fail('restore-would-orphan-variants');
  result.alternatives=result.alternatives.filter(g=>archivePolicy==='source'?!removedTakeIds.has(g.takeId):survivingTakeIds.has(g.takeId));
  for(const sourceGroup of source.alternatives.filter(g=>sourceSet.has(g.takeId))) {
    if(result.alternatives.some(g=>g.takeId===mapping.get(sourceGroup.takeId)))continue;
    // Whole-take metadata may only be imported with the whole source body.
    const take=sourceIndex.takes.find(t=>t.id===sourceGroup.takeId);if(!take.blocks.every(key=>sourceSet.has(key)))fail('restore-incomplete-alternative-take');
    const g=clone(sourceGroup);g.takeId=mapping.get(g.takeId);
    const local=new Map(mapping),localValues=new Set(local.values());
    for(const v of g.variants)for(const b of v.blocks) {
      if(!local.has(b.id)) {const next=mode==='insert'?idFactory(b.id):b.id;if(!id(next)||outside.has(next)||localValues.has(next))fail('restore-variant-collision');local.set(b.id,next);localValues.add(next);}
      b.id=local.get(b.id);
    }
    for(const v of g.variants)if(v.disabledIds)v.disabledIds=v.disabledIds.map(key=>local.get(key));
    result.alternatives.push(g);
  }
  // A partial take edit updates its active body, keeping inactive variants intact.
  for(const g of result.alternatives) {
    const t=newIndex.takes.find(t=>t.id===g.takeId);if(!t)fail('restore-alternative-orphan');
    const active=g.variants.find(v=>v.id===g.activeId);active.blocks=clone(result.document.blocks.slice(t.start+1,t.end));
    if(active.disabledIds)active.disabledIds=active.disabledIds.filter(key=>active.blocks.some(b=>b.id===key));
  }
  const resultIds=new Set(result.document.blocks.map(b=>b.id));
  result.disabledBlockIds=[...new Set([...target.disabledBlockIds.filter(key=>resultIds.has(key)&&(deactivationPolicy==='preserve-current'||!targetSet.has(key))),
    ...(mode==='insert'||deactivationPolicy==='source'?source.disabledBlockIds.filter(key=>sourceSet.has(key)).map(key=>mapping.get(key)):[])])];
  validateState(result);
  return {schemaVersion:1,projectId:target.projectId,targetHash:await fingerprint(target),sourceHash:await fingerprint(source),resultHash:await fingerprint(result),
    summary:{mode,archivePolicy,deactivationPolicy,sourceBlockIds:sourceIds,replacedBlockIds:targetIds,idMap:Object.fromEntries(mapping),hunks:hunks.map(h=>({sourceBlockIds:h.sourceKeys,targetBlockIds:h.targetKeys})),importedRoleIds,conflicts,
      removedVariantTakeIds:target.alternatives.filter(g=>!result.alternatives.some(n=>n.takeId===g.takeId)).map(g=>g.takeId),
      removedDisabledIds:target.disabledBlockIds.filter(key=>!result.disabledBlockIds.includes(key)),
      annotations:'current retained; historical sources remain accessible'},result};
}
export async function applyRestorePlan(current,plan) {
  validateState(current);
  if(!plan||plan.schemaVersion!==1||plan.projectId!==current.projectId||await fingerprint(current)!==plan.targetHash||
    await fingerprint(plan.result)!==plan.resultHash)fail('restore-stale-plan');
  validateState(plan.result);return clone(plan.result);
}
