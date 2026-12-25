import {Plugin} from '@tiptap/pm/state';
import {Decoration,DecorationSet,type EditorView} from '@tiptap/pm/view';
import {origins} from './contracts';
import {heldBy} from '../pointer-hold';
/** Ephemeral checkbox selection. No document marks, IDs or drag handles change. */
export function ideaSelection(){
 let available=false,mode=false,owner:string|undefined,anchor:string|undefined,view:EditorView,bar:HTMLElement,ask:(action:'ask'|'notes',id?:string)=>void;
 const selected=new Set<string>(),listeners=new Set<()=>void>();
 const entries=()=>{const out:{id:string;text:string}[]=[];view?.state.doc.forEach(n=>{if(n.attrs.id)out.push({id:n.attrs.id,text:n.textContent});});return out.length===1&&!out[0].text?[]:out;};
 const refresh=()=>{if(!view)return;const focused=document.activeElement instanceof HTMLInputElement?document.activeElement.dataset.ideaChoice:undefined;const ids=new Set(entries().map(e=>e.id));for(const id of selected)if(!ids.has(id))selected.delete(id);render();view.setProps({});if(focused)view.dom.querySelector<HTMLInputElement>(`input[data-idea-choice="${CSS.escape(focused)}"]`)?.focus({preventScroll:true});for(const fn of listeners)fn();};
 function toggle(id:string,checked:boolean,range=false){const ordered=entries().map(e=>e.id);const start=anchor?ordered.indexOf(anchor):-1,end=ordered.indexOf(id);const ids=range&&start>=0&&end>=0?ordered.slice(Math.min(start,end),Math.max(start,end)+1):[id];for(const at of ids)if(checked)selected.add(at);else selected.delete(at);anchor=id;refresh();}
 const plugin=new Plugin({props:{decorations(state){if(state.doc.childCount===1&&!state.doc.firstChild?.textContent)return DecorationSet.empty;const widgets:Decoration[]=[];let index=0;
  state.doc.forEach((node,pos)=>{if(!node.attrs.id)return;const id=node.attrs.id,number=++index;
   if(available&&mode)widgets.push(Decoration.widget(pos+1,()=>{const label=document.createElement('label');label.className='idea-choice';label.contentEditable='false';
    const input=document.createElement('input');input.type='checkbox';input.dataset.ideaChoice=id;input.checked=selected.has(id);input.setAttribute('aria-label',`Idee ${number} auswählen`);
    input.onpointerdown=e=>e.stopPropagation();input.onclick=e=>{e.stopPropagation();toggle(id,input.checked,e.shiftKey);};label.append(input);return label;
   },{key:`consultation-choice-${id}-${number}-${selected.has(id)}`,side:-1,stopEvent:()=>true}));
   const notes=origins({...node.attrs.extra,id,text:node.textContent});
   if(available&&notes.length)widgets.push(Decoration.widget(pos+1+node.content.size,()=>{const b=document.createElement('button');b.type='button';b.contentEditable='false';b.className='idea-origin';b.textContent=`Anmerkungen & Herkunft (${notes.length})`;b.onclick=e=>{e.stopPropagation();ask('notes',id);};return b;},{key:`consultation-origin-${id}-${notes.length}`,side:1,stopEvent:()=>true}));
  });return DecorationSet.create(state.doc,widgets);}}});
 function control(label:string,fn:()=>void){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;bar.append(b);return b;}
 let drawn='';
 function render(){if(!bar)return;const wanted=JSON.stringify([owner,available,mode,selected.size]);if(wanted===drawn)return;if(heldBy(bar,render))return;drawn=wanted;const active=bar.contains(document.activeElement)?document.activeElement?.textContent:undefined;bar.replaceChildren();bar.hidden=!owner||!available;bar.classList.toggle('selecting',mode);if(!mode){const b=control('Auswählen',()=>{mode=true;refresh();});if(active)b.focus({preventScroll:true});return;}
  control('Alle auswählen',()=>{for(const e of entries())selected.add(e.id);refresh();});control('Auswahl aufheben',()=>{selected.clear();anchor=undefined;refresh();});
  const count=document.createElement('span');count.role='status';count.textContent=`${selected.size} ausgewählt`;bar.append(count);
  control('George & Steven fragen …',()=>ask('ask'));control('Fertig',()=>{mode=false;refresh();});
  if(active)[...bar.querySelectorAll('button')].find(b=>b.textContent===active)?.focus({preventScroll:true});
 }
 return {plugin,mount(root:HTMLElement,editor:EditorView,onAsk:typeof ask){view=editor;ask=onAsk;bar=document.createElement('div');bar.className='idea-selection';bar.setAttribute('aria-label','Ideenauswahl');root.prepend(bar);render();},
  host(forge:boolean){available=forge;refresh();},
  sync(nextOwner:string|undefined){if(owner!==nextOwner){owner=nextOwner;mode=false;selected.clear();anchor=undefined;}if(view)refresh();},
  changed(){if(view){const ids=new Set(entries().map(e=>e.id));for(const id of selected)if(!ids.has(id))selected.delete(id);render();}},
  ids:()=>new Set(selected),set(ids:Iterable<string>){selected.clear();for(const id of ids)selected.add(id);refresh();},start(){mode=true;refresh();},
  onChange(fn:()=>void){listeners.add(fn);return()=>listeners.delete(fn);}
 };
}
