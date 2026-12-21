import {Plugin,TextSelection} from '@tiptap/pm/state';
import {Fragment} from '@tiptap/pm/model';
import {isHistoryTransaction} from '@tiptap/pm/history';
import type {EditorView} from '@tiptap/pm/view';
import {uppercaseName} from './name-case';
import {nameCaseCorrection,retainNameCaseReceipt} from './name-case-installed';

const flush='stromscript-name-case-composition';
/** Casing belongs to the actual edit, with its marks, selection and Undo. */
export function nameCasePlugin(){
  let view:EditorView|undefined;
  return new Plugin({
    appendTransaction(transactions,_old,state){
      if(transactions.some(isHistoryTransaction)){
        const native=retainNameCaseReceipt(_old.doc.attrs.native,state.doc.attrs.native);
        return native?state.tr.setDocAttribute('native',native).setMeta('addToHistory',false).setMeta(nameCaseCorrection,true):null;
      }
      if(transactions.some(t=>t.getMeta(nameCaseCorrection))||view?.composing)return null;
      if(!transactions.some(t=>t.docChanged||t.getMeta(flush)))return null;
      const positions=new Set<number>();
      const collect=(from:number,to:number)=>{
        const start=Math.max(0,Math.min(from,state.doc.content.size)),end=Math.max(start,Math.min(to,state.doc.content.size));
        state.doc.nodesBetween(start,end,(node,pos)=>{if(node.type.name==='paragraph'){positions.add(pos);return false;}});
        const resolved=state.doc.resolve(start);if(resolved.depth&&resolved.parent.type.name==='paragraph')positions.add(resolved.before());
      };
      for(let i=0;i<transactions.length;i++){
        const transaction=transactions[i];
        for(let j=0;j<transaction.mapping.maps.length;j++)transaction.mapping.maps[j].forEach((_a,_b,c,d)=>{
          let from=transaction.mapping.slice(j+1).map(c,-1),to=transaction.mapping.slice(j+1).map(d,1);
          for(const later of transactions.slice(i+1)){from=later.mapping.map(from,-1);to=later.mapping.map(to,1);}
          collect(from,to);
        });
        const id=transaction.getMeta(flush);if(typeof id==='string')state.doc.forEach((node,pos)=>{if(node.attrs.id===id)positions.add(pos);});
      }
      const changes=[...positions].sort((a,b)=>b-a).flatMap(pos=>{
        const node=state.doc.nodeAt(pos);
        if(!node||![0,2].includes(node.attrs.kind))return [];
        const children=[];let changed=false;
        for(let i=0;i<node.childCount;i++){
          const child=node.child(i),text=child.isText?uppercaseName(child.text!):undefined;
          if(text!==undefined&&text!==child.text){changed=true;children.push(state.schema.text(text,child.marks));}
          else children.push(child);
        }
        return changed?[{pos,node,content:Fragment.fromArray(children)}]:[];
      });
      if(!changes.length)return null;
      const tr=state.tr;
      for(const {pos,node,content}of changes)tr.replaceWith(pos+1,pos+node.nodeSize-1,content);
      if(state.selection instanceof TextSelection){
        const position=(old:number)=>{
          const change=changes.find(c=>old>=c.pos+1&&old<=c.pos+c.node.nodeSize-1);
          return change?tr.mapping.map(change.pos+1,-1)+uppercaseName(change.node.textBetween(0,old-change.pos-1,'\u2028','\u2028')).length:tr.mapping.map(old);
        };
        tr.setSelection(TextSelection.create(tr.doc,position(state.selection.anchor),position(state.selection.head)));
      }
      return tr;
    },
    view(current){
      view=current;let epoch=0,frame=0,target:string|undefined;
      const cancel=()=>{epoch++;target=undefined;cancelAnimationFrame(frame);};
      const start=()=>{cancel();const node=current.state.selection.$head.parent;if([0,2].includes(node.attrs.kind))target=node.attrs.id;};
      const end=()=>{
        if(!target)return;const id=target,expected=epoch;
        const finish=()=>{
          if(expected!==epoch||current.isDestroyed)return;
          if(current.composing){frame=requestAnimationFrame(finish);return;}
          target=undefined;current.dispatch(current.state.tr.setMeta(flush,id));
        };
        frame=requestAnimationFrame(finish);
      };
      current.dom.addEventListener('compositionstart',start);
      current.dom.addEventListener('compositionend',end);
      window.addEventListener('strom-document-changed',cancel);
      return {destroy(){cancel();view=undefined;current.dom.removeEventListener('compositionstart',start);current.dom.removeEventListener('compositionend',end);window.removeEventListener('strom-document-changed',cancel);}};
    },
  });
}
