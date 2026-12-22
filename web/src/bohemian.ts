import type {Editor} from '@tiptap/core';
import {get,setMany} from 'idb-keyval';
import {FontSlot} from './font-slot';
import {presentDialog} from './window-frame';
import {fontConnection,connectFontDrive,downloadBohemian,uploadBohemian,type FontConnection} from './bohemian-drive';
import './bohemian.css';
const cacheKey='stromscript-bohemian-local',bindingKey='stromscript-bohemian-binding-v1';
type Source={accountId:string;root:string;digest:string;id:string;folderId:string};
/** The existing single device font/cache, plus a bounded explicit setup surface.
 * Downloads only read app-owned resources; uploading always needs a fresh choice. */
export function initializeBohemian(editor:Editor,onLoaded:(bytes:ArrayBuffer)=>void){
 const slot=new FontSlot('Bohemian Typewriter'),life=new AbortController();
 const file=document.querySelector<HTMLInputElement>('#font-file')!,command=document.querySelector<HTMLButtonElement>('#font-import')!;
 let revision=0,pendingRevision=-1,localReading=true,disposed=false,bytes:ArrayBuffer|undefined,localSaved=false,localSource:Source|undefined;
 let panel:HTMLDialogElement|undefined,busy=false,uploadLife:AbortController|undefined,downloadLife:AbortController|undefined,downloading=false,lastRemote='',lastRead=0;
 let offered:FontConnection|undefined,remoteKey='',message='Bohemian Typewriter ist auf diesem Gerät noch nicht eingerichtet.';
 let writes=Promise.resolve();
 command.textContent='Bohemian Typewriter einrichten …';
 const begin=()=>({revision:++revision,ticket:slot.reserve()});
 const current=(intent:{revision:number})=>!disposed&&intent.revision===revision;
 function render(){
  command.title=bytes?'Bohemian Typewriter lokal verfügbar · Einrichtung und Drive-Bereitstellung':'Bohemian Typewriter fehlt · einmalige Einrichtung möglich';
  document.body.dataset.bohemian=bytes?'ready':localReading||pendingRevision===revision?'loading':'missing';
  if(!panel?.open)return;
  const connection=fontConnection(),checkbox=panel.querySelector<HTMLInputElement>('#bohemian-drive-choice')!;
  if(connection?.key!==offered?.key){checkbox.checked=false;offered=connection;}
  panel.querySelector<HTMLElement>('.bohemian-connection')!.textContent=offered?`Drive: ${offered.accountLabel} · ${offered.rootLabel} / Schriften`:'Drive ist nicht verbunden. Lokale Einrichtung bleibt möglich.';
  checkbox.disabled=busy||!offered;panel.querySelector<HTMLButtonElement>('#bohemian-connect')!.disabled=busy;
  panel.querySelector<HTMLButtonElement>('#bohemian-choose')!.disabled=busy;
  panel.querySelector<HTMLButtonElement>('#bohemian-save')!.disabled=busy||!bytes||pendingRevision===revision;
  panel.querySelector<HTMLElement>('[role=status]')!.textContent=message;
 }
 async function accept(value:ArrayBuffer,intent:ReturnType<typeof begin>,source?:Source,check:()=>void=()=>{},save=true){
  if(!current(intent))return false;
  pendingRevision=intent.revision;render();
  const guard=()=>{check();if(!current(intent))throw Error('Eine neuere Schriftauswahl hat diesen Vorgang beendet.');};
  try{
   if(!(value instanceof ArrayBuffer)||!value.byteLength||value.byteLength>15000000)throw Error('Schrift maximal 15 MB; gültige TTF-/OTF-Datei auswählen.');
   const face=await slot.replace(intent.ticket,value,async()=>{
    guard();const {default:fontkit}=await import('@pdf-lib/fontkit');const font=(fontkit as any).create(new Uint8Array(value));
    if(!/bohemian\s*typewriter/i.test(`${font.familyName} ${font.fullName}`)||![...'ÄÖÜäöüß'].every(c=>font.hasGlyphForCodePoint(c.codePointAt(0)!)))throw Error('Datei ist keine Bohemian Typewriter mit vollständigen deutschen Umlauten.');guard();
   },guard);
   if(!face||!current(intent))return false;guard();bytes=value;localSaved=!save;localSource=source;
   document.documentElement.style.setProperty('--heading-font','"Bohemian Typewriter"');onLoaded(value);
   if(save){const write=writes.then(async()=>{if(current(intent)&&slot.current===face){guard();await setMany([[cacheKey,value],[bindingKey,source??null]]);guard();}});
    writes=write.catch(()=>{});await write;if(current(intent)&&slot.current===face)localSaved=true;}
   if(current(intent)){message=source?'Bohemian Typewriter aus Drive geprüft und lokal gespeichert · auch offline verfügbar.':'Bohemian Typewriter lokal geprüft und gespeichert · auch offline verfügbar.';render();}
   return true;
  }finally{if(pendingRevision===intent.revision)pendingRevision=-1;render();}
 }
 const startupRevision=revision,startupTicket=slot.reserve();
 const ready=get(cacheKey).then(async value=>{if(value&&revision===startupRevision)await accept(value,{revision:startupRevision,ticket:startupTicket},undefined,()=>{},false);}).catch(()=>{if(!bytes)message='Lokale Schrift konnte nicht geladen werden. Die vorhandenen Daten bleiben erhalten; bitte Einrichtung prüfen.';}).finally(()=>{localReading=false;render();void refresh();});
 file.onchange=async()=>{
  const selected=file.files?.[0];if(!selected)return;
  const intent=begin();pendingRevision=intent.revision;message='Originalschrift wird geprüft …';render();
  try{if(selected.size>15000000)throw Error('Schrift maximal 15 MB.');await accept(await selected.arrayBuffer(),intent);}
  catch(error){if(current(intent)){message=(error instanceof Error?error.message:'Schrift konnte nicht eingerichtet werden.')+(bytes?(localSaved?' Die bisher gültige lokale Schrift bleibt verfügbar.':' Die geprüfte Schrift ist nur in dieser Sitzung verfügbar. Zum erneuten Speichern Einrichtung speichern wählen.'):'');}}
  finally{if(pendingRevision===intent.revision)pendingRevision=-1;file.value='';render();}
 };
 async function refresh(force=false){
  if(localReading||disposed)return;
  const connection=fontConnection();render();
  if(downloading){if(connection?.key!==remoteKey)downloadLife?.abort();return;}
  // An intentional local choice being checked or awaiting a storage retry
  // keeps ownership; a focus-triggered download must not replace its bytes.
  if(!connection||!navigator.onLine||busy||pendingRevision===revision||bytes&&!localSaved)return;
  if(!force&&lastRemote===connection.key&&Date.now()-lastRead<30000)return;
  lastRemote=remoteKey=connection.key;lastRead=Date.now();downloading=true;const originalRevision=revision;
  let attemptedRevision=originalRevision;
  const controller=downloadLife=new AbortController();const c:FontConnection={...connection,api:connection.api.withSignal(controller.signal),check:()=>{connection.check();if(controller.signal.aborted)throw Error('Schriftabruf wurde beendet.');}};
  try{
   const remote=await downloadBohemian(c);c.check();if(originalRevision!==revision||disposed)return;
   if(!remote){message=bytes?'Lokale Schrift verfügbar; im verbundenen Drive-Bereich ist noch keine appverwaltete Schrift eingerichtet.':'Noch keine appverwaltete Schrift im verbundenen Drive-Bereich. Originaldatei einmal auswählen und bewusst bereitstellen.';return;}
   c.check();if(originalRevision!==revision||disposed)return;
   const remoteBytes=new Uint8Array(remote.bytes);
   if(bytes&&bytes.byteLength===remote.bytes.byteLength&&new Uint8Array(bytes).every((value,i)=>value===remoteBytes[i])){message='Lokale Originalschrift verfügbar · private Drive-Ressource bestätigt.';return;}
   const intent=begin();attemptedRevision=intent.revision;await accept(remote.bytes,intent,{accountId:c.accountId,root:c.root,id:remote.id,folderId:remote.folderId,digest:remote.digest},c.check);
  }catch(error){if(!disposed&&attemptedRevision===revision)message=(bytes?'Lokale Schrift bleibt verfügbar. ':'')+(error instanceof Error?error.message:'Privater Drive-Abruf derzeit nicht möglich.');}
  finally{downloading=false;if(downloadLife===controller)downloadLife=undefined;render();if(fontConnection()?.key!==remoteKey)void refresh();}
 }
 function show(){
  if(panel?.open){panel.focus();return;}
  const d=panel=document.createElement('dialog');d.className='bohemian-settings';d.setAttribute('aria-label','Bohemian Typewriter einrichten');
  d.innerHTML='<h2>Bohemian Typewriter einrichten</h2><p>Originale TTF-/OTF-Datei einmal auswählen. Eine gültige lokale Schrift bleibt bei fehlendem Drive verfügbar.</p><button id="bohemian-choose" type="button">Schriftdatei auswählen …</button><p class="bohemian-connection"></p><button id="bohemian-connect" type="button">Bestehende Drive-Verbindung einrichten …</button><label><input id="bohemian-drive-choice" type="checkbox"> Schrift bewusst privat über dieses Drive-Konto bereitstellen</label><p role="status" aria-live="polite"></p><button id="bohemian-save" type="button">Einrichtung speichern</button><button type="button" class="bohemian-close">Schließen</button>';
  const close=()=>{uploadLife?.abort();d.close();d.remove();if(panel===d)panel=undefined;};
  d.querySelector<HTMLButtonElement>('.bohemian-close')!.onclick=close;d.addEventListener('cancel',e=>{e.preventDefault();close();});
  d.querySelector<HTMLButtonElement>('#bohemian-choose')!.onclick=()=>file.click();
  d.querySelector<HTMLButtonElement>('#bohemian-connect')!.onclick=async()=>{try{await connectFontDrive();}catch(error){message=error instanceof Error?error.message:'Drive-Verbindung nicht verfügbar.';}render();};
  d.querySelector<HTMLButtonElement>('#bohemian-save')!.onclick=async()=>{
   if(busy||!bytes||pendingRevision===revision)return;const chosenBytes=bytes,chosenRevision=revision;
   const transfer=d.querySelector<HTMLInputElement>('#bohemian-drive-choice')!.checked;
   const c=offered;
   // A loaded face is not proof of durable storage. Keep the validated bytes
   // available for a deliberate retry without requiring another file choice.
   if(!localSaved){
    const source=localSource;busy=true;message='Originalschrift wird lokal gespeichert …';render();
    try{
     const guard=()=>{if(disposed||chosenRevision!==revision||bytes!==chosenBytes)throw Error('Eine neuere Schriftauswahl hat diesen Vorgang beendet.');};
     const write=writes.then(async()=>{guard();await setMany([[cacheKey,chosenBytes],[bindingKey,source??null]]);guard();localSaved=true;});
     writes=write.catch(()=>{});await write;
    }catch{message='Lokales Speichern wurde nicht bestätigt. Die geprüfte Schrift bleibt in dieser Sitzung verfügbar. Bitte Speicherplatz prüfen und Einrichtung speichern erneut wählen.';return;}
    finally{busy=false;render();}
   }
   if(panel!==d||!d.open||chosenRevision!==revision||bytes!==chosenBytes)return;
   if(!transfer){message='Lokale Einrichtung abgeschlossen · Originalschrift auch offline verfügbar.';render();return;}
   if(!c){message='Bitte zuerst die vorhandene Drive-Verbindung einrichten.';render();return;}
   const controller=uploadLife=new AbortController();busy=true;message='Originalschrift wird privat übertragen …';render();
   try{
    c.check();const captured:FontConnection={...c,api:c.api.withSignal(controller.signal),check:()=>{c.check();if(controller.signal.aborted)throw Error('Schriftübertragung beendet; lokale Schrift bleibt erhalten. Erneute Einrichtung prüft einen bereits angekommenen Stand.');}};
    await uploadBohemian(chosenBytes,captured);captured.check();
    if(chosenRevision===revision){message='Originalschrift privat auf Drive bestätigt und lokal verfügbar. Weitere Geräte laden sie nach Verbindung mit demselben Konto automatisch.';}
   }catch(error){message=(error instanceof Error?error.message:'Drive-Übertragung nicht bestätigt.')+' Die lokale Schrift bleibt erhalten.';}
   finally{busy=false;if(uploadLife===controller)uploadLife=undefined;render();}
  };
  document.body.append(d);presentDialog(d,{resizable:false});render();void refresh(true);
 }
 command.onclick=show;
 const statusChanged=()=>{const key=fontConnection()?.key;if(downloadLife&&key!==remoteKey)downloadLife.abort();if(uploadLife&&key!==offered?.key)uploadLife.abort();render();void refresh();};
 for(const name of ['strom-drive-status','strom-font-drive-ready','online','focus'])window.addEventListener(name,statusChanged,{signal:life.signal});
 editor.on('destroy',()=>{disposed=true;life.abort();uploadLife?.abort();downloadLife?.abort();panel?.close();panel?.remove();slot.dispose();});
 render();return {ready,get pending(){return localReading||pendingRevision===revision||(!bytes&&downloading);}};
}
