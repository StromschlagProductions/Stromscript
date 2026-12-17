// Versioned deterministic streams; not cryptographic or a source of audio timing evidence.
export const mean = xs => xs.reduce((a,b)=>a+b,0)/xs.length;
export function random(seed, key) {
  let state=(seed>>>0)^2166136261;
  for(let i=0;i<key.length;i++)state=Math.imul(state^key.charCodeAt(i),16777619)>>>0;
  return ()=>{state=(state+0x6d2b79f5)>>>0;let x=state;x=Math.imul(x^(x>>>15),x|1);x^=x+Math.imul(x^(x>>>7),x|61);return ((x^(x>>>14))>>>0)/4294967296;};
}
export function normal(rng){return Math.sqrt(-2*Math.log(Math.max(Number.EPSILON,rng())))*Math.cos(2*Math.PI*rng());}
export function gamma(shape,rng){
  if(!(shape>0))throw new RangeError('Positive gamma shape required');
  if(shape<1)return gamma(shape+1,rng)*Math.pow(Math.max(Number.EPSILON,rng()),1/shape);
  const d=shape-1/3,c=1/Math.sqrt(9*d);
  for(let i=0;i<10000;i++){const x=normal(rng),v0=1+c*x;if(v0<=0)continue;const v=v0**3,u=rng();if(u<1-0.0331*x**4||Math.log(Math.max(u,Number.EPSILON))<0.5*x*x+d*(1-v+Math.log(v)))return d*v;}
  throw new RangeError('Gamma sampler did not converge');
}
export function unitNoise(cv,rng,family='lognormal'){
  if(cv===0)return 1;
  if(family==='gamma')return gamma(1/(cv*cv),rng)*cv*cv;
  const variance=Math.log1p(cv*cv);return Math.exp(Math.sqrt(variance)*normal(rng)-variance/2);
}
export function bounded(span,rng){
  if(span.low===span.high)return span.low;
  const f=(span.estimate-span.low)/(span.high-span.low);
  if(f===0||f===1)return span.estimate;
  const a=gamma(4*f,rng),b=gamma(4*(1-f),rng);
  return span.low+(span.high-span.low)*(a/(a+b));
}
export function describe(values){
  if(!values.length||Array.from(values).some(x=>!Number.isFinite(x)))throw new RangeError('Finite nonempty simulation required');
  const scale=Array.from(values).reduce((a,b)=>Math.max(a,Math.abs(b)),0);
  if(scale===0)return {mean:0,standardDeviation:0,p05:0,p50:0,p95:0,meanStandardError:0};
  // Normalize before moments: finite durations must not overflow a sum or square.
  const normalized=Array.from(values,x=>x/scale),sorted=[...normalized].sort((a,b)=>a-b),n=values.length,m=mean(normalized);
  const variance=normalized.reduce((sum,x)=>sum+(x-m)**2,0)/Math.max(1,n-1);
  const quantile=p=>{const at=(n-1)*p,i=Math.floor(at);return scale*(sorted[i]+(sorted[Math.min(i+1,n-1)]-sorted[i])*(at-i));};
  const result={mean:scale*m,standardDeviation:scale*Math.sqrt(variance),p05:quantile(.05),p50:quantile(.5),p95:quantile(.95),meanStandardError:scale*Math.sqrt(variance/n)};
  if(Object.values(result).some(x=>!Number.isFinite(x)))throw new RangeError('Non-finite distribution summary');
  return result;
}
export function canonical(value){
  if(Array.isArray(value))return '['+value.map(canonical).join(',')+']';
  if(value&&typeof value==='object')return '{'+Object.keys(value).sort().map(k=>JSON.stringify(k)+':'+canonical(value[k])).join(',')+'}';
  return JSON.stringify(value);
}
export function fingerprint(value){let h=2166136261;for(const c of canonical(value))h=Math.imul(h^c.codePointAt(0),16777619)>>>0;return 'fnv1a32:'+h.toString(16).padStart(8,'0');}
