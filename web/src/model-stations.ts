import type {NarrativeModel} from './narrative-timeline/contracts';
import {getModel} from './narrative-timeline/models';
import {readPreferences} from './narrative-timeline/preferences';
import {modelRole,clockText,targetSeconds,type ModelRole} from './forge-plan-data';
import type {RuntimeSnapshot} from './timeline/contracts';
export interface ModelStation {id:string;name:string;at:number;explanation:string;kind:'phase'|'landmark'}
export const modelStationKey=(model:string,station:string,libraryId?:string)=>JSON.stringify(model==='custom'?[model,libraryId??null,station]:[model,station]);
/** Old landmark IDs keep their meaning. Phases have a separate namespace. */
export function modelStations(model:NarrativeModel|undefined):ModelStation[]{return model?[...model.phases.map(p=>({id:'phase:'+p.id,name:p.name,at:p.start,explanation:p.explanation,kind:'phase' as const})),...model.landmarks.map(p=>({id:p.id,name:p.name,at:p.at,explanation:p.explanation,kind:'landmark' as const}))].sort((a,b)=>a.at-b.at||(a.kind===b.kind?a.id.localeCompare(b.id):a.kind==='phase'?-1:1)):[];}
export function stationRole(model:NarrativeModel,station:ModelStation,libraryId?:string):ModelRole{return {model:model.id,landmark:station.id,name:station.name,modelName:model.name,...(model.id==='custom'&&libraryId?{libraryId}:{})};}
export function stationLabel(extra:Record<string,unknown>|null,custom:NarrativeModel|undefined,seconds:number|null,libraryId?:string){
 const role=modelRole(extra);if(!role)return undefined;const model=role.model==='custom'&&(!custom||role.libraryId&&role.libraryId!==libraryId)?undefined:getModel(role.model,custom),station=modelStations(model).find(s=>s.id===role.landmark),name=station?.name??role.name??role.landmark;
 return {key:modelStationKey(role.model,role.landmark,role.libraryId),name,model:model?.name??role.modelName??role.model,text:name+(station&&seconds!==null&&Number.isFinite(seconds)&&seconds>0?' · ca. '+clockText(station.at*seconds):''),station};
}
/** Same existing basis as the narrative overlay, with no preview/example time. */
export function stationSeconds(preferences:unknown,plan:unknown,runtime:RuntimeSnapshot|undefined):number|null{
 const {basis}=readPreferences(preferences),seconds=basis.kind==='target'?basis.seconds:basis.kind==='plan'?targetSeconds(plan):basis.kind==='estimate'&&runtime?.status==='ready'?runtime.analysis.total.estimate:null;
 return seconds!==null&&Number.isFinite(seconds)&&seconds>0?seconds:null;
}
