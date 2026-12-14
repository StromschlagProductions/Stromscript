import {createState,RevisionProject,createAnchor,compareStates,planRestore,applyRestorePlan,setDisabled,type ScriptDocument,type AnchorResolution,resolveAnchor} from '../index.js';
import {saveDirectory,loadDirectory,saveBundle,loadBundle} from '../node-storage.js';
import {openDatabase,saveIndexedDB,loadIndexedDB} from '../indexeddb-storage.js';
async function sample(document:ScriptDocument) {
 const state=createState(document,{projectId:'logical-id'}),project=new RevisionProject(state);
 await project.captureVersion({id:'first',label:'Erste Fassung'});
 const anchor=await createAnchor(state,{blockId:'dialogue',from:0,to:3});
 await project.addReview('first',{id:'comment',category:'editorial',text:'Prüfen',anchor});
 const resolution:AnchorResolution=await resolveAnchor(anchor,state);
 const result=await applyRestorePlan(state,await planRestore(state,state,{selection:{type:'takes',ids:['take']}}));
 compareStates(state,result);setDisabled(state,{type:'scenes',ids:['scene']});
 const head=await saveDirectory('/local/synthetic',project);await saveDirectory('/local/synthetic',project,{expectedHead:head});await loadDirectory('/local/synthetic');await saveBundle('/local/synthetic/history.json',project);await loadBundle('/local/synthetic/history.json');
 const db=await openDatabase('synthetic');await saveIndexedDB(db,project);await loadIndexedDB(db,project.projectId);db.close();
 return resolution;
}
void sample;
