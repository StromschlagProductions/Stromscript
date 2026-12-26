import { relabel } from "./pointer-hold";
import type {Ideas} from './ideas';
import type {NarrativeModel} from './narrative-timeline/contracts';
import {modelStations,stationRole,modelStationKey} from './model-stations';
import {modelRole} from './forge-plan-data';
import {activeEntry,currentView} from './workspace';
import {el,button} from './dialog';
import './forge-stations.css';
import {paneSplitter} from './pane-splitter';
import {switchMark} from './ideas';
import {narrativePatch} from './narrative-timeline/library';
const visibilityKey='stromscript-forge-stations';
export function attachModelStations(section:HTMLElement,area:HTMLElement,bar:HTMLElement,ideas:Ideas,model:()=>NarrativeModel|undefined){
 const owner=activeEntry();let shown=false;try{shown=localStorage.getItem(visibilityKey)==='true';}catch{}
 let filter='all',explained:string|undefined,frame=0,holding=false,deferred=false,dragModel:NarrativeModel|undefined,dragOwner:typeof owner|undefined;
 const explanation=el('section',area);explanation.className='forge-station-explanation';explanation.setAttribute('aria-label','Stationserklärung');
 const explanationTitle=el('strong',explanation),explanationText=el('p',explanation);
 const layout=el('div',section);layout.className='forge-thought-layout';const column=el('section',layout);column.className='forge-stations';column.setAttribute('aria-label','Modellstationen');layout.append(area);area.prepend(explanation);
 const scale=()=>Number(getComputedStyle(document.documentElement).getPropertyValue('--ui-scale'))||1;
 const divider=paneSplitter({parent:layout,label:'Breite der Modellstationen',key:'stromscript-forge-stations-width',width:()=>column.getBoundingClientRect().width,
  bounds:()=>[150*scale(),layout.getBoundingClientRect().width-18-340*scale()],
  apply:width=>{if(width===undefined)layout.style.removeProperty('--forge-stations-width');else layout.style.setProperty('--forge-stations-width',width+'px');}});
 area.before(divider.element);const layoutSize=new ResizeObserver(()=>{if(shown)divider.refresh();});layoutSize.observe(layout);
 const toggle=button(bar,'Modellzuordnung',()=>{shown=!shown;try{localStorage.setItem(visibilityKey,String(shown));}catch{}if(!shown){filter='all';ideas.filterStation('all');}render();});toggle.className='ideas-short-toggle';toggle.prepend(switchMark());toggle.setAttribute('aria-controls','forge-model-stations');column.id='forge-model-stations';
 const buttons=new Map<string,HTMLButtonElement>();
 function explain(id?:string){explained=id;const m=model(),s=modelStations(m).find(s=>s.id===id);explanationTitle.textContent=s?.name??m?.name??'Erzählmodell';explanationText.textContent=s?.explanation??m?.description??'Ein Erzählmodell wählen, um Gedanken nach Stationen einzuordnen.';}
 function render(){
  frame=0;if(holding){deferred=true;return;}const m=model(),stations=modelStations(m),entries=ideas.entries();toggle.setAttribute('aria-pressed',String(shown));column.hidden=explanation.hidden=divider.element.hidden=!shown;if(!shown)divider.cancel();layout.classList.toggle('with-stations',shown);if(shown)divider.refresh();
  const libraryId=currentView().narrativeLibraryId;
  if(filter!=='all'&&filter!=='unassigned'&&!stations.some(s=>filter===modelStationKey(m!.id,s.id,libraryId))&&filter!=='other')filter='all';
  const known=new Set(stations.map(s=>modelStationKey(m!.id,s.id,libraryId))),other=entries.filter(e=>{const r=modelRole(e.extra),label=ideas.stationLabel(e.extra);return r&&(!label?.station||!known.has(label.key));});
  ideas.filterStation(filter);const ordered:HTMLElement[]=[];
  const row=(id:string,label:string,count:number,station?:string)=>{
   let b=buttons.get(id);if(!b){b=button(column,'',()=>{filter=id;ideas.filterStation(filter);render();});b.className='forge-station';el('span',b);el('span',b).className='forge-station-count';buttons.set(id,b);}
   b.dataset.station=station??id;b.setAttribute('aria-pressed',String(filter===id));relabel(b.children[0],label);relabel(b.children[1],String(count));b.onpointerenter=()=>explain(station);b.onfocus=()=>explain(station);ordered.push(b);return b;
  };
  row('all','Alle Gedanken',entries.filter(e=>e.text.trim()).length);row('unassigned','Noch nicht eingeordnet',entries.filter(e=>!modelRole(e.extra)&&e.text.trim()).length);
  for(const s of stations){const key=modelStationKey(m!.id,s.id,libraryId);row(key,s.name,entries.filter(e=>{const label=ideas.stationLabel(e.extra);return label?.station&&label.key===key;}).length,s.id);}
  if(other.length)row('other','Erhaltene andere Zuordnungen',other.length);
  for(const [id,b]of buttons)if(!ordered.includes(b)){b.remove();buttons.delete(id);}ordered.forEach((b,index)=>{if(column.children[index]!==b)column.insertBefore(b,column.children[index]??null);});explain(explained);
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(render);}
 const start=(event:PointerEvent)=>{if((event.target as Element).closest('.forge-ideas [data-idea-handle]')){holding=true;dragModel=model();dragOwner=activeEntry();}};
 const stop=()=>{if(!holding)return;holding=false;dragModel=undefined;dragOwner=undefined;if(deferred){deferred=false;schedule();}};
 const key=(event:KeyboardEvent)=>{if(event.key==='Escape')stop();};
 document.addEventListener('pointerdown',start,true);document.addEventListener('pointerup',stop);document.addEventListener('pointercancel',stop);document.addEventListener('lostpointercapture',stop);window.addEventListener('strom-workspace-area',stop);window.addEventListener('keydown',key,true);window.addEventListener('blur',stop);
 const hit=(x:number,y:number)=>{if(!shown||activeEntry()!==owner||dragOwner!==owner||dragModel!==model())return;return [...column.querySelectorAll<HTMLButtonElement>('.forge-station')].find(b=>{const rect=b.getBoundingClientRect();return b.dataset.station!=='all'&&b.dataset.station!=='other'&&x>=rect.left&&x<=rect.right&&y>=rect.top&&y<=rect.bottom;});};
 const release=ideas.setDropTarget({over(x,y){column.querySelectorAll('.drop-target').forEach(b=>b.classList.remove('drop-target'));const b=hit(x,y);if(b){b.classList.add('drop-target');explain(b.dataset.station);}return !!b;},drop(id,x,y){const b=hit(x,y);if(!b)return false;const m=model(),s=modelStations(m).find(s=>s.id===b.dataset.station);if(b.dataset.station!=='unassigned'&&!s)return false;const patch=narrativePatch(ideas.plan(),currentView().narrativeTimeline);ideas.update(id,{modelRole:s&&m?stationRole(m,s,patch.modelLibrary.id):undefined},patch);ideas.flush();b.classList.remove('drop-target');return true;}});
 const unsubscribe=ideas.onChange(schedule);render();
 return {refresh:schedule,dispose(){cancelAnimationFrame(frame);release();unsubscribe();ideas.filterStation('all');document.removeEventListener('pointerdown',start,true);document.removeEventListener('pointerup',stop);document.removeEventListener('pointercancel',stop);document.removeEventListener('lostpointercapture',stop);window.removeEventListener('strom-workspace-area',stop);window.removeEventListener('keydown',key,true);window.removeEventListener('blur',stop);layoutSize.disconnect();divider.dispose();layout.before(area);layout.remove();explanation.remove();toggle.remove();}};
}
