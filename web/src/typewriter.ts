import type {Editor} from '@tiptap/core';
import {activeEntry} from './workspace';
import {presentDialog} from './window-frame';
import key1 from '../../assets/audio/typewriter-approved/anschlag-a-1.wav?url&no-inline';
import key2 from '../../assets/audio/typewriter-approved/anschlag-a-2.wav?url&no-inline';
import key3 from '../../assets/audio/typewriter-approved/anschlag-a-3.wav?url&no-inline';
import key4 from '../../assets/audio/typewriter-approved/anschlag-a-4.wav?url&no-inline';
import key5 from '../../assets/audio/typewriter-approved/anschlag-a-5.wav?url&no-inline';
import key6 from '../../assets/audio/typewriter-approved/anschlag-a-6.wav?url&no-inline';
import carriage from '../../assets/audio/typewriter-approved/ruecklauf-C.wav?url&no-inline';
import space from '../../assets/audio/typewriter-approved/typew-space.wav?url&no-inline';
import modifier from '../../assets/audio/typewriter-approved/typew-shift.wav?url&no-inline';
import erase from '../../assets/audio/typewriter-approved/typew-backspace.wav?url&no-inline';
import provenance from '../../assets/audio/typewriter-approved/README.md?url&no-inline';
import './typewriter.css';

const settingKey='stromscript-typewriter-sound';
/** Device audio feedback, separate from document/history and normal typing.
 * Only a trusted physical input followed by a real editor change may sound. */
export function initializeTypewriter(editor:Editor){
 let enabled=false,volume=.5;
 try{const saved=JSON.parse(localStorage.getItem(settingKey)||'null');enabled=saved?.enabled===true;if(typeof saved?.volume==='number'&&Number.isFinite(saved.volume))volume=Math.max(0,Math.min(1,saved.volume));}catch{/* Device defaults. */}
 let context:AudioContext|undefined,gain:GainNode|undefined,loading:Promise<void>|undefined,buffers:AudioBuffer[]=[],failure='',last=-1,disposed=false;
 const voices=new Set<AudioBufferSourceNode>(),lifetime=new AbortController();
 let panel:HTMLDialogElement|undefined;
 type Stroke='key'|'return'|'erase'|'space'|'modifier';
 type Intent={owner:ReturnType<typeof activeEntry>;kind:Stroke;at:number;block:number;text:string;size:number;composition?:boolean};
 let intent:Intent|undefined,compositionBase:Intent|undefined,physicalText=false,physicalSpace=false,composing=false,compositionPhysical=false;
 const heldModifiers=new Set<string>();
 const scriptTarget=(target:EventTarget|null)=>target instanceof Element&&editor.view.dom.contains(target)&&!target.closest('.script-note')&&target.closest('.tiptap')===editor.view.dom;
 const usable=()=>enabled&&!disposed&&!!activeEntry()&&editor.isEditable;
 const render=()=>{if(!panel?.open)return;panel.querySelector<HTMLInputElement>('#typewriter-enabled')!.checked=enabled;panel.querySelector<HTMLInputElement>('#typewriter-volume')!.value=String(Math.round(volume*100));panel.querySelector('output')!.textContent=Math.round(volume*100)+' %';panel.querySelector<HTMLElement>('[role=status]')!.textContent=failure||(!enabled?'Ausgeschaltet':buffers.length?'Klänge bereit':'Klänge werden geladen …');};
 const remember=()=>{try{localStorage.setItem(settingKey,JSON.stringify({enabled,volume}));}catch{/* Session remains usable. */}};
 const stop=()=>{intent=undefined;physicalText=false;if(gain&&context)gain.gain.setValueAtTime(0,context.currentTime);for(const source of voices){try{source.stop();}catch{/* Already ended. */}}voices.clear();};
 function prepare(){
  if(disposed||failure)return;
  if(!loading)loading=(async()=>{
   context??=new AudioContext();if(!gain){gain=context.createGain();gain.gain.value=enabled?volume:0;gain.connect(context.destination);}
   const decoded=await Promise.all([key1,key2,key3,key4,key5,key6,carriage,space,modifier,erase].map(async url=>{const response=await fetch(url);if(!response.ok)throw Error('Klänge sind auf diesem Gerät noch nicht verfügbar.');return context!.decodeAudioData(await response.arrayBuffer());}));
   if(!disposed)buffers=decoded;
  })().catch(()=>{failure='Klänge konnten nicht geladen werden. Schreiben bleibt möglich; zum erneuten Versuch aus- und einschalten.';}).finally(render);
  return loading;
 }
 function activate(){if(!enabled||disposed)return;prepare();if(context?.state==='suspended')void context.resume().catch(()=>{});}
 function play(kind:Stroke){
  // No delayed playback or queue. Already playing samples retain their tails.
  if(!usable()||buffers.length!==10||context?.state!=='running'||!gain||voices.size>=24)return;
  let choice={return:6,space:7,modifier:8,erase:9,key:0}[kind];
  if(kind==='key'){choice=Math.floor(Math.random()*(last<0?6:5));if(last>=0&&choice>=last)choice++;last=choice;}
  const source=context.createBufferSource();source.buffer=buffers[choice];voices.add(source);
  source.connect(gain);
  source.onended=()=>{voices.delete(source);source.disconnect();};source.start();
 }
 function enable(value:boolean){enabled=value;intent=undefined;if(!enabled)stop();else{failure='';if(!buffers.length)loading=undefined;activate();if(gain&&context)gain.gain.setValueAtTime(volume,context.currentTime);}remember();render();}
 const makeIntent=(kind:Stroke):Intent=>({kind,owner:activeEntry(),at:performance.now(),block:editor.state.selection.$from.index(0),text:editor.state.selection.$from.parent.textContent,size:editor.state.doc.content.size});
 const down=(event:KeyboardEvent)=>{
  if(!event.isTrusted||!scriptTarget(event.target))return;
  intent=undefined;physicalText=false;if(!usable())return;activate();
  if(['Shift','Control','Alt'].includes(event.key)){
   if(!event.repeat&&!heldModifiers.has(event.code)){heldModifiers.add(event.code);play('modifier');}return;
  }
  if(composing||event.isComposing){compositionPhysical=true;return;}
  // Holding the key deletes on, but sounds once, like a held letter.
  if((event.key==='Backspace'||event.key==='Delete')&&!event.defaultPrevented&&!event.repeat&&!event.shiftKey&&!event.altKey){intent=makeIntent('erase');return;}
  if(event.defaultPrevented||event.repeat||event.ctrlKey||event.metaKey||event.altKey)return;
  if(event.key==='Enter')intent=makeIntent('return');
  else {physicalText=Array.from(event.key).length===1;physicalSpace=event.key===' ';}
 };
 editor.view.dom.addEventListener('keydown',down,{capture:true,signal:lifetime.signal});
 editor.view.dom.addEventListener('keyup',()=>{physicalText=false;if(!intent?.composition)intent=undefined;},{signal:lifetime.signal});
 window.addEventListener('keyup',event=>heldModifiers.delete(event.code),{signal:lifetime.signal});
 window.addEventListener('blur',()=>{heldModifiers.clear();intent=undefined;physicalText=false;},{signal:lifetime.signal});
 editor.view.dom.addEventListener('beforeinput',event=>{
  if(!event.isTrusted||!scriptTarget(event.target)||!usable()||composing||event.isComposing)return;
  if(intent?.composition&&['insertText','insertCompositionText','insertFromComposition'].includes(event.inputType))return;
  if(physicalText&&event.inputType==='insertText'&&event.data)intent=makeIntent(physicalSpace?'space':'key');
  else if(intent?.kind==='erase'?!event.inputType.startsWith('delete'):!['insertLineBreak','insertParagraph'].includes(event.inputType))intent=undefined;
  physicalText=false;
 },{capture:true,signal:lifetime.signal});
 editor.view.dom.addEventListener('pointerdown',event=>{if(event.isTrusted&&scriptTarget(event.target))activate();},{passive:true,signal:lifetime.signal});
 editor.view.dom.addEventListener('compositionstart',event=>{if(!event.isTrusted||!scriptTarget(event.target))return;composing=true;compositionPhysical=false;compositionBase=makeIntent('key');intent=undefined;},{signal:lifetime.signal});
 editor.view.dom.addEventListener('compositionend',event=>{
  // Chrome/editor finalization may emit an untrusted end after a genuine
  // trusted composition. The trusted start + physical key + changed text are
  // the authorization; a standalone scripted end never creates an intent.
  if(!scriptTarget(event.target)||!composing)return;composing=false;
  const base=compositionBase;compositionBase=undefined;
  if(usable()&&compositionPhysical&&event.data&&base&&base.owner===activeEntry()){
    intent={...base,at:performance.now(),composition:true};updated();
  }
  compositionPhysical=false;
 },{signal:lifetime.signal});
 const updated=()=>{
  if(!usable())return;
  if(composing||editor.view.composing&&!intent?.composition)return;
  const pending=intent;if(!pending)return;
  if(pending.owner!==activeEntry()||performance.now()-pending.at>200){intent=undefined;return;}
  const block=editor.state.doc.maybeChild(pending.block);
  if(pending.kind==='key'&&block?.textContent===pending.text)return;
  if(pending.kind==='erase'&&editor.state.doc.content.size>=pending.size){intent=undefined;return;}
  intent=undefined;play(pending.kind);
 };
 editor.on('update',updated);
 const changed=()=>{intent=undefined;physicalText=false;physicalSpace=false;heldModifiers.clear();composing=false;compositionPhysical=false;compositionBase=undefined;};
 window.addEventListener('strom-document-changed',changed,{signal:lifetime.signal});
 function show(){
  if(panel?.open){panel.focus();return;}
  const d=panel=document.createElement('dialog');d.className='typewriter-settings';d.setAttribute('aria-label','Schreibmaschinensound');
  d.innerHTML='<h2>Schreibmaschinensound</h2><label><input id="typewriter-enabled" type="checkbox"> Schreibmaschinensound aktivieren</label><label>Lautstärke <input id="typewriter-volume" type="range" min="0" max="100" step="1" aria-label="Lautstärke"><output></output></label><p role="status"></p><a class="typewriter-sources" target="_blank" rel="noopener noreferrer">Quellen und Bearbeitung</a><button type="button">Schließen</button>';
  d.querySelector<HTMLAnchorElement>('a')!.href=provenance;
  const close=()=>{d.close();d.remove();if(panel===d)panel=undefined;};
  d.querySelector('button')!.onclick=close;d.addEventListener('cancel',e=>{e.preventDefault();close();});
  d.querySelector<HTMLInputElement>('#typewriter-enabled')!.onchange=e=>enable((e.target as HTMLInputElement).checked);
  d.querySelector<HTMLInputElement>('#typewriter-volume')!.oninput=e=>{volume=Number((e.target as HTMLInputElement).value)/100;if(gain&&context)gain.gain.setValueAtTime(enabled?volume:0,context.currentTime);remember();render();};
  document.body.append(d);presentDialog(d,{resizable:false});render();
 }
 const menu=[...document.querySelectorAll('header nav > details')].find(d=>d.querySelector('summary')?.textContent==='Werkzeuge')!.querySelector('.menu-items')!;
 const command=document.createElement('button');command.id='typewriter-settings-open';command.textContent='Schreibmaschinensound …';command.onclick=()=>{menu.closest('details')!.open=false;show();};menu.append(command);
 if(enabled)prepare();
 editor.on('destroy',()=>{disposed=true;stop();lifetime.abort();editor.off('update',updated);panel?.close();panel?.remove();command.remove();void context?.close().catch(()=>{});});
}
