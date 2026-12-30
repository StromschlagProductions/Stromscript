import {libraryProjects,type Project} from './bridge';
import {fold} from './model';
export type Reference={project:string;projectName:string;block:string;scene:number;heading:string;take?:number;type:string;text:string};
export function contains(text:string,names:string[]){const hay=fold(text);return names.some(name=>{const target=fold(name.trim());if(!target)return false;let at=-1;while((at=hay.indexOf(target,at+1))>=0){const left=hay.slice(0,at).slice(-1),right=hay.slice(at+target.length,at+target.length+1);if(!/[\p{L}\p{N}_]/u.test(left)&&!/[\p{L}\p{N}_]/u.test(right))return true;}return false;});}
export async function references(projects:{id:string;name:string}[],names:string[],valid:()=>boolean){const results:Reference[]=[],unavailable:string[]=[];
 for(const project of projects){if(!valid())return {results,unavailable};let source:Project|undefined;try{source=await libraryProjects.read(project.id);}catch{}if(!source){unavailable.push(project.name);continue;}let scene=0,heading='Vorbemerkung',take=0,role='';
  for(const [index,b]of source.blocks.entries()){if(index%1000===0){await new Promise<void>(r=>setTimeout(r,0));if(!valid())return {results,unavailable};}
   if(b.kind===0){scene++;heading=b.text;role='';}if(b.kind===2){role=b.text;if(b.text.trim())take++;}
   const speaking=b.kind===3&&contains(role,names),mention=contains(b.text,names);if(!speaking&&!mention)continue;
   results.push({project:project.id,projectName:source.name,block:b.id,scene,heading,take:b.kind===3?take:undefined,type:speaking?'Sprechende Rolle':b.kind===3?'Erwähnung im Dialog':[1,4,10].includes(b.kind)?'Handlung / Spielanweisung':[5,6].includes(b.kind)?'SFX / Atmo':'Sonstiges Textvorkommen',text:b.text});
  }
 }return {results,unavailable};
}
