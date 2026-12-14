import {clone,object,id,date,now,hashId,boundary,textOf,structure,fingerprint,fail} from './common.js';
import {validateState,productionProjection} from './state.js';
import {validateAnchor,validateAnnotation} from './annotation-model.js';

export async function createAnchor(state,{blockId,from,to}) {
  validateState(state);const row=structure(state.document).byId.get(blockId);if(!row)fail('anchor-block');
  const text=textOf(row.block);if(!boundary(text,from)||!boundary(text,to)||to<from)fail('anchor-range');
  let p=Math.max(0,from-48),q=Math.min(text.length,to+48);if(!boundary(text,p))p++;if(!boundary(text,q))q--;
  return {schemaVersion:1,projectId:state.projectId,blockId,sceneId:row.sceneId,takeId:row.takeId,
    variantId:state.alternatives.find(g=>g.takeId===row.takeId)?.activeId??null,kind:row.block.kind,
    sourceBlockHash:await fingerprint(text),from,to,quote:text.slice(from,to),prefix:text.slice(p,from),suffix:text.slice(to,q)};
}
function occurrences(text,quote) {
  if(!quote)return [];
  const found=[];let start=0;
  while(start<=text.length) {const n=text.indexOf(quote,start);if(n<0)break;if(boundary(text,n)&&boundary(text,n+quote.length))found.push(n);start=n+1;}
  return found;
}
export async function resolveAnchor(anchor,state) {
  validateAnchor(anchor);validateState(state);if(anchor.projectId!==state.projectId)fail('anchor-project');
  const s=structure(state.document),row=s.byId.get(anchor.blockId),group=state.alternatives.find(g=>g.takeId===anchor.takeId);
  if(anchor.variantId&&!group)return {status:'orphaned',blockId:anchor.blockId,requiresReview:true,candidates:[],visibility:'inactive',reason:'variant-missing'};
  if(anchor.variantId&&group&&group.activeId!==anchor.variantId) {
    const v=group.variants.find(v=>v.id===anchor.variantId),b=v?.blocks.find(b=>b.id===anchor.blockId);
    return {status:b?'inactive-variant':'orphaned',blockId:anchor.blockId,requiresReview:true,candidates:[],visibility:'inactive'};
  }
  if(!row)return {status:'orphaned',blockId:anchor.blockId,requiresReview:true,candidates:[],visibility:'missing'};
  const text=textOf(row.block),visibility=productionProjection(state).excludedBlockIds.includes(row.block.id)?'disabled':'active';
  const result={blockId:row.block.id,sceneId:row.sceneId,takeId:row.takeId,visibility};
  if(await fingerprint(text)===anchor.sourceBlockHash&&row.block.kind===anchor.kind) {
    if(!boundary(text,anchor.from)||!boundary(text,anchor.to)||text.slice(anchor.from,anchor.to)!==anchor.quote)fail('anchor-inconsistent');
    return {...result,status:'exact',from:anchor.from,to:anchor.to,requiresReview:false,candidates:[]};
  }
  const found=occurrences(text,anchor.quote);
  const prefix=anchor.prefix?occurrences(text,anchor.prefix):[0],suffix=anchor.suffix?occurrences(text,anchor.suffix):[text.length];
  const contextual=found.filter(from=>{
    const to=from+anchor.quote.length;
    if((!anchor.prefix||text.slice(0,from).endsWith(anchor.prefix))&&(!anchor.suffix||text.slice(to).startsWith(anchor.suffix)))return true;
    // Unique surviving context on both sides can enclose newly inserted text.
    const left=prefix[0]+anchor.prefix.length,right=suffix[0];
    return prefix.length===1&&suffix.length===1&&left<=from&&right>=to&&from-left<=1024&&right-to<=1024;
  });
  if(contextual.length===1&&row.block.kind===anchor.kind)
    return {...result,status:'relocated',from:contextual[0],to:contextual[0]+anchor.quote.length,requiresReview:false,candidates:[]};
  if(!found.length&&anchor.prefix&&anchor.suffix) {
    const left=occurrences(text,anchor.prefix).map(n=>n+anchor.prefix.length),right=occurrences(text,anchor.suffix);
    if(left.length===1&&right.length===1&&left[0]<=right[0])
      return {...result,status:'changed',from:left[0],to:right[0],requiresReview:true,candidates:[]};
  }
  return {...result,status:found.length?'ambiguous':'unresolved',requiresReview:true,
    candidates:found.slice(0,20).map(from=>({from,to:from+anchor.quote.length})),truncated:found.length>20};
}

export class AnnotationBook {
  #notes=new Map();
  constructor(notes=[]) {
    if(!Array.isArray(notes))fail('annotation-book');
    for(const n of notes) {validateAnnotation(n);if(this.#notes.has(n.id))fail('annotation-duplicate');this.#notes.set(n.id,clone(n));}
  }
  add({id:noteId,category,text,sourceVersionId,anchor,createdAt=now(),author}) {
    if(this.#notes.has(noteId))fail('annotation-exists');
    const note={id:noteId,category,text,sourceVersionId,anchor:clone(anchor),createdAt,modifiedAt:createdAt,status:'open',deleted:false,
      history:[{at:createdAt,text,status:'open',deleted:false}]};
    if(author!==undefined)note.author=author;
    validateAnnotation(note);this.#notes.set(noteId,note);return clone(note);
  }
  update(noteId,patch,{modifiedAt=now()}={}) {
    const old=this.#notes.get(noteId);if(!old)fail('annotation-missing');
    if(!object(patch)||Object.keys(patch).some(k=>!['text','status','deleted'].includes(k))||!date(modifiedAt)||modifiedAt<old.modifiedAt)fail('annotation-patch');
    const note={...clone(old),...clone(patch),modifiedAt};
    note.history.push({at:modifiedAt,text:note.text,status:note.status,deleted:note.deleted});
    validateAnnotation(note);this.#notes.set(noteId,note);return clone(note);
  }
  remove(noteId,options) {return this.update(noteId,{deleted:true},options);}
  resolve(noteId,options) {return this.update(noteId,{status:'resolved'},options);}
  reopen(noteId,options) {return this.update(noteId,{status:'open'},options);}
  list({category,status,sourceVersionId,includeDeleted=false}={}) {
    return clone([...this.#notes.values()].filter(n=>(includeDeleted||!n.deleted)&&(!category||n.category===category)&&
      (!status||n.status===status)&&(!sourceVersionId||n.sourceVersionId===sourceVersionId)));
  }
  export() {return clone([...this.#notes.values()]);}
}
