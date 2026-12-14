import {object,id,date,hashId,fail,jsonValue} from './common.js';

export function validateAnchor(a) {
  if(!object(a)||a.schemaVersion!==1||!id(a.projectId)||!id(a.blockId)||!hashId(a.sourceBlockHash)||
    !Number.isInteger(a.from)||!Number.isInteger(a.to)||a.from<0||a.to<a.from||
    ![a.quote,a.prefix,a.suffix].every(v=>typeof v==='string')||a.quote.length!==a.to-a.from||
    !(a.sceneId===null||id(a.sceneId))||!(a.takeId===null||id(a.takeId))||
    !(a.variantId===null||id(a.variantId))||!Number.isInteger(a.kind)||a.kind<0||a.kind>10)fail('anchor-shape');
  return a;
}

export function validateAnnotation(note) {
  if(!object(note)||!id(note.id)||!['own','editorial'].includes(note.category)||typeof note.text!=='string'||
    !id(note.sourceVersionId)||!date(note.createdAt)||!date(note.modifiedAt)||note.modifiedAt<note.createdAt||
    !['open','resolved'].includes(note.status)||typeof note.deleted!=='boolean'||
    (note.author!==undefined&&typeof note.author!=='string')||!Array.isArray(note.history)||!note.history.length)fail('annotation-shape');
  validateAnchor(note.anchor);
  let previous=note.createdAt;
  for(const event of note.history) {
    if(!object(event)||!date(event.at)||event.at<previous||typeof event.text!=='string'||!['open','resolved'].includes(event.status)||typeof event.deleted!=='boolean')fail('annotation-history');
    previous=event.at;
  }
  const last=note.history.at(-1);
  if(note.history[0].at!==note.createdAt||last.at!==note.modifiedAt||last.text!==note.text||last.status!==note.status||last.deleted!==note.deleted)fail('annotation-history');
  jsonValue(note);
  return note;
}
