import {extensionContributions,watchContributions,mountExtensionView,type OwnedContribution} from './registry';
import {el,button,modal} from '../dialog';
const dialogs=new Map<string,HTMLDialogElement>();
export function openContribution(c:OwnedContribution){
 if(!extensionContributions().some(e=>e===c))return;
 c.invoke();
 if(!c.view&&c.kind!=='help')return;
 const key=c.plugin+':'+c.id;dialogs.get(key)?.close();const d=modal(c.label);d.classList.add('extension-dialog');dialogs.set(key,d);mountExtensionView(d,c);if(c.body)el('p',d,c.body);d.addEventListener('close',()=>dialogs.delete(key),{once:true});
}
export function appendExtensionContext(menu:HTMLElement,valid:()=>boolean,source?:()=>import('../plugin-library/bridge').Capture|undefined){
 const items=extensionContributions().filter(c=>c.kind==='context'&&(!c.action||!!source));if(!items.length)return;
 menu.append(document.createElement('hr'));
 for(const c of items){const b=button(menu,c.label,()=>{if(valid()&&extensionContributions().includes(c)){const capture=source?.();menu.remove();if(c.action==='library.capture'&&capture)void import('../plugin-library/view').then(m=>m.captureIntoLibrary(c,capture)).catch(e=>{const d=modal('Archivübernahme nicht abgeschlossen');el('p',d,String(e));});else openContribution(c);}});b.role='menuitem';}
}
export function initializeExtensionSurfaces(){
 const tools=[...document.querySelectorAll('header nav > details')].find(d=>d.querySelector('summary')?.textContent==='Werkzeuge')!.querySelector('.menu-items')!;
 const commands=el('details',tools);commands.className='submenu';el('summary',commands,'Plugins');const menu=el('div',commands);menu.className='submenu-items';
 const placeCommands=()=>tools.insertBefore(commands,tools.querySelector('#extensions-consultation, #extensions-open'));
 placeCommands();
 const aside=document.querySelector<HTMLElement>('#scene-navigator')!,tabs=aside.querySelector('.side-tabs')!;
 let selected:string|undefined,dispose:(()=>void)|undefined;
 const panel=el('section',aside);panel.className='extension-sidebar';panel.hidden=true;
 const exit=()=>{dispose?.();dispose=undefined;selected=undefined;panel.hidden=true;tabs.querySelectorAll('[data-extension-side]').forEach(n=>n.setAttribute('aria-pressed','false'));};
 tabs.addEventListener('click',event=>{if(!(event.target as Element).closest('[data-extension-side]'))exit();});
 const render=()=>{
  const all=extensionContributions();for(const [id,d]of dialogs)if(!all.some(c=>c.plugin+':'+c.id===id))d.close();
  menu.replaceChildren();const cs=all.filter(c=>['menu','dialog'].includes(c.kind));if(cs.length){if(!commands.isConnected)placeCommands();}else commands.remove();for(const c of cs)button(menu,c.label,()=>{commands.open=false;openContribution(c);});
  if(selected){exit();document.getElementById('side-tab-scenes')?.click();}
  tabs.querySelectorAll('[data-extension-side]').forEach(n=>n.remove());
  for(const c of all.filter(c=>c.kind==='sidebar')){
   const b=button(tabs,c.label,()=>{document.getElementById('side-tab-scenes')?.click();aside.querySelectorAll<HTMLElement>(':scope > section').forEach(n=>{if(n!==panel)n.hidden=true;});tabs.querySelectorAll('button').forEach(n=>n.setAttribute('aria-pressed','false'));exit();selected=c.plugin+':'+c.id;b.setAttribute('aria-pressed','true');panel.hidden=false;dispose=mountExtensionView(panel,c);c.invoke();});b.dataset.extensionSide=c.plugin+':'+c.id;b.setAttribute('aria-pressed','false');
  }
 };
 watchContributions(render);render();
 window.addEventListener('keydown',event=>{if(event.defaultPrevented||event.isComposing||event.repeat||!(event.ctrlKey&&event.altKey&&event.shiftKey)||event.metaKey||document.querySelector('dialog:modal'))return;const chord='Ctrl+Alt+Shift+'+event.key.toUpperCase();const c=extensionContributions().find(c=>c.kind==='shortcut'&&c.shortcut===chord);if(c){event.preventDefault();openContribution(c);}});
}
