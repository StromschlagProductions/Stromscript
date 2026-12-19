// Algebraic control for a LINEAR sum, not a purported ACTORIST formula.
// Xi = mean_i exp(a_i Z - ||a_i||²/2). Cov(Xi,Xj)=mi*mj*(exp(ai·aj)-1).
export function linearLognormalMoments(terms){
 let mean=0,variance=0;
 for(const a of terms){
  if(!Number.isFinite(a.mean)||a.mean<0||!a.loadings||Object.values(a.loadings).some(x=>!Number.isFinite(x)))throw new TypeError('Invalid linear moment term');
  mean+=a.mean;
  for(const b of terms){let covarianceLog=0;for(const [key,value]of Object.entries(a.loadings))covarianceLog+=value*(b.loadings[key]||0);variance+=a.mean*b.mean*Math.expm1(covarianceLog);}
 }
 return {mean,variance:Math.max(0,variance),standardDeviation:Math.sqrt(Math.max(0,variance))};
}
export function momentMatchedLognormal({mean,variance}){
 if(!Number.isFinite(mean)||mean<0||!Number.isFinite(variance)||variance<0)throw new TypeError('Invalid moments');
 if(mean===0)return {p05:0,p50:0,p95:0};
 const sigma2=Math.log1p(variance/(mean*mean)),mu=Math.log(mean)-sigma2/2;
 return {p05:Math.exp(mu-1.6448536269514722*Math.sqrt(sigma2)),p50:Math.exp(mu),p95:Math.exp(mu+1.6448536269514722*Math.sqrt(sigma2))};
}
