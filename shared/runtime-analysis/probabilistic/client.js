import {RuntimeWorkerClient} from '../worker-client.js';
/** Same coalescing/revision/privacy protocol; separate ON-DEMAND comparison worker.
 * Does not displace a primary runtime request or perform work on keystrokes. */
export class RuntimeComparisonClient extends RuntimeWorkerClient {
 constructor(options={}){super({workerFactory:()=>new Worker(new URL('./worker.js',import.meta.url),{type:'module'}),timeoutMs:180000,...options});}
}
