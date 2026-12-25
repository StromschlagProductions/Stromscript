export interface LabDrop {kind:'notes'|'collections';id:string;collectionId?:string;before?:string}
/** Pointer/touch sorting changes no data until a valid drop. Escape and lost
 * capture cancel. Source nodes and drop targets keep their size while moving. */
export function labSort(tree:HTMLElement,drop:(target:LabDrop)=>void,moving:(on:boolean)=>void){
 let active:{pointer:number;kind:LabDrop['kind'];id:string;x:number;y:number;startX:number;startY:number;row:HTMLElement;dragging:boolean;target?:LabDrop}|undefined;
 let frame=0,line:HTMLElement|undefined,suppress=false;
 const cancel=()=>{cancelAnimationFrame(frame);line?.remove();line=undefined;tree.querySelectorAll('.lab-drop-target').forEach(n=>n.classList.remove('lab-drop-target'));active?.row.classList.remove('drag-source');const old=active;active=undefined;if(old&&tree.hasPointerCapture(old.pointer))tree.releasePointerCapture(old.pointer);if(old?.dragging)moving(false);};
 const locate=()=>{
  if(!active?.dragging)return;active.target=undefined;line!.hidden=true;tree.querySelectorAll('.lab-drop-target').forEach(n=>n.classList.remove('lab-drop-target'));
  const rect=tree.getBoundingClientRect();if(active.x<rect.left||active.x>rect.right||active.y<rect.top||active.y>rect.bottom)return;
  const hit=document.elementFromPoint(active.x,active.y)?.closest<HTMLElement>('[data-lab-id]');if(!hit||!tree.contains(hit))return;
  const group=hit.closest<HTMLElement>('.lab-group')!;
  let at:DOMRect,before:string|undefined,collectionId:string|undefined;
  if(active.kind==='collections'){
   at=group.getBoundingClientRect();const below=active.y>at.top+at.height/2;before=below?(group.nextElementSibling as HTMLElement|null)?.dataset.collection:group.dataset.collection;
   line!.style.top=(below?at.bottom:at.top)+'px';
  }else{
   collectionId=group.dataset.collection;at=hit.getBoundingClientRect();
   const below=active.y>at.top+at.height/2;
   before=hit.dataset.labKind==='notes'?(below?(hit.nextElementSibling as HTMLElement|null)?.dataset.labId:hit.dataset.labId):undefined;
   line!.style.top=(hit.dataset.labKind==='collections'?group.getBoundingClientRect().bottom:below?at.bottom:at.top)+'px';group.classList.add('lab-drop-target');
  }
  active.target={kind:active.kind,id:active.id,collectionId,before};line!.hidden=false;line!.style.left=rect.left+'px';line!.style.width=rect.width+'px';
 };
 const tick=()=>{if(!active?.dragging)return;const rect=tree.getBoundingClientRect(),distance=active.y<rect.top+36?active.y-rect.top-36:active.y>rect.bottom-36?active.y-rect.bottom+36:0;if(distance)tree.scrollTop+=Math.max(-20,Math.min(20,distance/2));locate();frame=requestAnimationFrame(tick);};
 const down=(e:PointerEvent)=>{if(e.button!==0||!(e.target as Element).closest('[data-lab-grip]'))return;const row=(e.target as Element).closest<HTMLElement>('[data-lab-id]')!;active={pointer:e.pointerId,kind:row.dataset.labKind as LabDrop['kind'],id:row.dataset.labId!,x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,row,dragging:false};};
 const move=(e:PointerEvent)=>{if(!active||active.pointer!==e.pointerId)return;active.x=e.clientX;active.y=e.clientY;if(!active.dragging&&Math.hypot(active.x-active.startX,active.y-active.startY)<6)return;if(!active.dragging){active.dragging=true;tree.setPointerCapture(e.pointerId);active.row.classList.add('drag-source');line=document.createElement('div');line.className='drop-line lab-drop-line';document.body.append(line);moving(true);frame=requestAnimationFrame(tick);}e.preventDefault();locate();};
 const up=(e:PointerEvent)=>{if(!active||active.pointer!==e.pointerId)return;locate();const target=active.target,dragged=active.dragging;suppress=dragged;cancel();if(dragged){releaseClick();e.preventDefault();if(target)drop(target);}};
 // Only the click of this drag is ignored; without one the next real click counts.
 const releaseClick=()=>{setTimeout(()=>{suppress=false;},0);};
 const stray=()=>{suppress=false;};
 const click=(e:MouseEvent)=>{if(suppress){suppress=false;e.preventDefault();e.stopImmediatePropagation();}};
 const escape=(e:KeyboardEvent)=>{if(e.key==='Escape'&&active){suppress=active.dragging;cancel();e.preventDefault();e.stopImmediatePropagation();}};
 tree.addEventListener('pointerdown',stray,true);tree.addEventListener('pointerdown',down);tree.addEventListener('pointermove',move);tree.addEventListener('pointerup',up);tree.addEventListener('pointercancel',cancel);tree.addEventListener('lostpointercapture',cancel);tree.addEventListener('click',click,true);document.addEventListener('keydown',escape,true);
 return()=>{cancel();tree.removeEventListener('pointerdown',stray,true);tree.removeEventListener('pointerdown',down);tree.removeEventListener('pointermove',move);tree.removeEventListener('pointerup',up);tree.removeEventListener('pointercancel',cancel);tree.removeEventListener('lostpointercapture',cancel);tree.removeEventListener('click',click,true);document.removeEventListener('keydown',escape,true);};
}
