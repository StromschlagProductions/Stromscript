export type Field={key:string;label:string;kind:'text'|'textarea'|'checkbox'};
export type Contribution={id:string;kind:'navigation'|'sidebar'|'menu'|'context'|'shortcut'|'settings'|'help'|'dialog';label:string;view?:{title:string;type?:'library';library?:{id:string;title:string};fields?:Field[];text?:string};shortcut?:string;body?:string;after?:'forge';icon?:'archive';action?:'library.capture';libraryId?:string};
export type OwnedContribution=Contribution&{plugin:string;permissions?:string[];active?:()=>boolean;invoke:()=>void;read:(key:string)=>unknown;write:(key:string,value:unknown)=>Promise<void>};
const entries=new Map<string,OwnedContribution>(),listeners=new Set<()=>void>();
export const extensionContributions=()=>[...entries.values()];
export const watchContributions=(fn:()=>void)=>{listeners.add(fn);return()=>{listeners.delete(fn);};};
const publish=()=>{for(const l of listeners)try{l();}catch(e){console.error('Erweiterungsansicht:',e);}};
export const validKey=(key:unknown):key is string=>typeof key==='string'&&/^[a-zA-Z0-9_.-]{1,80}$/.test(key)&&!['__proto__','constructor','prototype'].includes(key);
export function validateContribution(c:Contribution){
 if(!c||!/^[a-z][a-z0-9.-]{0,79}$/.test(c.id)||typeof c.label!=='string'||!c.label.length||c.label.length>120||!['navigation','sidebar','menu','context','shortcut','settings','help','dialog'].includes(c.kind))throw Error('Ungültiger Oberflächeneintrag.');
 if(c.action==='library.capture'&&(!c.libraryId||c.kind!=='context'))throw Error('Bibliotheksübernahme benötigt einen eigenen Bereich und ein Kontextmenü.');
 if(c.after!==undefined&&c.after!=='forge'||c.icon!==undefined&&c.icon!=='archive'||c.action!==undefined&&c.action!=='library.capture'||c.libraryId!==undefined&&!/^[a-z][a-z0-9.-]{0,79}$/.test(c.libraryId))throw Error('Ungültige Bibliotheksaktion.');
 if(c.view?.type!==undefined&&(c.view.type!=='library'||!c.view.library||!/^[a-z][a-z0-9.-]{0,79}$/.test(c.view.library.id)||typeof c.view.library.title!=='string'||c.view.library.title.length>100||c.kind!=='navigation'))throw Error('Ungültiger Bibliotheksarbeitsbereich.');
 if(c.body!==undefined&&(typeof c.body!=='string'||c.body.length>40000))throw Error('Ungültige Hilfeseite.');
 // Deliberately reserve host accelerators. Plugins use a separate Ctrl+Alt+Shift chord.
 if(c.kind==='shortcut'&&!(typeof c.shortcut==='string'&&/^Ctrl\+Alt\+Shift\+[A-Z0-9]$/.test(c.shortcut)))throw Error('Plugin-Tastenkürzel benötigen Strg+Alt+Umschalt und einen Buchstaben/eine Ziffer.');
 if(c.view){if(typeof c.view.title!=='string'||c.view.title.length>200||c.view.text!==undefined&&(typeof c.view.text!=='string'||c.view.text.length>20000)||c.view.fields!==undefined&&(!Array.isArray(c.view.fields)||c.view.fields.length>100))throw Error('Ungültige Plugin-Ansicht.');const keys=new Set<string>();for(const f of c.view.fields??[]){if(!validKey(f.key)||!['text','textarea','checkbox'].includes(f.kind)||typeof f.label!=='string'||f.label.length>200||keys.has(f.key))throw Error('Ungültiges Eingabefeld.');keys.add(f.key);}}
}
export function registerContribution(c:OwnedContribution){validateContribution(c);entries.set(c.plugin+':'+c.id,c);publish();}
export function registerContributions(plugin:string,values:OwnedContribution[]){values.forEach(validateContribution);for(const [id,c]of entries)if(c.plugin===plugin)entries.delete(id);for(const c of values)entries.set(plugin+':'+c.id,c);publish();}
export function removeContributions(plugin:string){for(const [id,c]of entries)if(c.plugin===plugin)entries.delete(id);publish();}
export function mountExtensionView(host:HTMLElement,c:OwnedContribution){
 if(c.view?.type==='library'){let alive=true,dispose:(()=>void)|undefined;void import('../plugin-library/view').then(m=>{if(alive&&c.active?.())dispose=m.mountLibrary(host,c);}).catch(e=>{if(alive)host.textContent=String(e);});return()=>{alive=false;dispose?.();};}
 const root=document.createElement('section');root.className='extension-view';root.dataset.extension=c.plugin;const title=document.createElement('h1');title.textContent=c.view?.title??c.label;root.append(title);
 if(c.view?.text){const p=document.createElement('p');p.textContent=c.view.text;root.append(p);}
 const status=document.createElement('p');status.role='status';
 for(const field of c.view?.fields??[]){const label=document.createElement('label');label.textContent=field.label;const control=field.kind==='textarea'?document.createElement('textarea'):document.createElement('input');if(control instanceof HTMLInputElement)control.type=field.kind==='checkbox'?'checkbox':'text';control.setAttribute('aria-label',field.label);const value=c.read(field.key);if(control instanceof HTMLInputElement&&field.kind==='checkbox')control.checked=!!value;else control.value=typeof value==='string'?value:'';
 control.oninput=()=>{const value=control instanceof HTMLInputElement&&field.kind==='checkbox'?control.checked:control.value;status.textContent='Wird gespeichert …';void Promise.resolve().then(()=>c.write(field.key,value)).then(()=>{if(root.isConnected)status.textContent='Lokal gespeichert';}).catch(e=>{if(root.isConnected)status.textContent=String(e);});};label.append(control);root.append(label);}
 root.append(status);host.append(root);return()=>root.remove();
}
