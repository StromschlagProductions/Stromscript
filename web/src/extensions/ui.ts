import {libraryProjects} from '../plugin-library/bridge';
import {setSceneFocus,focusedScene} from '../scene-focus-state';
import {closeHistory} from '@tiptap/pm/history';
import type {Editor} from '@tiptap/core';
import type {Ideas} from '../ideas';
import {corePlugins,coreEnabled,setCore,watchCore,coreLifetime} from './core';
import {extensionRuntime,extensionErrors} from './runtime';
import {extensionContributions} from './registry';
import {initializeExtensionSurfaces,openContribution} from './surfaces';
import {validateManifest,compareVersion,type Offer} from './package';
import {el,button} from '../dialog';
import {presentDialog} from '../window-frame';
import {workspace,activeEntry,allProjectEntries,inspectEntry,loadEntry,activate} from '../workspace';
import {documentModal} from '../document-dialog';
import {fromEditor} from '../model';
import {askIdeas} from '../consultation/ui';
import {version} from '../../package.json';
import './extensions.css';
let current:HTMLDialogElement|undefined;
export function openExtensions(){
 if(current?.open){current.focus();return;}
 const d=el('dialog',document.body);current=d;d.className='project-dialog extensions-manager';d.setAttribute('aria-label','Erweiterungen');el('h2',d,'Erweiterungen');
 el('p',d,'Wähle die Werkzeuge für deine Arbeitsumgebung. Diese Einstellung gilt für alle Projekte. Beim Ausschalten bleiben deine Inhalte erhalten.');
 const core=el('section',d);core.setAttribute('aria-label','Core-Plugins');
 const status=el('p',d);status.role='status';status.className='extensions-status';
 const switches=new Map<string,HTMLInputElement>();
 for(const p of corePlugins){const row=el('label',core);row.className='extension-row';const icon=el('span',row);icon.className='extension-icon';icon.setAttribute('aria-hidden','true');if(p.icon){const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',p.icon);svg.append(path);icon.append(svg);}else{const image=el('img',icon);image.src=new URL('../../../assets/assistants/george-steven-transparent.png',import.meta.url).href;image.alt='';}const text=el('span',row);el('strong',text,p.name);el('span',text,p.description);const input=el('input',row);input.type='checkbox';input.role='switch';input.setAttribute('aria-label',p.name);input.checked=coreEnabled(p.id);switches.set(p.id,input);input.onchange=()=>{const on=input.checked;input.disabled=true;void setCore(p.id,on).then(()=>{status.textContent=p.name+(on?' eingeschaltet.':' ausgeschaltet.');}).catch(e=>{status.textContent=String(e);input.checked=coreEnabled(p.id);}).finally(()=>input.disabled=false);};}
 const unwatch=watchCore(()=>{for(const p of corePlugins)switches.get(p.id)!.checked=coreEnabled(p.id);});
 const extra=el('div',d);const check=button(d,'Nach Aktualisierungen suchen',()=>void catalog());const close=button(d,'Schließen',()=>d.close());
 let offers:Offer[]=[],disposed=false,renderTicket=0;const controller=new AbortController();
 const run=async(work:()=>Promise<void>)=>{try{status.textContent='Wird ausgeführt …';await work();if(!disposed)status.textContent='Änderung gespeichert.';}catch(e){if(!disposed)status.textContent=String(e);}finally{if(!disposed)void render();}};
 async function render(){
  const ticket=++renderTicket,records=await extensionRuntime.installed();if(disposed||ticket!==renderTicket)return;extra.replaceChildren();
  if(records.length){const section=el('section',extra);el('h3',section,'Installierte Plugins');
   for(const record of records){const m=record.offer.manifest,row=el('section',section);row.className='extension-row';const text=el('div',row);el('strong',text,m.icon+' '+m.name+' '+m.version);el('p',text,m.description);const controls=el('div',row);controls.className='extension-controls';const toggle=el('input',controls);toggle.type='checkbox';toggle.role='switch';toggle.checked=record.enabled;toggle.setAttribute('aria-label',m.name);toggle.disabled=extensionRuntime.busy(m.id);toggle.onchange=()=>void run(()=>extensionRuntime.enable(m.id,toggle.checked));
    const update=offers.find(o=>o.manifest.id===m.id&&compareVersion(o.manifest.version,m.version)>0);if(update)button(controls,'Aktualisieren auf '+update.manifest.version,()=>void consent(update));
    for(const c of extensionContributions().filter(c=>c.plugin===m.id&&['settings','help'].includes(c.kind)))button(controls,c.label,()=>openContribution(c));
    button(controls,'Deinstallieren',()=>void run(()=>extensionRuntime.uninstall(m.id))).disabled=extensionRuntime.busy(m.id);
    if(extensionRuntime.busy(m.id))button(controls,'Vorgang abbrechen',()=>extensionRuntime.cancel(m.id));
    if(extensionErrors.has(m.id))el('p',text,extensionErrors.get(m.id));
   }
  }
  const available=offers.filter(o=>!records.some(r=>r.offer.manifest.id===o.manifest.id));
  if(available.length){const section=el('section',extra);el('h3',section,'Weitere Plugins');for(const o of available){const row=el('section',section);row.className='extension-row';const text=el('div',row);el('strong',text,o.manifest.icon+' '+o.manifest.name+' '+o.manifest.version);el('p',text,o.manifest.description);let compatible=true;try{validateManifest(o.manifest,version);}catch(e){compatible=false;el('p',text,String(e));}const b=button(row,extensionRuntime.busy(o.manifest.id)?'Wird installiert …':'Installieren',()=>void consent(o));b.disabled=!compatible||extensionRuntime.busy(o.manifest.id);if(extensionRuntime.busy(o.manifest.id))button(row,'Vorgang abbrechen',()=>extensionRuntime.cancel(o.manifest.id));}}
 }
 async function consent(offer:Offer){
  const confirm=el('dialog',document.body);confirm.className='project-dialog extension-dialog';confirm.setAttribute('aria-label','Plugin installieren');el('h2',confirm,offer.manifest.name+' installieren');el('p',confirm,'Geprüfte eigene STROMSCRIPT-Erweiterung. Benötigte Berechtigungen:');
  const labels:Record<string,string>={storage:'Eigene Daten lokal speichern',library:'Eigene Bibliothek und Arbeitsansicht lokal speichern','library.media':'Originalbilder und Dokumentanhänge in eigener Ablage speichern','library.sync':'Bibliothek auf Wunsch im privaten Google-Drive-Speicher abgleichen','library.capture':'Bewusst ausgewählte Inhalte als Archivkopie übernehmen','projects.read':'Bewusst zugeordnete lokale Skripte nach Fundstellen durchsuchen','projects.navigate':'Auf Wunsch zur zugehörigen Skriptstelle springen', 'project.read':'Aktuelles Skript lesen (ohne Speicherzugänge)', 'projects.list':'Lokale Projektkennungen und Namen lesen', 'project.insert':'Text nach deiner Bestätigung ins aktuelle Skript einfügen'};
  const list=el('ul',confirm);for(const p of offer.manifest.permissions)el('li',list,labels[p]);if(!offer.manifest.permissions.length)el('li',list,'Keine Projektdaten oder eigener Speicher.');el('p',confirm,'Deaktivierung und Deinstallation behalten die eigenen Benutzerdaten. Es werden keine Skripte automatisch übertragen.');button(confirm,'Abbrechen',()=>confirm.close());button(confirm,'Installieren',()=>{confirm.close();void run(()=>extensionRuntime.install(offer));});confirm.onclose=()=>confirm.remove();presentDialog(confirm);
 }
 async function catalog(){check.disabled=true;try{offers=await extensionRuntime.catalog(controller.signal);if(!disposed)status.textContent=offers.length?'Katalog aktualisiert.':'Die integrierten Erweiterungen sind vollständig verfügbar. Zurzeit gibt es keine zusätzlichen Angebote.';}catch(e){if(!disposed&&!controller.signal.aborted)status.textContent=(e instanceof TypeError||e instanceof SyntaxError?'Der Erweiterungskatalog ist gerade nicht erreichbar oder konnte nicht gelesen werden.':e instanceof Error?e.message:'Der Erweiterungskatalog konnte nicht geladen werden.')+' Installierte Plugins bleiben verfügbar.';}finally{if(!disposed){check.disabled=false;void render();}}}
 const changed=()=>void render();window.addEventListener('strom-extensions-changed',changed);
 d.addEventListener('close',()=>{disposed=true;controller.abort();unwatch();window.removeEventListener('strom-extensions-changed',changed);d.remove();current=undefined;},{once:true});
 presentDialog(d,{resizable:true,remember:'extensions'});void render();void catalog();close.focus();
}
export function initializeExtensions(editor:Editor,ideas:Ideas){
 libraryProjects.connect({projects:()=>workspace.order.map((id,index)=>{
  const e=workspace.documents[id];
  return {id,name:e.name,active:id===workspace.active,position:index+1,place:e.drive?'Google Drive':e.file?'Lokale Datei':'Auf diesem Gerät',savedAt:e.savedAt};
 }),read:async id=>{const e=await inspectEntry(id);if(!e)return;const d=activeEntry()?.id===id?fromEditor(editor.getJSON()):e.document;return {id:e.id,name:e.name,blocks:d.blocks.map(b=>({id:b.id,kind:b.kind,role:b.role,text:b.runs.map(r=>r[0]).join('')}))};},jump:async(id,block,valid)=>{if(!valid()||!allProjectEntries().some(e=>e.id===id))return false;await loadEntry(id,()=>{if(!valid())throw Error('Der Quellsprung wurde durch einen Ansichtswechsel beendet.');});if(!valid())return false;activate(id);window.dispatchEvent(new Event('strom-open-script'));let at:number|undefined;editor.state.doc.forEach((n,pos)=>{if(n.attrs.id===block)at=pos+1;});if(at===undefined)return false;const tr=editor.state.tr;if(focusedScene(editor.state))setSceneFocus(tr,null,'Vollständiges Skript für Archivfundstelle angezeigt.');editor.view.dispatch(tr);editor.commands.setTextSelection(at);editor.commands.focus();editor.commands.scrollIntoView();return true;}});
 const tools=[...document.querySelectorAll('header nav > details')].find(d=>d.querySelector('summary')?.textContent==='Werkzeuge')!.querySelector('.menu-items')!;
 const command=button(tools,'Erweiterungen …',()=>openExtensions());command.id='extensions-open';
 coreLifetime('assistants',()=>{const b=button(tools,'George & Steven fragen …',()=>askIdeas(ideas));b.id='extensions-consultation';command.before(b);return()=>b.remove();});
 initializeExtensionSurfaces();
 void extensionRuntime.initialize({
  read:()=>{const owner=activeEntry();if(!owner)return null;const d=fromEditor(editor.getJSON());return {documentId:owner.id,blocks:d.blocks.map(({id,kind,runs})=>({id,kind,runs}))};},
  list:()=>allProjectEntries().map(({id,name})=>({id,name})),
  insert:async text=>{if(!activeEntry())throw Error('Zuerst ein Skript öffnen.');const doc=editor.state.doc,selection=editor.state.selection;const {dialog:d,scope}=documentModal('Plugin-Text ins Skript übernehmen',false);el('p',d,'Der folgende Text wird an der aktuellen Schreibstelle eingefügt:');const preview=el('textarea',d);preview.value=text;preview.readOnly=true;preview.setAttribute('aria-label','Plugin-Textvorschau');return new Promise<boolean>(resolve=>{let accepted=false;button(d,'Einfügen',()=>{if(scope.valid()&&editor.state.doc===doc&&editor.state.selection.eq(selection)&&editor.isEditable){editor.view.dispatch(closeHistory(editor.state.tr));const inserted=editor.commands.insertContent(text.replace(/\r\n?/g,'\n').split('\n').map(line=>({type:'paragraph',content:line?[{type:'text',text:line}]:[]})));editor.view.dispatch(closeHistory(editor.state.tr));if(inserted){accepted=true;d.close();window.dispatchEvent(new Event('strom-open-script'));ideas.markFocused('script');editor.view.focus();editor.commands.scrollIntoView();}else el('p',d,'Der Text konnte an dieser Stelle nicht eingefügt werden.');}else{el('p',d,'Die Schreibstelle hat sich geändert. Bitte neu anfordern.');}});d.addEventListener('close',()=>resolve(accepted),{once:true});});},
 }).catch(e=>{extensionErrors.set('host',String(e));});
}
