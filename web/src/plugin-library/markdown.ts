import type {Link} from './model';
/** Text-only Markdown. No HTML, remote images, executable URLs or injected CSS. */
export function markdown(host:HTMLElement,text:string,links:Link[],jump:(id:string)=>void){
 const counts=new Map<string,number>();
 function inline(parent:HTMLElement,source:string){const pattern=/\[\[([^\]\n]+)\]\]|\*\*([^*\n]+)\*\*|\*([^*\n]+)\*|`([^`\n]+)`/g;let at=0;
  for(const match of source.matchAll(pattern)){parent.append(document.createTextNode(source.slice(at,match.index)));const token=match[1];if(token!==undefined){const occurrence=counts.get(token)??0;counts.set(token,occurrence+1);const target=links.find(l=>l.token===token&&l.occurrence===occurrence)?.target,label=token.split('|').slice(1).join('|')||token;
    if(target){const b=document.createElement('button');b.className='archive-link';b.textContent=label;b.onclick=()=>jump(target);parent.append(b);}else parent.append(document.createTextNode('[['+token+']]'));
   }else{const node=document.createElement(match[2]?'strong':match[3]?'em':'code');node.textContent=match[2]??match[3]??match[4];parent.append(node);}at=match.index!+match[0].length;
  }parent.append(document.createTextNode(source.slice(at)));
 }
 let list:HTMLElement|undefined,paragraph:HTMLElement|undefined;
 for(const line of text.replace(/\r\n?/g,'\n').split('\n')){
  const heading=/^(#{1,6})\s+(.+)$/.exec(line),item=/^\s*(?:[-*+]\s+|\d+\.\s+)(.*)$/.exec(line);
  if(heading){list=paragraph=undefined;const h=document.createElement('h'+Math.min(6,heading[1].length+1));inline(h,heading[2]);host.append(h);}
  else if(item){paragraph=undefined;if(!list){list=document.createElement(/^\s*\d/.test(line)?'ol':'ul');host.append(list);}const li=document.createElement('li');inline(li,item[1]);list.append(li);}
  else if(!line.trim()){list=paragraph=undefined;}
  else{list=undefined;if(!paragraph){paragraph=document.createElement('p');host.append(paragraph);}else paragraph.append(document.createElement('br'));inline(paragraph,line);}
 }
}
