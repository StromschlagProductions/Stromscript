import history from './release-history.json';
import {productVersion} from './product-version';
import {el,button} from './dialog';
import {presentDialog} from './window-frame';
let current:HTMLDialogElement|undefined;
/** Bundled versioned content, available from the same immutable offline cache. */
export function showReleaseHistory(){
 if(current?.open){current.focus();return;}
 const d=current=el('dialog',document.body);d.className='project-dialog release-history';d.setAttribute('aria-label','Was ist neu?');el('h2',d,'Was ist neu?');el('p',d,'Geladene Programmfassung: '+productVersion);
 el('p',d,'Frühere Lieferungen trugen teilweise dieselbe Versionsnummer. Die nachgewiesenen Daten und Programmstände bleiben unverändert.');
 for(const release of history){
  const article=el('article',d);el('h3',article,release.version+' · '+release.date+' · '+release.title);
  for(const [key,label]of [['new','Neu'],['improved','Verbessert'],['fixed','Behoben']] as const){if(!release[key].length)continue;el('h4',article,label);const list=el('ul',article);for(const line of release[key])el('li',list,line);}
 }
 button(d,'Schließen',()=>d.close());d.addEventListener('close',()=>{d.remove();if(current===d)current=undefined;},{once:true});presentDialog(d);
}
