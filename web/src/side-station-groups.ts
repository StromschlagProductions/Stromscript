import type {Ideas} from './ideas';
import {el,button} from './dialog';
import {heldBy} from './pointer-hold';
import {categoryLabels,effectiveCategory} from './forge-plan-data';
/** Read-only grouping of the one live pool. Opening a thought returns to its
 * actual editor/history; no reordered DOM or second editable text store. */
export function attachStationGroups(ideas:Ideas,bar:HTMLElement,list:HTMLElement){
 let grouped=false,frame=0,drawn='';try{grouped=localStorage.getItem('stromscript-side-station-groups')==='true';}catch{}
 const groups=el('div',list.parentElement!);groups.className='idea-station-groups';list.after(groups);const expanded=new Map<string,boolean>();
 const toggle=button(bar,'',()=>{grouped=!grouped;try{localStorage.setItem('stromscript-side-station-groups',String(grouped));}catch{}render();});toggle.className='idea-groups-toggle';toggle.setAttribute('aria-label','Nach Modellstationen');toggle.title='Nach Modellstationen';toggle.innerHTML='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 4h6M5 8h12M3 12h6M5 16h12"/></svg>';
 function render(){
  frame=0;toggle.setAttribute('aria-pressed',String(grouped));groups.hidden=!grouped;list.hidden=grouped;
  ideas.projectedVisible(grouped&&!document.body.classList.contains('production-area')&&!groups.closest('[hidden]')&&getComputedStyle(groups).visibility!=='hidden');
  if(!grouped)return;const focused=groups.contains(document.activeElement)?(document.activeElement as HTMLElement).dataset.idea:undefined;
  const entries=ideas.entries().filter(e=>e.text.trim()),partitions=new Map<string,{title:string;entries:typeof entries}>();
  for(const e of entries){const label=ideas.stationLabel(e.extra),key=label?.key??'unassigned';if(!partitions.has(key))partitions.set(key,{title:label?.text??'Noch nicht eingeordnet',entries:[]});partitions.get(key)!.entries.push(e);}
  groups.classList.toggle('short',ideas.shortView('side'));
  const wanted=JSON.stringify([...partitions].map(([key,g])=>[key,g.title,g.entries.map(e=>[e.id,e.text,effectiveCategory(e.extra,e.text).category])]));
  if(wanted===drawn&&groups.childElementCount||heldBy(groups,render))return;drawn=wanted;groups.replaceChildren();
  for(const [key,group]of partitions){
   const detail=el('details',groups);detail.open=expanded.get(key)??true;detail.ontoggle=()=>expanded.set(key,detail.open);const summary=el('summary',detail,group.title);summary.className='idea-station-group-title';
   for(const e of group.entries){const b=button(detail,'',()=>{grouped=false;render();ideas.reveal(e.id);});b.className='idea-group-entry';b.dataset.idea=e.id;b.title='Gedanken bearbeiten';el('span',b,e.text).className='idea-group-text';const category=effectiveCategory(e.extra,e.text).category;if(category)el('span',b,categoryLabels[category]).className='idea-group-category';}
  }
  if(!entries.length)el('p',groups,'Noch keine Gedanken.');
  if(focused)groups.querySelector<HTMLElement>(`[data-idea="${CSS.escape(focused)}"]`)?.focus({preventScroll:true});
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(render);}
 const unsubscribe=ideas.onChange(schedule);bar.addEventListener('click',schedule);window.addEventListener('strom-workspace-area',schedule);window.addEventListener('strom-document-changed',schedule);window.addEventListener('strom-narrative-model',schedule);
 const observer=new IntersectionObserver(schedule);observer.observe(groups);render();
 return()=>{cancelAnimationFrame(frame);observer.disconnect();unsubscribe();bar.removeEventListener('click',schedule);window.removeEventListener('strom-workspace-area',schedule);window.removeEventListener('strom-document-changed',schedule);window.removeEventListener('strom-narrative-model',schedule);ideas.projectedVisible(false);groups.remove();toggle.remove();list.hidden=false;};
}
