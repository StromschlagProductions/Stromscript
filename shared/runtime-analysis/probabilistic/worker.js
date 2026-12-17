import {handleRuntimeRequest} from '../worker-handler.js';
import {editorSummary} from '../editor.js';
import {compareRuntimeModels} from './comparison.js';
import {fitRuntimeParameters} from './calibration.js';
export function calculateComparison(document,{cursor,candidate={},calibrationDataset,...options}={}){
 const fit=calibrationDataset?fitRuntimeParameters(calibrationDataset,{parameters:candidate.parameters}):undefined;
 const comparison=compareRuntimeModels(document,{...options,candidate:{...candidate,...(fit?.status==='fitted'?{parameters:fit.parameters}:{})}});
 return {parameters:comparison.candidate.parameters,timeline:comparison.existing,summary:editorSummary(document,comparison.existing,cursor),comparison,...(fit?{fit}:{})};
}
export function handleComparisonRequest(request){return handleRuntimeRequest(request,calculateComparison);}
if(typeof self!=='undefined'&&typeof self.addEventListener==='function'&&typeof document==='undefined')self.addEventListener('message',({data})=>{const response=handleComparisonRequest(data);if(response)self.postMessage(response);});
