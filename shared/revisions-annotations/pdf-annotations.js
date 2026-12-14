// Mapping prototype for normalized PDF.js/Poppler records, not a PDF binary parser.
import {object,id,hashId,fingerprint,structure,textOf,boundary,fail} from './common.js';
import {validateState,productionProjection} from './state.js';
import {createAnchor} from './annotations.js';
const rectangle=r=>Array.isArray(r)&&r.length===4&&r.every(Number.isFinite)&&r[0]<r[2]&&r[1]<r[3];
const overlap=(a,b)=>Math.max(a[0],b[0])<Math.min(a[2],b[2])&&Math.max(a[1],b[1])<Math.min(a[3],b[3]);
export async function mapPdfAnnotationRecords(packet,manifest,source) {
  validateState(source);
  if(!object(manifest)||manifest.schemaVersion!==1||!id(manifest.exportId)||manifest.projectId!==source.projectId||
    !id(manifest.versionId)||manifest.coordinateSpace!=='pdf-user-space-normalized'||!Array.isArray(manifest.entries)||
    !hashId(manifest.documentHash)||await fingerprint(productionProjection(source).document)!==manifest.documentHash||
    !object(packet)||packet.exportId!==manifest.exportId||!Array.isArray(packet.records))fail('pdf-source-manifest');
  const s=structure(source.document),active=new Set(productionProjection(source).document.blocks.map(b=>b.id));
  for(const entry of manifest.entries) {
    const row=s.byId.get(entry.blockId),text=row?textOf(row.block):'';
    if(!row||!active.has(entry.blockId)||!Number.isInteger(entry.page)||entry.page<1||!rectangle(entry.rect)||
      !boundary(text,entry.from)||!boundary(text,entry.to)||entry.to<entry.from||text.slice(entry.from,entry.to)!==entry.quote)fail('pdf-map-entry');
  }
  const ids=new Set(),results=[];
  for(const record of packet.records) {
    if(!object(record)||!id(record.externalId)||ids.has(record.externalId)||typeof record.comment!=='string'||
      !Number.isInteger(record.page)||record.page<1||!Array.isArray(record.rects)||record.rects.some(r=>!rectangle(r))||
      (record.selectedText!==undefined&&typeof record.selectedText!=='string'))fail('pdf-record');
    ids.add(record.externalId);
    const base={externalId:record.externalId,comment:record.comment,page:record.page,rects:structuredClone(record.rects),
      sourceVersionId:manifest.versionId,exportId:manifest.exportId,
      importId:'pdf-'+(await fingerprint([source.projectId,manifest.exportId,record.externalId])).slice(0,40)};
    const entries=manifest.entries.filter(e=>e.page===record.page&&record.rects.some(r=>overlap(e.rect,r)));
    const candidateBlockIds=[...new Set(entries.map(e=>e.blockId))];
    if(record.type!=='highlight'||!record.selectedText||candidateBlockIds.length!==1) {
      results.push({...base,status:entries.length?'needs-review':'unresolved',reason:record.type==='highlight'?'ambiguous-or-missing-text':'coordinate-only-or-unsupported',candidateBlockIds});continue;
    }
    const from=Math.min(...entries.map(e=>e.from)),to=Math.max(...entries.map(e=>e.to)),blockId=candidateBlockIds[0],text=textOf(s.byId.get(blockId).block);
    if(text.slice(from,to)!==record.selectedText) {results.push({...base,status:'needs-review',reason:'quote-geometry-disagrees',candidateBlockIds});continue;}
    results.push({...base,status:'mapped',anchor:await createAnchor(source,{blockId,from,to}),candidateBlockIds});
  }
  return {schemaVersion:1,projectId:source.projectId,versionId:manifest.versionId,exportId:manifest.exportId,records:results};
}
