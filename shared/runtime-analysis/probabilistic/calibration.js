import {compareProductionDataset} from './comparison.js';
import {configureCandidate,PROBABILISTIC_VERSION} from './model.js';
import {fingerprint} from './random.js';
const allowed=['speechScale','gapScale','mediaScale'];
const average=xs=>xs.reduce((a,b)=>a+b,0)/xs.length;
function rank(matrix){
 const a=matrix.map(r=>[...r]);let row=0;
 for(let col=0;col<(a[0]?.length||0);col++){
  let pivot=row;for(let i=row+1;i<a.length;i++)if(Math.abs(a[i][col])>Math.abs(a[pivot][col]))pivot=i;
  if(!a[pivot]||Math.abs(a[pivot][col])<1e-6)continue;
  [a[row],a[pivot]]=[a[pivot],a[row]];const v=a[row][col];for(let j=col;j<a[row].length;j++)a[row][j]/=v;
  for(let i=0;i<a.length;i++)if(i!==row){const f=a[i][col];for(let j=col;j<a[i].length;j++)a[i][j]-=f*a[row][j];}row++;
 }
 return row;
}
/** Local mean-parameter fitting. Shared draws keep the objective reproducible.
 * No variance/distribution fitting or claim of empirical interval calibration. */
export function fitRuntimeParameters(dataset,{parameters={},fitParameters=['speechScale'],samples=128,seed=20261217,iterations=5,shrinkage=.01}={}){
 if(!Array.isArray(fitParameters)||!fitParameters.length||new Set(fitParameters).size!==fitParameters.length||fitParameters.some(k=>!allowed.includes(k))||!Number.isInteger(iterations)||iterations<1||iterations>10||!Number.isFinite(shrinkage)||shrinkage<0||shrinkage>10)throw new TypeError('Invalid fitting settings');
 const p=configureCandidate(parameters);
 if(fitParameters.some(key=>p[key]<.5||p[key]>2)||!Number.isSafeInteger(samples)||samples<8||samples>4096)throw new TypeError('Invalid bounded fit parameters or sample count');
 // Validate ALL identities and splits before excluding held-out observations.
 compareProductionDataset(dataset,{candidate:{parameters:p,samples:8,seed}});
 const trainRefs=dataset.references.filter(r=>r.split==='train');
 const trainingIds=[...new Set(trainRefs.map(r=>r.productionId))];
 if(trainRefs.some(r=>r.measurement.status!=='measured'&&r.measurement.status!=='synthetic'))throw new TypeError('Approximate totals cannot train a model');
 const sceneRefs=trainRefs.filter(r=>r.scope==='scene');
 if(trainingIds.length<2||sceneRefs.length<Math.max(4,fitParameters.length*3))return {status:'insufficient-data',reason:'At least two training productions and multiple measured scenes are required; reported totals alone are not calibration.',parameters:p,calibrated:false};
 // Never count a scene and its enclosing production duration twice in the fit.
 const train={documents:dataset.documents.filter(d=>trainingIds.includes(d.productionId)),references:trainRefs.filter(r=>r.scope==='scene'||!sceneRefs.some(s=>s.productionId===r.productionId))};
 const evaluate=parameters=>{
  const report=compareProductionDataset(train,{candidate:{parameters,samples,seed}});
  const rows=report.reports.find(r=>r.id==='hierarchical').rows;
  const objective=average(trainingIds.map(id=>average(rows.filter(r=>r.productionId===id).map(r=>{const e=Math.abs(r.errorSeconds)/Math.max(10,r.actualSeconds);return e<.2?e*e/2:.2*(e-.1);}))))+shrinkage*fitParameters.reduce((a,k)=>a+Math.log(parameters[k])**2,0);
  return {objective,rows};
 };
 let best=evaluate(p);const initial=best.objective;
 const columns=fitParameters.map(key=>{const next=evaluate({...p,[key]:p[key]*1.05});return next.rows.map((r,i)=>(r.predictedSeconds-best.rows[i].predictedSeconds)/Math.max(1,best.rows[i].predictedSeconds));});
 const matrix=best.rows.map((_,i)=>columns.map(col=>col[i]));
 if(rank(matrix)<fitParameters.length)return {status:'unidentifiable',reason:'Requested mean parameters are collinear or have no observable effect.',parameters:p,calibrated:false};
 // Bounded coordinate refinement of the nonlinear graph; no unrestricted redundant WPM fit.
 for(let iteration=0;iteration<iterations;iteration++)for(const key of fitParameters){
  const radius=.5/(2**iteration),center=p[key];
  for(const factor of [-1,-.5,.5,1]){
   const value=Math.min(2,Math.max(.5,center*Math.exp(factor*radius))),trial={...p,[key]:value},result=evaluate(trial);
   if(result.objective<best.objective){Object.assign(p,trial);best=result;}
  }
 }
 return {status:'fitted',modelVersion:PROBABILISTIC_VERSION,parameters:p,profileId:fingerprint(p),fitParameters,samples,seed,
  trainingProductions:trainingIds.length,trainingScenes:sceneRefs.length,dataKind:trainRefs[0].measurement.status,
  initialObjective:initial,finalObjective:best.objective,calibrated:false,intervalsValidated:false,
  validation:compareProductionDataset(dataset,{candidate:{parameters:p,samples,seed}})};
}
