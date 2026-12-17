// Invented scripts and timings for mechanisms/tests. Never production reference data.
export function syntheticScript({scenes=3,turns=4,repeat=1}={}){
 let next=1;const id=()=>`97000000-0000-4000-8000-${String(next++).padStart(12,'0')}`;
 const blocks=[];const voices=['98000000-0000-4000-8000-000000000001','98000000-0000-4000-8000-000000000002'];
 for(let s=0;s<scenes;s++){
  blocks.push({id:id(),kind:0,runs:[['SYNTHETISCHE SZENE '+(s+1),false,false]]});
  for(let t=0;t<turns;t++)blocks.push({id:id(),kind:2,role:voices[t%2],runs:[[t%2?'BEN':'ADA',false,false]]},{id:id(),kind:3,runs:[['Heute gehen wir zum alten Haus. Wir haben wenig Zeit. '.repeat(repeat).trim(),false,false]]});
 }
 return {format:'stromscript',version:2,blocks};
}
export function syntheticDataset(){
 const documents=[],references=[];
 for(let p=0;p<4;p++){
  const productionId='SYNTHETIC-'+p,revision='synthetic-revision/1',cutId='synthetic-cut/1',split=p<2?'train':p===2?'validation':'test';
  const document=syntheticScript({scenes:3,turns:2+p%2});documents.push({productionId,revision,cutId,document});
  let end=0,index=0;
  for(const block of document.blocks)if(block.kind===0){
   // Independent manufactured recording clock, unrelated to page counts or candidate output.
   const words=11*(2+p%2),seconds=words*60/100+.65*(1+p%2)+.25*index;
   references.push({schemaVersion:1,productionId,revision,cutId,scope:'scene',sceneId:block.id,sceneIndex:index++,actualSeconds:seconds,split,measurement:{status:'synthetic',definition:'Manufactured scene clock, not audio',startSeconds:end,endSeconds:end+seconds,toleranceSeconds:1e-8}});end+=seconds;
  }
  references.push({schemaVersion:1,productionId,revision,cutId,scope:'production',actualSeconds:end,split,measurement:{status:'synthetic',definition:'Sum of manufactured scenes, not audio',startSeconds:0,endSeconds:end,toleranceSeconds:1e-8}});
 }
 return {documents,references};
}
