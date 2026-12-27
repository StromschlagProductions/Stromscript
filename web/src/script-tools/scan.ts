import type {Node as PMNode} from '@tiptap/pm/model';
export interface Range {from:number;to:number}
export interface Finding extends Range {blockId:string;kind:number;block:number;role?:string;type:'match'|'empty'|'spaces'}
export interface SearchOptions {query:string;caseSensitive:boolean;wholeWords:boolean;kind:number|null;range?:Range}
const textCache=new WeakMap<PMNode,string>();
export function paragraphText(node:PMNode):string{const cached=textCache.get(node);if(cached!==undefined)return cached;let value='';node.forEach(n=>{value+=n.isText?(n.text??''):n.type.name==='hardBreak'?'\u2028':'';});textCache.set(node,value);return value;}
const segmenter=new Intl.Segmenter('de',{granularity:'grapheme'});
function projection(text:string,sensitive:boolean){let value='';const starts=new Map<number,number>(),ends=new Map<number,number>();for(const g of segmenter.segment(text)){starts.set(value.length,g.index);value+=sensitive?g.segment.normalize('NFC'):g.segment.normalize('NFC').replaceAll('ẞ','ß').toLocaleUpperCase('de').toLocaleLowerCase('de');ends.set(value.length,g.index+g.segment.length);}return {value,starts,ends};}
const word=(s:string)=>/[\p{L}\p{M}\p{N}\p{Pc}]/u.test(s);
const matchCache=new WeakMap<PMNode,{key:string;ranges:Range[]}>();
function matches(node:PMNode,options:SearchOptions,q:string,key:string){if(!q)return [];const cached=matchCache.get(node);if(cached?.key===key)return cached.ranges;
 const ranges = literalRanges(paragraphText(node), q, options.caseSensitive, options.wholeWords);
 matchCache.set(node,{key,ranges});return ranges;
}
export function literalSearch(query:string) {
 const q = projection(query, false).value;
 return (text:string) => literalRanges(text, q, false, false, true)[0];
}
function literalRanges(text:string,q:string,sensitive:boolean,wholeWords:boolean,firstOnly=false){
 const p=projection(text,sensitive),ranges:Range[]=[];
 // Rejected folded/word-boundary candidates may overlap a later valid start.
 if(q)for(let start=0;;){const at=p.value.indexOf(q,start);if(at<0)break;const from=p.starts.get(at),to=p.ends.get(at+q.length);start=at+q.length;if(from===undefined||to===undefined){start=at+1;continue;}
 const before=Array.from(text.slice(Math.max(0,from-2),from)).at(-1)??'',after=to<text.length?String.fromCodePoint(text.codePointAt(to)!):'';
 if(wholeWords&&(word(before)||word(after))){start=at+1;continue;}ranges.push({from,to});if(firstOnly)break;}
 return ranges;
}
const errorsCache=new WeakMap<PMNode,Array<Range&{type:'empty'|'spaces'}>>();
function errors(node:PMNode){let cached=errorsCache.get(node);if(cached)return cached;cached=[];const text=paragraphText(node);
 // A hard break is content, even when the line around it is empty.
 if(!text.includes('\u2028')&&!text.trim())cached.push({from:0,to:text.length,type:'empty'});
 for(const m of text.matchAll(/ {2,}/g))cached.push({from:m.index,to:m.index+m[0].length,type:'spaces'});
 errorsCache.set(node,cached);return cached;
}
/** Yield between batches; no full synchronous rescan on an author keystroke. */
export async function scan(doc:PMNode,options:SearchOptions|{empty:boolean;spaces:boolean},valid:()=>boolean):Promise<Finding[]|undefined>{
 const q='query'in options?projection(options.query,options.caseSensitive).value:'',key='query'in options?JSON.stringify([options.query,options.caseSensitive,options.wholeWords]):'';
 const result:Finding[]=[];let pos=0,slice=performance.now();for(let i=0;i<doc.childCount;i++){if(!valid())return;const node=doc.child(i),text=paragraphText(node);
 if('query'in options){if(options.kind===null||node.attrs.kind===options.kind)for(const r of matches(node,options,q,key)){const from=pos+1+r.from,to=pos+1+r.to;if(options.range&&(from<options.range.from||to>options.range.to))continue;result.push({from,to,kind:node.attrs.kind,role:node.attrs.role,blockId:node.attrs.id,block:i+1,type:'match'});}}
 else for(const r of errors(node)){if(!options[r.type==='empty'?'empty':'spaces']||r.type==='empty'&&doc.childCount===1&&!text.length)continue;result.push({...r,from:pos+1+r.from,to:pos+1+r.to,kind:node.attrs.kind,role:node.attrs.role,blockId:node.attrs.id,block:i+1});}
 pos+=node.nodeSize;if(i%200===199||i%16===15&&performance.now()-slice>=8){await new Promise(r=>setTimeout(r,0));slice=performance.now();}}
 return valid()?result:undefined;
}
