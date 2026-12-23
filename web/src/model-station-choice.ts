import type {Ideas} from './ideas';
import type {NarrativeModel} from './narrative-timeline/contracts';
import {modelStations,stationRole} from './model-stations';
import {modelRole} from './forge-plan-data';
import {activeEntry,currentView} from './workspace';
import {readPreferences} from './narrative-timeline/preferences';
import {getModel} from './narrative-timeline/models';
import {el,button} from './dialog';
import {presentDialog} from './window-frame';
import {narrativePatch} from './narrative-timeline/library';
import {holdDocumentEdit} from './edit-leases';
export function chooseModelStation(ideas:Ideas,id:string,chosenModel?:NarrativeModel){
 const owner=activeEntry(),entry=ideas.entries().find(e=>e.id===id);if(!owner||!entry)return;
 const prefs=readPreferences(currentView().narrativeTimeline),model=chosenModel??getModel(prefs.modelId,prefs.custom),role=modelRole(entry.extra),stations=modelStations(model);
 const d=el('dialog',document.body);d.className='project-dialog station-choice';d.setAttribute('aria-label','Modellstation zuordnen');el('h2',d,'Modellstation zuordnen');
 const releaseEdit=holdDocumentEdit(owner,()=>d.open);d.addEventListener('close',releaseEdit,{once:true});
 const label=el('label',d,'Station '),choice=el('select',label);choice.setAttribute('aria-label','Modellstation');choice.add(new Option('Noch nicht eingeordnet',''));
 for(const s of stations)choice.add(new Option(s.name,s.id));
 const known=role?.model===model?.id&&stations.some(s=>s.id===role?.landmark)&&(!role?.libraryId||role.libraryId===currentView().narrativeLibraryId);
 if(role&&!known)choice.add(new Option((role.name??role.landmark)+' · erhaltene Zuordnung','__keep'));
 choice.value=role?(known?role.landmark:'__keep'):'';
 const description=el('p',d);description.className='station-choice-description';const explain=()=>{description.textContent=stations.find(s=>s.id===choice.value)?.explanation??(model?'Keine Modellstation zugeordnet.':'Ein Erzählmodell lässt sich in Story Forge wählen.');};choice.onchange=explain;explain();
 const message=el('p',d);message.setAttribute('role','status');
 button(d,'Übernehmen',()=>{if(activeEntry()!==owner||!ideas.entries().some(e=>e.id===id)){message.textContent='Das Zielprojekt wurde inzwischen gewechselt.';return;}if(choice.value==='__keep'){d.close();return;}const station=stations.find(s=>s.id===choice.value);try{const patch=narrativePatch(ideas.plan(),prefs);ideas.update(id,{modelRole:station&&model?stationRole(model,station,patch.modelLibrary.id):undefined},patch);ideas.flush();d.close();}catch(e){message.textContent=(e as Error).message;}});button(d,'Abbrechen',()=>d.close());d.addEventListener('close',()=>d.remove(),{once:true});document.body.append(d);presentDialog(d);return d;
}
