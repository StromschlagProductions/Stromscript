/** Device list metadata only. Never removes projects, recoveries or bindings. */
const key='stromscript-project-lists-v1';
type State={version:1;recent:string[]|null;hidden:string[]};
function read(ids:string[]):State{
 const raw=localStorage.getItem(key);
 if(raw)try{const s=JSON.parse(raw);if(s.version===1&&(s.recent===null||Array.isArray(s.recent))&&Array.isArray(s.hidden)&&[...(s.recent??[]),...s.hidden].every(v=>typeof v==='string'))return s;}catch{}
 return {version:1,recent:null,hidden:[]};
}
function change(ids:string[],fn:(s:State)=>void){const s=read(ids);fn(s);localStorage.setItem(key,JSON.stringify(s));window.dispatchEvent(new Event('strom-project-lists'));}
export const recentProjectIds=(ids:string[])=>new Set(read(ids).recent??ids);
export const rememberProject=(id:string,ids:string[])=>change(ids,s=>{s.recent=[...(s.recent??ids).filter(x=>x!==id),id];});
export const clearRecentProjects=(ids:string[])=>change(ids,s=>{s.recent=[];});
export const hiddenProjects=()=>new Set(read([]).hidden);
export const setProjectsHidden=(ids:string[],hidden:boolean)=>change([],s=>{const values=new Set(s.hidden);for(const id of ids)hidden?values.add(id):values.delete(id);s.hidden=[...values];});
window.addEventListener('storage',e=>{if(e.key===key)window.dispatchEvent(new Event('strom-project-lists'));});
