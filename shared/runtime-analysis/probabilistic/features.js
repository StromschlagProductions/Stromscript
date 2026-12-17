import {normalizeDocument, scheduleTimeline} from '../index.js';
export const FEATURE_VERSION='runtime-features/de-proxy-1';
const words=s=>s.normalize('NFC').match(/[\p{L}\p{N}][\p{L}\p{N}\p{M}]*/gu)||[];
const negative=s=>/\b(nicht|kein(?:e|en)?|ohne)\b/iu.test(s);
export function speechFeatures(text){
  const tokens=words(text),lengths=tokens.map(t=>Array.from(t).length);
  const protectedText=text.replace(/\b(?:z\.\s*B\.|u\.\s*a\.|bzw\.|Dr\.|Prof\.|ca\.|etc\.)/giu,m=>m.replaceAll('.',' ')).replace(/(?<=\d)\.(?=\d)/g,' ');
  const sentenceStops=(protectedText.match(/[.!?…]+/g)||[]).length,clauses=(protectedText.match(/[,;:]/g)||[]).length;
  const syllables=tokens.reduce((s,t)=>s+Math.max(1,(t.match(/[aeiouyäöü]+/giu)||[]).length),0);
  return {words:tokens.length,syllables,characters:lengths.reduce((a,b)=>a+b,0),longWords:lengths.filter(n=>n>10).length,sentenceStops,clauses,meanSentenceWords:tokens.length/Math.max(1,sentenceStops)};
}
export function compileCandidate(document,options={}){
  const original=new Map(document.blocks.map(b=>[b.id,b])),directions=new Map(),roles=new Map();let role,delivery={emotion:false};
  // New parsing is confined to the candidate copy, never the source or frozen v1 model.
  const copy={...document,blocks:document.blocks.map(b=>{
    const text=b.runs.map(r=>r[0]).join('');
    if(b.kind===2){role=b.role;delivery={emotion:false};if(role)roles.set(role,{narrator:/^(erzähler(?:in)?|narrator|off[- ]?stimme)$/iu.test(text.trim())});}
    if(b.kind===0){delivery={emotion:false};role=undefined;}
    if([4,10].includes(b.kind)){
      const clean=text.trim().replace(/^\((.*)\)$/s,'$1').trim();
      const vocal=!negative(clean)&&/^(?:flüstert|flüsternd|schreit|schreiend|traurig|wütend|ängstlich|aufgeregt|weinend)$/iu.test(clean);
      const nonverbal=!negative(clean)&&/^(?:lacht|seufzt|schluchzt|atmet schwer)$/iu.test(clean);
      if(vocal||nonverbal)delivery={emotion:true};
      directions.set(b.id,{vocal,nonverbal});
      const pause=clean.match(/^(?:pause|stille|schweigen)\s*(?::|von|für)?\s*(\d+(?:[.,]\d+)?(?:\s*[-–]\s*\d+(?:[.,]\d+)?)?\s*(?:s|sek(?:unden?)?\.?|min(?:uten?)?\.?))$/iu);
      if(pause)return {...b,runs:[['Pause: '+pause[1],false,false]]};
    }
    if(b.kind===3)directions.set(b.id,{...delivery,narrator:!!roles.get(role)?.narrator});
    return b;
  })};
  const graph=normalizeDocument(copy,options);
  // Validate anchors and all existing contracts before compiling a numeric scheduler.
  scheduleTimeline(graph);
  const spoken=new Map();
  for(const b of copy.blocks)if(b.kind===3){
    const text=b.runs.map(r=>r[0]).join('');
    const fragments=text.split(/(\[[^\[\]]*\])/u).filter(s=>s.trim()&&!/^\[[^\[\]]*\]$/u.test(s));
    spoken.set(b.id,fragments);
  }
  const diagnostics=graph.diagnostics.map(d=>({...d}));
  const events=[],scenes=[],byId=new Map();
  for(const scene of graph.scenes){
    const indices=[];
    for(const event of scene.events){
      const text=original.get(event.sourceBlockId)?.runs.map(r=>r[0]).join('')||'';
      const context=directions.get(event.sourceBlockId)||{};
      const fragment=event.kind==='dialogue'?(spoken.get(event.sourceBlockId)?.shift()||''):'';
      const feature=speechFeatures(fragment);
      const explicit=event.duration!==null&&event.duration.high!==null&&event.evidence.some(x=>['annotation-duration','explicit-duration','explicit-pause'].includes(x));
      const index=events.length;
      const anchor=event.placement.anchorId===undefined?-1:byId.get(event.placement.anchorId);
      events.push({...event,sceneId:scene.id,features:feature,context,explicit,anchorIndex:anchor??-1,
        // Narrow lexical category, never automatic conversion of prose numbers to seconds.
        sustained:/\b(anhaltend|andauernd|anschwellend)\b/iu.test(text)&&!negative(text)});
      byId.set(event.id,index);indices.push(index);
      if(event.kind==='dialogue')diagnostics.push({code:'candidate-syllable-and-structure-proxies',blockId:event.sourceBlockId});
      if(context.emotion)diagnostics.push({code:'candidate-emotion-variance-assumption',blockId:event.sourceBlockId});
    }
    scenes.push({...scene,indices});
  }
  return {graph,events,scenes,diagnostics,words:events.reduce((a,e)=>a+e.words,0)};
}
