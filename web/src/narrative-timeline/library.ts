import {readPreferences,validateCustom} from './preferences';
const object=(value:unknown):value is Record<string,any>=>!!value&&typeof value==='object'&&!Array.isArray(value);
/** Author-owned model choice/custom station definitions travel with the same
 * project plan. Legacy device-only preferences remain the read fallback. */
export function projectNarrative(plan:unknown):unknown{
 const library=object(plan)?plan.modelLibrary:undefined;
 return object(library)&&library.format==='stromscript.narrative-library'&&library.version===1?library.preferences:undefined;
}
export function projectNarrativeId(plan:unknown):string|undefined{const library=object(plan)?plan.modelLibrary:undefined;return object(library)&&library.format==='stromscript.narrative-library'&&library.version===1&&typeof library.id==='string'?library.id:undefined;}
export function narrativePatch(plan:Record<string,unknown>,preferences:unknown){
 const old=plan.modelLibrary;
 if(old!==undefined&&(!object(old)||old.format!=='stromscript.narrative-library'||old.version!==1))throw Error('Unbekannte Erzählmodell-Ablage. Die vorhandenen Definitionen bleiben erhalten.');
 if(object(old)&&object(old.preferences)&&old.preferences.custom!==undefined)validateCustom(old.preferences.custom);
 const next=readPreferences(preferences);
 return {modelLibrary:{...(object(old)?old:{}),format:'stromscript.narrative-library',version:1,id:projectNarrativeId(plan)??crypto.randomUUID(),preferences:{...(object(old)&&object(old.preferences)?old.preferences:{}),...next}}};
}
