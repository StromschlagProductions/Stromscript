/* Synthetic acceptance probe only. Tee the real rendered app audio into a
 * recorder; keep the normal output and never replace decode/start/mixing. */
(() => {
 const proof=window.__typewriterCapture={starts:[],stops:0,ended:0,peak:0,energy:0,frames:0,contexts:[],nodes:[],pcm:[],sampleRate:0};
 const buffers=new WeakMap();let identity=0;
 const createGain=AudioContext.prototype.createGain;
 AudioContext.prototype.createGain=function(...args){
  const context=this,gain=createGain.apply(context,args),connect=gain.connect;
  let tapped=false;
  gain.connect=function(destination,...rest){
   if(!tapped&&destination===context.destination){
    tapped=true;
    const stream=context.createMediaStreamDestination(),input=context.createMediaStreamSource(stream.stream),recorder=context.createScriptProcessor(1024,1,1);
    connect.call(gain,stream);input.connect(recorder);recorder.connect(context.destination);
    recorder.onaudioprocess=e=>{const samples=e.inputBuffer.getChannelData(0);for(const sample of samples){proof.peak=Math.max(proof.peak,Math.abs(sample));proof.energy+=sample*sample;}proof.frames+=samples.length;if(proof.pcm.length<384000)proof.pcm.push(...samples.subarray(0,384000-proof.pcm.length));};
    proof.sampleRate=context.sampleRate;proof.contexts.push(context);proof.nodes.push(stream,input,recorder);
   }
   return connect.call(gain,destination,...rest);
  };
  return gain;
 };
 const start=AudioBufferSourceNode.prototype.start,stop=AudioBufferSourceNode.prototype.stop;
 AudioBufferSourceNode.prototype.start=function(...args){
  const b=this.buffer;if(b&&!buffers.has(b))buffers.set(b,++identity);
  proof.starts.push({buffer:b?buffers.get(b):null,duration:b?.duration,rate:this.playbackRate.value,when:args[0]??0});
  this.addEventListener('ended',()=>proof.ended++,{once:true});
  return start.apply(this,args);
 };
 AudioBufferSourceNode.prototype.stop=function(...args){proof.stops++;return stop.apply(this,args);};
})();
