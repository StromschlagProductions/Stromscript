import { presentDialog } from "./window-frame";
import type {Editor} from '@tiptap/core';
import type {AnalysisDocument} from '../../shared/runtime-analysis/index.js';
import {RuntimeComparisonClient} from '../../shared/runtime-analysis/probabilistic/client.js';
import {analysisSnapshot} from '../../shared/runtime-analysis/worker-client.js';
import type {Parameters} from '../../shared/runtime-analysis/probabilistic/model.js';
import type {ProductionDataset} from '../../shared/runtime-analysis/probabilistic/comparison.js';
import {activeEntry} from './workspace';
import {download} from './refinement';
import './runtime-comparison.css';
let closeCurrent:(()=>void)|undefined;
function element<K extends keyof HTMLElementTagNameMap>(tag:K,parent:HTMLElement,text?:string){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;parent.append(e);return e;}
/** Local experimental comparison. Primary runtime, Story Room and document remain unchanged. */
export function openRuntimeComparison(editor:Editor){
 closeCurrent?.();
 const d=element('dialog',document.body);d.className='runtime-comparison';d.setAttribute('aria-label','Spielzeitmodelle vergleichen');
 element('h2',d,'Spielzeitmodelle vergleichen');
 element('p',d,'Experimenteller Modellkandidat · unkalibriert. Die normale Spielzeitanzeige verwendet weiter das bisherige Modell.');
 const controls=element('div',d);controls.className='runtime-comparison-controls';
 const button=(label:string,action:()=>void)=>{const b=element('button',controls,label);b.type='button';b.onclick=action;return b;};
 const status=element('p',d,'Bereit für einen lokalen Vergleich.');status.setAttribute('role','status');
 const result=element('div',d);result.className='runtime-comparison-result';
 let sourceOwner=activeEntry(),sourceContent=editor.state.doc.content;
 let ticket=0,disposed=false,parameters:Partial<Parameters>|undefined,dataset:ProductionDataset|undefined,last:unknown;
 let client:RuntimeComparisonClient|undefined;
 const createClient=()=>new RuntimeComparisonClient({debounceMs:180,workerFactory:()=>new Worker(new URL('./runtime-comparison-worker.ts',import.meta.url),{type:'module'})});
 const invalidate=()=>{ticket++;client?.dispose();client=undefined;last=undefined;exportButton.disabled=true;status.textContent='Dokument geändert – neu vergleichen.';result.replaceChildren();};
 const documentChanged=()=>{if(activeEntry()!==sourceOwner||editor.state.doc.content!==sourceContent)invalidate();};
 const onTransaction=({transaction}:{transaction:{docChanged:boolean}})=>{if(transaction.docChanged)invalidate();};
 editor.on('transaction',onTransaction);window.addEventListener('strom-document-changed',documentChanged);
 function snapshot():AnalysisDocument{
  const blocks:AnalysisDocument['blocks']=[];
  editor.state.doc.forEach(node=>{const runs:AnalysisDocument['blocks'][number]['runs']=[];node.forEach(child=>runs.push([child.type.name==='hardBreak'?'\u2028':child.text??'',child.marks.some(m=>m.type.name==='bold'),child.marks.some(m=>m.type.name==='italic'),child.marks.some(m=>m.type.name==='underline')]));blocks.push({id:node.attrs.id,kind:node.attrs.kind,...(node.attrs.role?{role:node.attrs.role}:{}),runs});});
  return {format:'stromscript',version:2,blocks};
 }
 const clock=(n:number)=>`${Math.floor(Math.round(n)/60)}:${String(Math.round(n)%60).padStart(2,'0')}`;
 async function compare(){
  const owner=activeEntry();if(!owner){status.textContent='Kein Skript geöffnet.';return;}
  const version=++ticket,content=editor.state.doc.content;sourceOwner=owner;sourceContent=content;
  status.textContent='Vergleich wird im Hintergrund berechnet …';result.replaceChildren();last=undefined;exportButton.disabled=true;
  try{
   client??=createClient();
   const outcome=await client.analyze({documentId:owner.id,contentRevision:version,document:snapshot(),options:{candidate:{parameters},...(dataset?{calibrationDataset:dataset}:{})}});
   if(disposed||outcome.status!=='ready'||ticket!==version||activeEntry()!==owner||editor.state.doc.content!==content)return;
   const {comparison:c,fit}=outcome.result;last=outcome.result;exportButton.disabled=false;
   if(fit?.status==='fitted')parameters=fit.parameters;
   const candidates=c.candidate;
   element('p',result,`Wortzeit: ${clock(c.wordBaseline.totalSeconds)} · Bisheriges Modell: ${clock(c.existing.total.estimate)} · Kandidat: ${clock(candidates.total.estimate)}`);
   element('p',result,`Modellbedingter 5–95-%-Bereich: ${clock(candidates.distribution.p05)}–${clock(candidates.distribution.p95)}. Keine empirisch validierte Trefferwahrscheinlichkeit. Eine harte Modellobergrenze ist ${candidates.total.high===null?'unbekannt':clock(candidates.total.high)}.`);
   if(fit)element('p',result,fit.status==='fitted'?`Lokale Parameteranpassung: ${fit.trainingProductions} Produktionen, ${fit.trainingScenes} Szenen (${fit.dataKind}). Unabhängiger Qualitätsnachweis bleibt separat.`:fit.status==='unidentifiable'?'Parameter aus diesen Daten nicht getrennt bestimmbar.':'Zu wenige geeignete Trainingsszenen/Produktionen. Die ursprünglichen Parameter bleiben aktiv.');
   const table=element('table',result),header=element('tr',element('thead',table));
   for(const name of ['Szene','Wortzeit','Bisher','Kandidat','Modellbereich 5–95 %','Ende bisher','Ende Kandidat'])element('th',header,name);
   const body=element('tbody',table),names=new Map(snapshot().blocks.filter(b=>b.kind===0).map(b=>[b.id,b.runs.map(r=>r[0]).join('')]));
   for(const [i,s]of c.existing.scenes.entries()){
    const row=element('tr',body),p=candidates.scenes[i];
    for(const text of [names.get(s.id)||'Vor der ersten Szene',clock(c.wordBaseline.scenes[i].seconds),clock(s.duration.estimate),clock(p.duration.estimate),clock(p.distribution.p05)+'–'+clock(p.distribution.p95),clock(s.end.estimate),clock(p.end.estimate)])element('td',row,text);
   }
   status.textContent=`Vergleich fertig · ${candidates.samples} Simulationen · bisheriges Modell bleibt aktiv.`;
  }catch{if(!disposed&&ticket===version)status.textContent='Vergleich nicht verfügbar. Skript und bisherige Berechnung bleiben erhalten.';}
 }
 button('Neu vergleichen',()=>void compare()).id='runtime-compare-refresh';
 const file=(label:string,load:(data:any)=>void)=>{const l=element('label',controls,label),input=element('input',l);input.type='file';input.accept='.json';input.onchange=async()=>{try{const selected=input.files?.[0];if(!selected)return;if(selected.size>20*1024*1024)throw Error();load(JSON.parse(await selected.text()));invalidate();status.textContent='Lokale Datei eingelesen – neu vergleichen.';}catch{status.textContent='Lokale Datei konnte nicht gelesen werden.';}};};
 file('Parameterprofil laden ',data=>{parameters=data.parameters||data;dataset=undefined;});
 file('Kalibrierungsdaten laden ',data=>{dataset={...data,documents:data.documents.map((item:any)=>({...item,document:analysisSnapshot(item.document)}))};});
 const exportButton=button('Vergleich lokal exportieren',()=>{if(last)void download(JSON.stringify(last,null,2),'STROMSCRIPT-Spielzeitvergleich.json','application/json');});exportButton.disabled=true;
 function close(){if(disposed)return;disposed=true;ticket++;client?.dispose();editor.off('transaction',onTransaction);editor.off('destroy',close);window.removeEventListener('strom-document-changed',documentChanged);const restoreFocus=d.contains(document.activeElement);d.close();d.remove();if(restoreFocus&&!editor.isDestroyed&&activeEntry())editor.view.focus();if(closeCurrent===close)closeCurrent=undefined;}
 button('Schließen',close);editor.on('destroy',close);d.addEventListener('cancel',e=>{e.preventDefault();close();});closeCurrent=close;presentDialog(d, {modal:false});void compare();
}
