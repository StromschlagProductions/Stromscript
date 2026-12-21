import type {Document, Run} from './model';

/** One casing rule for the explicitly authored name/heading fields only. */
export const uppercaseName = (text:string) => text.toLocaleUpperCase('de');

/** Explicit correction value, never a validator or serialization side effect.
 * Existing identities, run styles and opaque provenance remain untouched. */
export function uppercaseNameFields(document:Document):Document {
  let changed=false;
  const blocks=document.blocks.map(block=>{
    if(block.kind!==0&&block.kind!==2)return block;
    const runs=block.runs.map(run=>{
      const text=uppercaseName(run[0]);
      if(text===run[0])return run;
      changed=true;return [text,...run.slice(1)] as Run;
    });
    return runs.some((run,i)=>run!==block.runs[i])?{...block,runs}:block;
  });
  let rolesChanged=false;
  const roles=Object.fromEntries(Object.entries(document.project?.roles??{}).map(([id,role])=>{
    const name=uppercaseName(role.name);
    if(name===role.name)return [id,role];
    rolesChanged=true;return [id,{...role,name}];
  }));
  if(!changed&&!rolesChanged)return document;
  return {...document,blocks,...(rolesChanged?{project:{...document.project,roles}}:{})};
}
