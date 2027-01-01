/** Stable section ids survive switching off an extension and changing the UI language. */
const storageKey = 'stromscript-navigation-order-v1';
type Row = HTMLButtonElement;
const key = (b:Row) => b.dataset.extensionNav ? 'extension:'+b.dataset.extensionNav : b.id;

export function sortableNavigation(nav:HTMLElement, defaults:Row[], changed:(rows:Row[])=>void) {
  let order:string[]=[];
  try {
    const saved:unknown=JSON.parse(localStorage.getItem(storageKey)??'[]');
    if(Array.isArray(saved)) order=[...new Set(saved.filter((v):v is string=>typeof v==='string'))];
  } catch { /* Device settings may be unavailable. */ }
  const visible=()=>Array.from(nav.querySelectorAll('button'));
  function apply() {
    const rows=visible().sort((a,b)=>order.indexOf(key(a))-order.indexOf(key(b)));
    rows.forEach((b,i)=>{
      b.setAttribute('aria-keyshortcuts','Alt+ArrowUp Alt+ArrowDown');
      b.title='Zum Sortieren ziehen oder Alt + ↑ / ↓ drücken';
      if(nav.children[i]!==b) nav.insertBefore(b,nav.children[i]??null);
    });
    changed(rows);
  }
  function move(row:Row,target:Row,after:boolean) {
    if(row===target||!nav.contains(row)||!nav.contains(target))return;
    const rows=visible().filter(b=>b!==row);
    rows.splice(rows.indexOf(target)+Number(after),0,row);
    const ids=rows.map(key), active=new Set(ids);
    let i=0;
    order=order.map(id=>active.has(id)?ids[i++]:id);
    try { localStorage.setItem(storageKey,JSON.stringify(order)); } catch { /* Keep this session. */ }
    apply();
    row.focus({preventScroll:true});
    row.scrollIntoView({block:'nearest'});
  }
  nav.addEventListener('keydown',e=>{
    if(!e.altKey||e.ctrlKey||e.metaKey||!['ArrowDown','ArrowUp'].includes(e.key))return;
    const rows=visible(),row=document.activeElement as Row, i=rows.indexOf(row);
    if(i<0)return;
    e.preventDefault();e.stopImmediatePropagation();
    const down=e.key==='ArrowDown',other=rows[i+(down?1:-1)];
    if(other)move(row,other,down);
  },true);
  let drag:{id:number;row:Row;x:number;y:number;started:boolean}|undefined;
  let mark:Row|undefined, after=false, suppress=false, frame=0, clientY=0,clientX=0;
  function locate(){
    if(mark)delete mark.dataset.navDrop;
    mark=undefined;
    if(!drag?.started)return;
    const r=nav.getBoundingClientRect();
    if(clientX<r.left||clientX>r.right||clientY<r.top-8||clientY>r.bottom+8)return;
    const rows=visible();
    const target=rows.find(b=>clientY<=b.getBoundingClientRect().bottom)??rows.at(-1);
    if(!target||target===drag.row)return;
    const rect=target.getBoundingClientRect();
    after=clientY>rect.top+rect.height/2;
    if(Math.abs(clientY-rect.top-rect.height/2)<3)after=rows.indexOf(target)>rows.indexOf(drag.row);
    mark=target;target.dataset.navDrop=after?'after':'before';
  }
  function scroll(){
    frame=0;
    if(!drag?.started)return;
    const r=nav.getBoundingClientRect(),old=nav.scrollTop;
    if(clientX<r.left||clientX>r.right||clientY<r.top-8||clientY>r.bottom+8)return;
    nav.scrollTop+=clientY<r.top+18?-6:clientY>r.bottom-18?6:0;
    if(nav.scrollTop!==old){locate();frame=requestAnimationFrame(scroll);}
  }
  function cancel(){
    const d=drag;drag=undefined;
    cancelAnimationFrame(frame);frame=0;locate();
    if(!d)return;
    d.row.classList.remove('nav-moving');
    if(nav.hasPointerCapture(d.id))nav.releasePointerCapture(d.id);
  }
  nav.addEventListener('pointerdown',e=>{
    const row=(e.target as Element).closest('button');
    if(!row||e.button!==0||!e.isPrimary||drag)return;
    suppress=false;
    drag={row,id:e.pointerId,x:e.clientX,y:e.clientY,started:false};
  });
  window.addEventListener('pointermove',e=>{
    if(!drag||e.pointerId!==drag.id)return;
    if(!drag.started){
      if(Math.abs(e.clientY-drag.y)<6)return;
      if(!(e.buttons&1)){cancel();return;}
      drag.started=true;suppress=true;drag.row.classList.add('nav-moving');
      nav.setPointerCapture(e.pointerId);
    }
    clientX=e.clientX;clientY=e.clientY;locate();
    if(!frame)frame=requestAnimationFrame(scroll);
  });
  window.addEventListener('pointerup',e=>{
    if(!drag||e.pointerId!==drag.id)return;
    clientX=e.clientX;clientY=e.clientY;locate();
    const row=drag.row,target=mark;
    cancel();if(target)move(row,target,after);
  },true);
  for(const name of ['pointercancel','lostpointercapture'])nav.addEventListener(name,e=>{
    // Touch transfers implicit capture from the pressed child to the navigation.
    if(name==='lostpointercapture'&&e.target!==nav)return;
    if((e as PointerEvent).pointerId===drag?.id)cancel();
  });
  window.addEventListener('blur',cancel);
  document.addEventListener('keydown',e=>{
    if(drag?.started&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();cancel();}
  },true);
  nav.addEventListener('click',e=>{if(suppress&&e.detail){suppress=false;e.preventDefault();e.stopImmediatePropagation();}},true);
  return ()=>{
    cancel();
    if(!order.length)order=defaults.map(key);
    for(const row of [...defaults,...visible()]){
      if(order.includes(key(row)))continue;
      const prev=row.previousElementSibling as Row|null;
      order.splice(prev?order.indexOf(key(prev))+1:order.length,0,key(row));
    }
    apply();
  };
}
