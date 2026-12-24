import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {productLabel} from '../src/product-label.mjs';
export function assessRelease(previous,current,changed){
 const semantic=v=>{if(typeof v!=='string'||!/^\d+\.\d+\.\d+$/.test(v))throw Error('Eine vollständige Produktversion wird erwartet.');return v.split('.').map(Number);};
 const old=semantic(previous.version),next=semantic(current.version);
 // Decision of the owner, 24.12.2026: DEV ends with V1.0. Versions before 1.0
 // stay DEV, from 1.0 on they are stable, and there is no way back.
 const channel=p=>p.stromscript?.channel??'DEV',due=v=>v[0]>=1?'stable':'DEV';
 if(channel(current)!==due(next)||channel(previous)==='stable'&&channel(current)!=='stable')throw Error('Veröffentlichungskanal und Produktversion passen nicht zusammen.');
 const functional=changed.filter(path=>/^(web\/(src|public)\/|web\/index\.html$|web\/vite\.config\.|shared\/|fonts\/)/.test(path)&&!path.startsWith('shared/fixtures/')&&path!=='web/src/release-history.json');
 if(JSON.stringify([previous.dependencies,previous.overrides])!==JSON.stringify([current.dependencies,current.overrides]))functional.push('Programmabhängigkeiten');
 const advanced=next.some((n,i)=>n!==old[i]&&next.slice(0,i).every((v,k)=>v===old[k])&&n>old[i]);
 if(functional.length&&current.version===previous.version)throw Error('Funktionale Programmänderung ohne neue sichtbare Produktversion: '+functional.slice(0,5).join(', '));
 if(current.version!==previous.version&&!advanced)throw Error('Die Produktversion muss gegenüber der veröffentlichten Fassung fortgeschrieben werden.');
 if(!functional.length&&current.version!==previous.version)throw Error('Reine Dokumentation/Prüfwiederholung erhält keine neue Produktversion.');
 return {functional:!!functional.length,version:current.version};
}
export function verifyPublishedVersion(previousDir,repo=resolve('..')){
 const before=JSON.parse(readFileSync(resolve(previousDir,'build-info.json'),'utf8')),sha=before.sourceCommit;
 if(!/^[a-f0-9]{40}$/.test(sha))throw Error('Tatsächlicher öffentlicher Programmcommit fehlt.');
 const git=args=>execFileSync('git',['-C',repo,...args],{encoding:'utf8'}).trim();
 const previous=JSON.parse(git(['show',sha+':web/package.json'])),current=JSON.parse(readFileSync(resolve(repo,'web/package.json'),'utf8'));
 const changes=git(['diff','--name-only',sha,'HEAD']).split('\n').filter(Boolean),result=assessRelease(previous,current,changes);
 const history=JSON.parse(readFileSync(resolve(repo,'web/src/release-history.json'),'utf8')),label=productLabel(current);
 if(history[0]?.version!==label||!/^\d{4}-\d{2}-\d{2}$/.test(history[0]?.date??'')||!history[0]?.new?.length||!Array.isArray(history[0].improved)||!Array.isArray(history[0].fixed))throw Error('Geladene Produktversion und aktueller Änderungseintrag stimmen nicht überein.');
 if(before.productVersion&&before.productVersion!==productLabel(previous))throw Error('Öffentliche Versionsangabe und Programmquellstand widersprechen sich.');
 console.log('Produktversion geprüft: '+label+' · '+(result.functional?'funktionale Lieferung':'unveränderte Programmfunktion'));return result;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){if(!process.argv[2])throw Error('Pfad zur tatsächlich erfassten öffentlichen Fassung erforderlich.');verifyPublishedVersion(process.argv[2]);}
