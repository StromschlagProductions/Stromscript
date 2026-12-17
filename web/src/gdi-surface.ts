import { Plugin, PluginKey } from "@tiptap/pm/state";
import { GdiPlane, type PlaneRow } from "./gdi-plane";
import { nativePaint } from "./original-fonts";
import type { Editor } from "@tiptap/core";
import { activeEntry } from "./workspace";
import { decodeNativeTiles } from "./gdi-packet";
import { GdiLayout, type InkLine } from "./gdi-layout";

const targets = ".tiptap > p,.scene-cast,.page-number,.page-more,.page-continuation,#editor-cover>[data-gdi-cover=text]";
interface Container { element: HTMLElement; texts: Text[]; structure: boolean; dirty: boolean; geometry: boolean; visible: boolean; semantic:boolean; lines: Map<string, LineSurface>; touched: number; cached: InkLine[] }
interface LineSurface { id: string; key: string; canvas: HTMLCanvasElement; version: number; ready: boolean; priority:number; paperX:number;paperY:number;capacityWidth:number;capacityHeight:number;paintRevision:number }
/** One bounded, disposable projection. The author editor owns every edit and
 * history operation. Position changes reuse pixels; dirty lines use binary RGBA. */
export function initializeGdiSurface(editor: Editor) {
  const bridge = (window as any).__TAURI__?.core;
  if (!bridge || new URLSearchParams(location.search).get("b17gdi") !== "1") return;
  const main = document.querySelector<HTMLElement>("main")!, paper = document.querySelector<HTMLElement>("#paper")!;
  const layer = document.createElement("div"); layer.id = "b17-gdi-surface"; layer.ariaHidden = "true";
  Object.assign(layer.style, { position: "fixed", left:"0",top:"0", overflow:"hidden",pointerEvents: "none", zIndex: "10" }); document.body.append(layer);
  const style = document.createElement("style");
  // The old native-shell rule disabled the paper layer to preserve WebView
  // glyph smoothing. Native ink now lives OUTSIDE that scaled paper. Retain
  // the existing paper acceleration without compositing/scaling the GDI tiles.
  style.textContent = `body.native-shell.b17-gdi-enabled #paper {will-change:transform;}
body.b17-gdi-enabled :is(.tiptap p,.tiptap p *,.scene-cast,.scene-cast *,.page-number,.page-more,.page-continuation,#editor-cover>[data-gdi-cover=text]) { -webkit-text-fill-color:transparent; caret-color:#000; text-decoration-color:transparent; }
body.b17-gdi-enabled .tiptap p::before,body.b17-gdi-enabled .tiptap p::after {-webkit-text-fill-color:transparent;text-decoration-color:transparent;}
body.b17-gdi-enabled .tiptap::spelling-error,body.b17-gdi-enabled .tiptap ::spelling-error,body.b17-gdi-enabled .tiptap::grammar-error,body.b17-gdi-enabled .tiptap ::grammar-error { color:transparent; }
#b17-gdi-surface canvas { position:absolute; pointer-events:none;transform-origin:0 0; }
@media print {#b17-gdi-surface {display:none!important} body.b17-gdi-enabled :is(.tiptap p,.tiptap p *,.scene-cast,.scene-cast *,.page-number,.page-more,.page-continuation,#editor-cover>[data-gdi-cover=text]),body.b17-gdi-enabled .tiptap p::before,body.b17-gdi-enabled .tiptap p::after {-webkit-text-fill-color:currentColor;text-decoration-color:currentColor;}}`;
  document.head.append(style); document.body.classList.add("b17-gdi-enabled");
  const plane=new GdiPlane(layer);
  const status = document.createElement("span"); status.id = "gdi-status"; status.role = "status";
  status.style.cssText = "font-size:11px;color:#aab4be;position:absolute;right:8px;top:3px;pointer-events:none";
  status.textContent = "GDI wird vorbereitet …"; document.querySelector("header")!.append(status);
  const counters = { rangeReads: 0, layoutHits: 0, layoutMisses: 0, styleReads: 0 };
  const layout = new GdiLayout(counters);
  const stats = (window as any).__STROM_GDI = { status: "starting", engine: "", transport: "rgba-white-runs", scale:0,dpr:devicePixelRatio, renders: 0, stale: 0, runCount: 0, pending: 0, readyMs: 0, lastMs: 0, lastError: "", paintMs: 0, rasterMs: 0, encodeMs: 0, parseMs: 0, decodeMs:0, frameWaitMs:0, geometryMs: 0, serializeMs: 0, transferMs: 0, uptakeMs: 0, bytes: 0, requests: 0, tiles: 0, cacheHits: 0, edgeInkTiles:0, maxAdvanceOverflow:0, counters, coalescedFrames:0, samples: [] as any[] };
  const containers = new Map<HTMLElement, Container>(), surfaces = new Map<string, LineSurface>();
  const queue = new Map<string, { surface: LineSurface; version: number; tile: any; rasterKey:string;queuedAt:number }>();
  const rasterCache=new Map<string,ImageData>();let rasterBytes=0,canvasBytes=0;
  const inkBounds=new WeakMap<ImageData,{width:number;height:number}>();
  function paint(surface:LineSurface,image:ImageData){
    const canvas=surface.canvas;canvasBytes-=canvas.width*canvas.height*4;
    let width=surface.capacityWidth,height=surface.capacityHeight;
    // A semantic cache hit can originate from a different backing capacity.
    // Clip only proven transparent tail space when reusing a larger image in
    // a new small row; never cut native ink or inflate all rows to its capacity.
    if(image.width>width||image.height>height){
      let bounds=inkBounds.get(image);
      if(!bounds){let right=0,bottom=0;for(let y=0;y<image.height;y++)for(let x=0;x<image.width;x++)if(image.data[(y*image.width+x)*4+3]){right=Math.max(right,x+1);bottom=Math.max(bottom,y+1);}bounds={width:Math.max(1,right),height:Math.max(1,bottom)};inkBounds.set(image,bounds);}
      width=Math.max(width,Math.ceil(bounds.width/128)*128);height=Math.max(height,Math.ceil(bounds.height/8)*8);
    }
    surface.capacityWidth=width;surface.capacityHeight=height;
    if(canvas.width!==width)canvas.width=width;if(canvas.height!==height)canvas.height=height;
    canvas.style.width=width+"px";canvas.style.height=height+"px";
    const ctx=canvas.getContext("2d",{willReadFrequently:true})!;
    // Retained memory may be wider than an older cached prefix. Erase every
    // old pixel before copying that original bitmap without any resampling.
    ctx.clearRect(0,0,width,height);ctx.putImageData(image,0,0);
    canvasBytes+=width*height*4;surface.ready=true;surface.paintRevision++;
  }
  function cache(key:string,image:ImageData){const old=rasterCache.get(key);if(old)rasterBytes-=old.data.byteLength;rasterCache.delete(key);rasterCache.set(key,image);rasterBytes+=image.data.byteLength;while(rasterBytes>16*1024*1024||rasterCache.size>256){const [k,v]=rasterCache.entries().next().value!;rasterBytes-=v.data.byteLength;rasterCache.delete(k);}}
  let semanticNodes=new WeakSet<Element>(),observedNodes=new WeakSet<Element>();const required=new Set<string>(),pendingVisibility=new Set<Element>();
  let compiledDoc:typeof editor.state.doc|undefined,publishedDoc:unknown;
  let compiledEpoch=-1,compiledMetric="",compiledScale="",compiledView="",compiledVisibility=false,projectionPending=false;
  const viewportStamp=()=>[main.scrollTop,main.scrollLeft,main.clientWidth,main.clientHeight].join(":");
  let displayedDoc:typeof editor.state.doc|undefined,displayedEpoch=-1;
  let frontAnchor:{paperX:number;paperY:number;rootX:number;rootY:number;dpr:number}|undefined;
  function clearPlane(){plane.clear();frontAnchor=undefined;displayedDoc=undefined;displayedEpoch=-1;(stats as any).proofTiles=()=>[];}
  function projectionEligible(){
    const current=compiledDoc===editor.state.doc;
    return !layer.hidden&&compiledDoc&&compiledEpoch===epoch&&compiledMetric===metricKey&&compiledScale===scaleKey&&compiledView===viewportStamp()&&compiledVisibility&&(!current||ioSeen&&!projectionPending);
  }
  function notify(){
    if(disposed)return;
    for(const id of required){const s=surfaces.get(id);if(!s||s.ready||s.priority===0||s.canvas.hidden)required.delete(id);}
    const current=compiledDoc===editor.state.doc;
    // A completed projection owns one real author revision. New input is
    // coalesced behind it, never used to relabel its pixels as a newer doc.
    // Do not acknowledge a changed viewport, metrics or unobserved new targets.
    const valid=projectionEligible()&&displayedDoc===compiledDoc&&displayedEpoch===epoch;
    if(!failed&&engineReady&&valid&&!required.size&&(!current||ioSeen&&!projectionPending)){
      if(current){if(locked){locked=false;editor.view.updateState(editor.state);}clearTimeout(startupTimer);startupTimer=undefined;syncShield();stats.status="ready";if(status.textContent!=="Qt/GDI")status.textContent="Qt/GDI";if(status.style.color!=="rgb(119, 196, 162)")status.style.color="#77c4a2";}
      else stats.status="rendering";
      if(publishedDoc!==compiledDoc){publishedDoc=compiledDoc;if(current)semanticNodes=new WeakSet();window.dispatchEvent(new CustomEvent("strom-gdi-painted",{detail:{epoch,doc:compiledDoc}}));}
    }
  }
  // Do not admit invisible typing before the first complete native front.
  let engineReady=false, ioSeen=false,failed=false,locked=true;
  const shield=document.createElement('section');shield.id='gdi-unavailable';shield.setAttribute('role','status');shield.setAttribute('aria-live','polite');
  shield.style.cssText='position:fixed;z-index:25;display:grid;place-items:center;background:rgba(9,13,17,.94);color:#eee;padding:24px;box-sizing:border-box';
  const message=document.createElement('div');message.style.cssText='max-width:540px;padding:24px;background:linear-gradient(#2c333b,#20262c);border:1px solid #39434d;border-radius:6px;box-shadow:0 6px 24px #0008';
  const title=document.createElement('strong');title.textContent='Skriptschrift wird vorbereitet …';
  const explanation=document.createElement('p');explanation.textContent='Das Projekt ist geladen. Schreiben ist verfügbar, sobald die native Schriftausgabe vollständig angezeigt wird.';
  const reason=document.createElement('p');reason.style.cssText='color:#ffb0a5;overflow-wrap:anywhere';
  message.append(title,explanation,reason);shield.append(message);document.body.append(shield);
  function placeShield(){const box=main.getBoundingClientRect();Object.assign(shield.style,{left:box.left+'px',top:box.top+'px',width:box.width+'px',height:box.height+'px'});}
  placeShield();
  let startupTimer:ReturnType<typeof setTimeout>|undefined;
  function awaitVisible(){clearTimeout(startupTimer);startupTimer=setTimeout(()=>{startupTimer=undefined;if(!disposed&&!failed&&locked&&activeEntry()&&!document.body.classList.contains('production-area'))fail(new Error('Die native Skriptschrift wurde nicht rechtzeitig sichtbar.'));},10000);}
  function syncShield(){
    const show=locked&&!!activeEntry()&&!document.body.classList.contains('production-area');
    if(shield.hidden===show){shield.hidden=!show;shield.style.display=show?'grid':'none';}
    if(show){placeShield();if(!failed&&!startupTimer)awaitVisible();}
    else{clearTimeout(startupTimer);startupTimer=undefined;}
  }

  // Renderer availability is an additional view constraint. Never overwrite
  // the controller's desired editable state when a document/view changes.
  const inputGuard=new PluginKey('stromGdiInputGuard');
  editor.registerPlugin(new Plugin({key:inputGuard,props:{editable:()=>!locked},filterTransaction:tr=>!locked||!tr.docChanged||tr.doc.content.eq(editor.state.doc.content)}));
  const retry=document.createElement('button');retry.type='button';retry.textContent='GDI erneut versuchen';retry.hidden=true;
  retry.style.cssText='margin-top:8px';message.append(retry);
  function fail(error:unknown){
    if(disposed)return;
    failed=true;clearTimeout(startupTimer);stats.status='failed';stats.lastError=String(error).slice(0,160);status.textContent='GDI-Ausgabe unterbrochen · Eingabe geschützt';status.style.color='#ff9090';
    shield.hidden=false;shield.style.display='grid';shield.setAttribute('role','alert');title.textContent='Skriptschrift kann nicht angezeigt werden';explanation.textContent='Ihr Projekt ist weiterhin geladen und wurde durch diesen Fehler nicht verändert. Schreiben ist zum Schutz vor unsichtbaren Änderungen gesperrt. Speichern und Export bleiben über das Menü erreichbar. Bitte das vollständige portable Paket entpacken; alle Unterordner müssen erhalten bleiben.';reason.textContent=stats.lastError;
    if(!locked){locked=true;editor.view.updateState(editor.state);}
    retry.hidden=false;syncShield();
  }
  retry.onclick=()=>{if(disposed||busy)return;failed=false;engineReady=false;ioSeen=false;retry.hidden=true;reason.textContent='';title.textContent='Skriptschrift wird vorbereitet …';shield.setAttribute('role','status');reset();awaitVisible();void handshake();};
  let frame = 0, busy = true, disposed = false, sequence = 0, epoch = 0, owner = activeEntry(), metricKey = "", placement = true;
  let backgroundAfter=0,backgroundTimer:ReturnType<typeof setTimeout>|undefined;
  let scheduledAt = 0;
  let urgentQueued=false;
  const schedule = (urgent=false) => {
    projectionPending=true;if(disposed)return;
    if(!failed)stats.status="rendering";
    // Coalesce input in one microtask only when the raster lane is available.
    // While busy, no new geometry is read. A completed front stays immutable
    // until the newer projection has all of its own required native pixels.
    if(urgent&&!busy&&engineReady){
      if(frame){cancelAnimationFrame(frame);frame=0;}
      if(!urgentQueued){urgentQueued=true;scheduledAt=performance.now();queueMicrotask(()=>{urgentQueued=false;guardedUpdate();});}
    }else if(!frame&&!urgentQueued){scheduledAt=performance.now();frame=requestAnimationFrame(guardedUpdate);}
  };
  function guardedUpdate(){try{update();}catch(error){fail(error);}}
  function clearContainer(c: Container) { for (const surface of c.lines.values()) { canvasBytes-=surface.canvas.width*surface.canvas.height*4;surface.canvas.width=0;surface.canvas.remove(); surfaces.delete(surface.id);required.delete(surface.id); queue.delete(surface.id); } c.lines.clear(); }
  function reset() {
    if(!locked){locked=true;editor.view.updateState(editor.state);}
    shield.hidden=false;shield.style.display='grid';awaitVisible();
    clearPlane();epoch++;compiledDoc=undefined;compiledEpoch=-1;stats.status="rendering";ioSeen=false;semanticNodes=new WeakSet(); required.clear();publishedDoc=undefined;queue.clear();rasterCache.clear();rasterBytes=0; for (const c of containers.values()) clearContainer(c); containers.clear(); layout.invalidate();
    observer.disconnect();pendingVisibility.clear();observedNodes=new WeakSet<Element>();watch(main,true); placement = true; schedule();
  }
  const observer = new IntersectionObserver(entries => {
    for (const item of entries) {
      pendingVisibility.delete(item.target);
      const el = item.target as HTMLElement; let c = containers.get(el);
      if (!c && item.isIntersecting) { c = { element: el, texts: [], structure: true, dirty: true, geometry: true, visible: true, semantic:semanticNodes.has(el), lines: new Map(), cached: [], touched: performance.now() }; containers.set(el,c); }
      if (c) { c.visible = item.isIntersecting; if (c.visible) { c.geometry = true; c.touched = performance.now(); } }
    }
    ioSeen=!pendingVisibility.size;placement = true; schedule();
  }, { root: main, rootMargin: "250px 0px" });
  function watch(root: Element, semantic=false) {
    const observe=(el:Element)=>{if(semantic)semanticNodes.add(el);if(observedNodes.has(el))return;observedNodes.add(el);pendingVisibility.add(el);ioSeen=false;observer.observe(el);};
    if(root.matches(targets))observe(root);
    for(const el of root.querySelectorAll(targets))observe(el);
  }
  function unwatch(el:Element){observer.unobserve(el);observedNodes.delete(el);pendingVisibility.delete(el);ioSeen=!pendingVisibility.size;}
  function mark(element: Element | null, structure = false, geometry = false) {
    const target = element?.closest<HTMLElement>(targets); if (!target) return;
    const c = containers.get(target); if (c) { c.dirty = true;c.semantic=true; c.geometry ||= geometry; c.structure ||= structure; if(!c.visible&&!busy)for(const surface of c.lines.values()){canvasBytes-=surface.canvas.width*surface.canvas.height*4;surface.canvas.width=0;surface.ready=false;surface.key="";surface.version++;} }
  }
  const mutations = new MutationObserver(records => {
    let changed = false;
    for (const record of records) {
      const element = record.target instanceof Element ? record.target : record.target.parentElement;
      if (element && layer.contains(element)) continue;
      if(!element?.closest('#paper,#editor-cover')&&!(record.type==='childList'&&[...record.addedNodes,...record.removedNodes].some(n=>n instanceof Element&&(n.matches('#editor-cover')||n.querySelector('#editor-cover')))))continue;
      if (record.type === "childList") {
        for (const node of record.addedNodes) if (node instanceof Element && node !== layer) watch(node,true);
        for (const node of record.removedNodes) if (node instanceof Element) {
          if (observedNodes.has(node)) unwatch(node);
          for (const el of node.querySelectorAll(targets)) unwatch(el);
        }
      }
      mark(element,record.type === "childList",record.type!=="characterData"); changed = true;
    }
    if (changed) { placement = true; schedule(); }
  });
  mutations.observe(main, { subtree: true, childList: true, characterData: true, attributes: true,
    attributeFilter: ["class","style","data-kind","data-take","data-number","data-cast","data-prefixed","data-wrapped","data-empty-parens","data-open-paren","data-close-paren"] });
  const bodyChanges = new MutationObserver(() => {
    const key = [document.body.dataset.profile,document.body.dataset.takePosition,document.body.dataset.cast,document.body.dataset.view,
      document.documentElement.style.getPropertyValue("--heading-font"),document.documentElement.style.getPropertyValue("--hybrid-font"),...[0,2,3,4,5,6,7,10].map(i=>document.documentElement.style.getPropertyValue(`--kind-${i}`))].join("|");
    if (key !== metricKey) { metricKey = key; layout.invalidate(); for (const c of containers.values()) c.dirty = c.geometry = c.semantic = true; }
    placement = true; schedule();
  });
  bodyChanges.observe(document.body,{attributes:true,attributeFilter:["class","data-profile","data-take-position","data-cast","data-view"]});
  bodyChanges.observe(document.documentElement,{attributes:true,attributeFilter:["style"]});
  let scaleKey = "";
  function update() {
    syncShield();
    const waited=performance.now()-scheduledAt;
    frame = 0; if (disposed) return;
    // Work-area visibility is immediate even while raster geometry is frozen.
    layer.hidden=document.body.classList.contains("production-area")||document.body.dataset.workspace==="empty";
    // Keep the in-flight projection immutable. Mutations still mark dirty
    // containers and the editor keeps accepting input, but no future revision
    // can invalidate every completed frame in a sustained key-repeat stream.
    if(busy&&engineReady){projectionPending=true;stats.coalescedFrames++;return;}
    stats.frameWaitMs=waited;
    const started = performance.now(), paperBox = paper.getBoundingClientRect(), viewport = main.getBoundingClientRect();
    const transform = new DOMMatrixReadOnly(getComputedStyle(paper).transform);
    const zoom = paper.offsetWidth ? transform.a : 0, scale = zoom * devicePixelRatio;
    stats.scale=scale;stats.dpr=devicePixelRatio;
    if (!(scale > 0) || document.body.classList.contains("production-area")) { layer.hidden = true; stats.status = document.body.dataset.workspace==="empty"?(engineReady?"ready":"starting"):"idle"; return; }
    layer.hidden = false;
    const nextScale = `${scale}:${paper.offsetWidth}`;
    if (nextScale !== scaleKey) { scaleKey = nextScale; epoch++;clearPlane(); layout.invalidate(); for (const c of containers.values()) { c.dirty = c.geometry = c.semantic = true; clearContainer(c); } }
    for(const c of containers.values())for(const surface of c.lines.values())surface.canvas.hidden=!c.visible;
    const top = viewport.top - 250, bottom = viewport.bottom + 250;
    const writes: (()=>void)[] = [];
    const caretNode=editor.view.domAtPos(editor.state.selection.head).node;
    const caret=(caretNode instanceof Element?caretNode:caretNode.parentElement)?.closest(targets);
    const caretBox=editor.view.coordsAtPos(editor.state.selection.head);
    const positions = new Map([...containers].filter(([,c])=>c.visible).map(([el])=>[el,el.getBoundingClientRect()]));
    for (const [el,c] of containers) {
      if (!el.isConnected) { clearContainer(c); containers.delete(el); continue; }
      if (!c.visible || (!placement && !c.dirty)) continue;
      const bounds = positions.get(el)!; if (!bounds.height || bounds.bottom < top || bounds.top > bottom) continue;
      if (c.structure) {
        c.texts = []; const walker = document.createTreeWalker(el,NodeFilter.SHOW_TEXT); let node: Node | null;
        while ((node = walker.nextNode())) if (!node.parentElement?.closest(".page-break")) c.texts.push(node as Text);
        c.structure = false;
      }
      const lines = c.dirty || c.geometry || bounds.height>viewport.height ? layout.read(el,c.texts,bounds,zoom,top,bottom,c.dirty,c.geometry) : c.cached;
      c.cached = lines;
      const used = new Set<string>();
      for (let index = 0; index < lines.length; index++) {
        const line = lines[index], localX = (bounds.left-paperBox.left)/zoom + line.x, localY = (bounds.top-paperBox.top)/zoom + line.y;
        // Round the tile boundary to device pixels. Text keeps its original
        // fractional baseline INSIDE that tile; no glyph or document scaling.
        // Cache in paper coordinates. Moving the viewport/navigation must not
        // rerasterize unchanged ink just because its absolute pixel phase moved.
        // The entire tile origin is snapped at uptake, like a native text view.
        const padding = Math.ceil(3*scale)/scale,
          left = Math.floor(localX*scale)/scale-padding,
          upper = Math.floor(localY*scale)/scale-padding;
        const slot = line.slot??`${Math.round(line.y*64)}:${Math.round(line.x*64)}`; used.add(slot);
        let surface = c.lines.get(slot);
        if (!surface) { const canvas = document.createElement("canvas"); canvas.width=0;canvas.height=0;canvas.ariaHidden = "true";canvas.dataset.gdiKind=el.dataset.kind??el.className;canvas.style.left="0";canvas.style.top="0";surface = { id: String(++sequence), key: "", canvas, version: 0, ready: false,priority:0,paperX:0,paperY:0,capacityWidth:0,capacityHeight:0,paintRevision:0 }; c.lines.set(slot,surface); surfaces.set(surface.id,surface); }
        // Grow in bounded physical row capacities, not by one glyph per key.
        // Retain capacity on delete; whole row pixels still overwrite old ink.
        const width=Math.max(surface.capacityWidth,Math.ceil((line.width+2*padding+2)*scale/128)*128);
        const height=Math.max(surface.capacityHeight,Math.ceil((line.height+2*padding+2)*scale/8)*8);
        surface.capacityWidth=width;surface.capacityHeight=height;
        const runs = line.runs.map(run => ({...run,x:run.x+(bounds.left-paperBox.left)/zoom-left,y:run.y+(bounds.top-paperBox.top)/zoom-upper}));
        const clip=el.dataset.gdiCover?{x:(bounds.left-paperBox.left)/zoom-left,y:(bounds.top-paperBox.top)/zoom-upper,width:bounds.width/zoom,height:bounds.height/zoom}:undefined;
        const key = JSON.stringify([scale,runs,clip],(_k,v)=>typeof v === "number" ? +v.toFixed(5) : v);
        const lineTop=bounds.top+line.y*zoom,lineBottom=bounds.top+(line.y+line.height)*zoom;
        surface.priority=lineTop>=viewport.bottom||lineBottom<=viewport.top?0:el===caret&&caretBox.bottom>lineTop&&caretBox.top<lineBottom?3:1;
        surface.paperX=left;surface.paperY=upper;
        if (surface.key !== key||!surface.ready&&!queue.has(surface.id)) {
          const hadPixels=surface.key!=="";surface.key=key;surface.version++;surface.ready=false;
          if((c.semantic||hadPixels)&&surface.priority>0)required.add(surface.id);
          const saved=rasterCache.get(key);
          if(saved){rasterCache.delete(key);rasterCache.set(key,saved);queue.delete(surface.id);const target=surface;
            writes.push(()=>{paint(target,saved);stats.cacheHits++;stats.renders++;});
          } else queue.set(surface.id,{surface,version:surface.version,rasterKey:key,queuedAt:performance.now(),tile:{id:surface.id,key:String(surface.version),width,height,scale,runs,...(clip?{clip}:{})}});
        }
      }
      for (const [slot,surface] of c.lines) if (!used.has(slot)) { writes.push(()=>{canvasBytes-=surface.canvas.width*surface.canvas.height*4;surface.canvas.width=0;surface.canvas.remove();}); surfaces.delete(surface.id);required.delete(surface.id); queue.delete(surface.id); c.lines.delete(slot); }
      c.dirty = c.geometry = c.semantic = false; c.touched = performance.now();
    }
    // Bound lifetime across scroll sessions, not only across document closure.
    if (containers.size > 160||canvasBytes>32*1024*1024) for (const c of [...containers.values()].filter(c => !c.visible).sort((a,b)=>a.touched-b.touched)) { clearContainer(c); containers.delete(c.element); if (containers.size <= 128&&canvasBytes<=32*1024*1024) break; }
    const beforeRenders=stats.renders;
    for (const write of writes) write();
    compiledDoc=editor.state.doc;compiledEpoch=epoch;compiledMetric=metricKey;compiledScale=scaleKey;compiledView=viewportStamp();compiledVisibility=ioSeen;projectionPending=false;
    positionPixels(paperBox,viewport,zoom);
    if(failed)return;
    notify();
    placement = false; stats.geometryMs = performance.now()-started; (stats as any).rasterCacheBytes=rasterBytes;(stats as any).canvasBytes=canvasBytes;(stats as any).containers=containers.size;stats.pending = queue.size;
    if (!failed && !busy && queue.size) void send();
    else if (!failed && !busy && engineReady && !queue.size) notify();
  }
  async function send() {
    if (disposed || failed || busy || !queue.size) return;
    const all=[...queue.values()].sort((a,b)=>b.surface.priority-a.surface.priority);
    const changes=all.filter(item=>item.surface.priority>0&&required.has(item.surface.id));
    const ordered=changes.length?changes:all;
    if(!ordered.some(item=>item.surface.priority>0)&&performance.now()<backgroundAfter){
      clearTimeout(backgroundTimer);backgroundTimer=setTimeout(()=>{backgroundTimer=undefined;void send();},Math.ceil(backgroundAfter-performance.now()));return;
    }
    const batch:typeof ordered=[];let batchBytes=0;
    const urgent=ordered.some(item=>item.surface.priority>0),limit=urgent?4*1024*1024:64*1024;
    for(const item of ordered){if(urgent&&item.surface.priority===0)break;const bytes=item.tile.width*item.tile.height*4;if(batch.length&&(batchBytes+bytes>limit||batch.length>=(urgent?128:1)))break;batch.push(item);batchBytes+=bytes;} for (const item of batch) queue.delete(item.surface.id);
    const sentEpoch = epoch, begin = performance.now(),queueMs=Math.max(...batch.map(item=>performance.now()-item.queuedAt)); busy = true; if(required.size)stats.status = "rendering"; stats.requests++;
    const request = { epoch:String(epoch),wire:"white-runs",tiles:batch.map(item=>item.tile) };
    const serialization = performance.now(); const encoded = new TextEncoder().encode(JSON.stringify(request)); stats.serializeMs = performance.now()-serialization;
    const transfer = performance.now(),requestWall=Date.now();
    try {
      const buffer = await nativePaint(encoded) as ArrayBuffer;
      if(disposed)return;
      const returned = performance.now(), {header,pixels} = decodeNativeTiles(buffer); stats.decodeMs=performance.now()-returned; stats.transferMs = returned-transfer; stats.transport=(window as any).__STROM_GDI_TRANSPORT?.transport??stats.transport;
      // The raster belongs to the frozen compiled revision, not whatever the
      // author has typed since dispatch. Publish that coherent frame first;
      // compile the latest coalesced revision after this exchange finishes.
      const physicalScale=new DOMMatrixReadOnly(getComputedStyle(paper).transform).a*devicePixelRatio;
      const validProjection=sentEpoch===epoch&&compiledEpoch===epoch&&compiledMetric===metricKey&&`${physicalScale}:${paper.offsetWidth}`===compiledScale;
      if (!header.engine.includes("QWindowsFontEngine") || header.points !== 12 || header.family !== "Courier Prime") throw Error("GDI-Schriftausgabe nicht bestätigt.");
      const uptake = performance.now(); let accepted = 0;
      if (validProjection && !disposed) for (const tile of header.tiles) {
        const item = batch.find(b=>b.surface.id===tile.id), surface = surfaces.get(tile.id);
        if(!item)continue;
        const rgba = new Uint8ClampedArray(pixels.buffer as ArrayBuffer,pixels.byteOffset+tile.offset,tile.bytes);
        const image=new ImageData(new Uint8ClampedArray(rgba),tile.width,tile.height);cache(item.rasterKey,image);
        if(!surface||surface.version!==item.version){stats.stale++;continue;}
        paint(surface,image); accepted++;
      } else stats.stale += header.tiles.length;
      if(validProjection)positionPixels();
      else {clearPlane();compiledEpoch=-1;projectionPending=true;queue.clear();required.clear();}
      if(failed)return;
      stats.edgeInkTiles=(stats.edgeInkTiles??0)+(header.edgeInkTiles??0);stats.maxAdvanceOverflow=Math.max(stats.maxAdvanceOverflow??0,header.maxAdvanceOverflow??0);
      stats.runCount = batch.reduce((n,item)=>n+item.tile.runs.length,0);
      Object.assign(stats,{engine:header.engine,paintMs:header.paintMs,rasterMs:header.rasterMs,encodeMs:header.encodeMs,parseMs:header.parseMs,uptakeMs:performance.now()-uptake,lastMs:performance.now()-begin,tiles:stats.tiles+accepted,bytes:stats.bytes+header.bytes,cacheHits:stats.cacheHits+header.cacheHits});
      if (accepted) { stats.renders++; if (!stats.readyMs) stats.readyMs=performance.now(); }
      stats.pending = queue.size; stats.status = "rendering";
      // Engine replies alone do not prove a complete displayed front.
      stats.samples.push({at:performance.now(),ms:stats.lastMs,queue:queueMs,frameWait:stats.frameWaitMs,geometry:stats.geometryMs,serialization:stats.serializeMs,raster:header.rasterMs,reorder:header.encodeMs,transport:stats.transferMs,decode:stats.decodeMs,rawBytes:header.rawBytes??header.bytes,rustQueue:header.rustQueueMs,rustWrite:header.rustWriteMs,rustRead:header.rustReadMs,rustTotal:header.rustTotalMs,ingress:header.rustCommandWallMs?header.rustCommandWallMs-requestWall:undefined,workerWait:header.rustWorkWallMs&&header.rustCommandWallMs?header.rustWorkWallMs-header.rustCommandWallMs:undefined,publishAge:(window as any).__STROM_GDI_TRANSPORT?.lastPublishAgeMs,uptake:stats.uptakeMs,tiles:header.tiles.length,accepted,bytes:header.bytes,required:required.size,requiredPending:[...required].filter(id=>{const s=surfaces.get(id);return s&&!s.ready&&s.priority>0&&!s.canvas.hidden;}).length,queued:queue.size,priority:batch[0]?.surface.priority});
      if (stats.samples.length>256) stats.samples.shift();
      if(validProjection)notify();
    } catch (error) { fail(error); }
    finally { busy=false;
      if(!failed&&!disposed){
        // Finish a bounded visible cohort before mutating its geometry. A new
        // revision then replaces pending work; no per-key render queue grows.
        if([...queue.values()].some(item=>item.surface.priority>0&&required.has(item.surface.id)))void send();
        else if(projectionPending)schedule(true);
        else if(queue.size&&!frame)void send();
      }
    }
  }
  const editorChanged=()=>{backgroundAfter=performance.now()+120;stats.status="rendering";schedule(true);};
  editor.on("update",editorChanged);
  const fontsChanged=()=>{epoch++;clearPlane();publishedDoc=undefined;layout.invalidate();rasterCache.clear();rasterBytes=0;for(const c of containers.values()){clearContainer(c);c.dirty=c.geometry=c.semantic=true;}invalidate();};
  window.addEventListener('strom-font-resources',fontsChanged);
  const loadedFonts=(event:Event)=>{
    const used=new Set(["Courier Prime",...[...containers.values()].flatMap(c=>c.cached.flatMap(l=>l.runs.map(r=>r.family)))]);
    if((event as FontFaceSetLoadEvent).fontfaces?.some(f=>used.has(f.family.replace(/^["']|["']$/g,""))))fontsChanged();
  };
  document.fonts.addEventListener('loadingdone',loadedFonts);document.fonts.addEventListener('loadingerror',loadedFonts);
  // The drawing plane uses physical pixels, outside the CSS-scaled paper.
  // Integral canvas boxes and the physical-unit conversion matrix ensure each
  // native texel maps to one display pixel without CSS layout rounding. Movement changes placement only.
  function positionPixels(paperBox=paper.getBoundingClientRect(),viewport=main.getBoundingClientRect(),zoom=new DOMMatrixReadOnly(getComputedStyle(paper).transform).a){
    const dpr=devicePixelRatio;
    layer.hidden=!(zoom>0)||document.body.classList.contains("production-area")||document.body.dataset.workspace==="empty";
    const rootLeft=Math.round(viewport.left*dpr)/dpr,rootTop=Math.round(viewport.top*dpr)/dpr;
    const root=`matrix(1,0,0,1,${rootLeft},${rootTop})`;
    if(layer.style.transform!==root)layer.style.transform=root;
    if(layer.style.width!==main.clientWidth+"px")layer.style.width=main.clientWidth+"px";
    if(layer.style.height!==main.clientHeight+"px")layer.style.height=main.clientHeight+"px";
    const missing=[...surfaces.values()].filter(s=>s.priority>0&&!s.canvas.hidden&&!s.ready).length;
    (stats as any).scene={pending:projectionPending,current:compiledDoc===editor.state.doc,visibility:compiledVisibility,ioSeen,viewport:compiledView===viewportStamp(),metrics:compiledMetric===metricKey,scale:compiledScale===scaleKey,epoch:compiledEpoch===epoch,missing,hidden:layer.hidden,presented:displayedDoc===compiledDoc&&displayedEpoch===epoch};
    const complete=projectionEligible()&&!missing;
    if(!complete){
      // The display canvas already owns the last complete pixels. Do not
      // recompose it with future positions or partially updated row canvases.
      // Placement still follows scrolling/navigation at integral device pixels.
      if(frontAnchor&&frontAnchor.dpr===dpr){
        const x=Math.round(paperBox.left*dpr)-frontAnchor.paperX-(Math.round(rootLeft*dpr)-frontAnchor.rootX);
        const y=Math.round(paperBox.top*dpr)-frontAnchor.paperY-(Math.round(rootTop*dpr)-frontAnchor.rootY);
        plane.canvas.style.left=x/dpr+"px";plane.canvas.style.top=y/dpr+"px";
      }else if(frontAnchor)clearPlane();
      return;
    }
    plane.canvas.style.left=plane.canvas.style.top="0px";
    const rows:PlaneRow[]=[];
    for(const surface of surfaces.values()){
      if(surface.canvas.hidden||!surface.canvas.width||!surface.canvas.height)continue;
      rows.push({id:surface.id,revision:surface.paintRevision,canvas:surface.canvas,
        x:Math.round((paperBox.left+surface.paperX*zoom)*dpr)-Math.round(rootLeft*dpr),
        y:Math.round((paperBox.top+surface.paperY*zoom)*dpr)-Math.round(rootTop*dpr)});
    }
    try{plane.present(rows,main.clientWidth,main.clientHeight,dpr);}catch(error){fail(error);return;}
    frontAnchor={paperX:Math.round(paperBox.left*dpr),paperY:Math.round(paperBox.top*dpr),rootX:Math.round(rootLeft*dpr),rootY:Math.round(rootTop*dpr),dpr};
    displayedDoc=compiledDoc;displayedEpoch=epoch;(stats as any).scene.presented=true;
    (stats as any).display=plane.stats;
    // Read-only raster provenance for independent physical-framebuffer tests.
    // No text, logging or capture occurs unless a caller explicitly asks.
    (stats as any).proofTiles=()=>rows.map(row=>({canvas:row.canvas,kind:row.canvas.dataset.gdiKind,
      x:plane.canvas.getBoundingClientRect().left+row.x/dpr,y:plane.canvas.getBoundingClientRect().top+row.y/dpr,dpr}));
  }
  const invalidate = () => { placement=true; schedule(); };
  const documentChanged = () => { const next=activeEntry(); if(next!==owner) {owner=next;reset();} else invalidate(); };
  window.addEventListener("strom-document-changed",documentChanged);
  const scrolled=()=>{backgroundAfter=performance.now()+120;positionPixels();invalidate();};
  main.addEventListener("strom-pagination",invalidate); main.addEventListener("scroll",scrolled,{passive:true});
  window.addEventListener("resize",invalidate);
  let densityQuery=matchMedia(`(resolution:${devicePixelRatio}dppx)`);
  const densityChanged=()=>{densityQuery.removeEventListener('change',densityChanged);densityQuery=matchMedia(`(resolution:${devicePixelRatio}dppx)`);densityQuery.addEventListener('change',densityChanged);invalidate();};
  densityQuery.addEventListener('change',densityChanged);
  const resize = new ResizeObserver(()=>{positionPixels();invalidate();});resize.observe(main);resize.observe(paper);
  watch(main,true); document.fonts.ready.then(invalidate);
  let handshakeGeneration=0;
  async function handshake(){busy=true;const attempt=++handshakeGeneration;
    let deadline:ReturnType<typeof setTimeout>|undefined;
    const bounded=<T>(work:Promise<T>)=>Promise.race([work,new Promise<never>((_,reject)=>{deadline=setTimeout(()=>reject(new Error('Der native Schriftstart wurde nicht rechtzeitig abgeschlossen.')),7500);})]).finally(()=>clearTimeout(deadline));
    // The native painter has all four original fonts, but DOM geometry also
    // needs their real advances. Never acknowledge a fallback-font layout as
    // the usable initial surface, including the first BoldItalic paragraph.
    const fonts=['12pt "Courier Prime"','bold 12pt "Courier Prime"','italic 12pt "Courier Prime"','bold italic 12pt "Courier Prime"'];
    return bounded(Promise.all(fonts.map(font=>document.fonts.load(font)))).then(faces=>{
      if(disposed)throw new DOMException("Native surface disposed","AbortError");
      if(faces.some(face=>!face.length))throw Error("Originale Courier-Prime-Schrift für die Dokumentgeometrie fehlt.");
      return bounded(nativePaint(new TextEncoder().encode(JSON.stringify({epoch:String(epoch),tiles:[]}))));
    }).then((data: ArrayBuffer)=>{
    if(disposed||attempt!==handshakeGeneration)return;
    const {header}=decodeNativeTiles(data); if (!header.engine.includes("QWindowsFontEngine")) throw Error("GDI nicht aktiv");
    engineReady=true; stats.engine=header.engine; stats.status="starting"; status.textContent="Schrift wird angezeigt …";
  }).catch(error=>{if(attempt===handshakeGeneration)fail(error);}).finally(()=>{if(attempt===handshakeGeneration){busy=false;schedule();}});}
  awaitVisible();void handshake();
  editor.on("destroy",()=>{disposed=true;document.fonts.removeEventListener('loadingdone',loadedFonts);document.fonts.removeEventListener('loadingerror',loadedFonts);clearTimeout(startupTimer);shield.remove();clearTimeout(backgroundTimer);densityQuery.removeEventListener("change",densityChanged);retry.remove();observer.disconnect();pendingVisibility.clear();resize.disconnect();mutations.disconnect();bodyChanges.disconnect();cancelAnimationFrame(frame);queue.clear();for(const c of containers.values())clearContainer(c);containers.clear();rasterCache.clear();rasterBytes=0;layout.invalidate();(stats as any).proofTiles=()=>[];stats.status="disposed";plane.destroy();layer.remove();style.remove();status.remove();document.body.classList.remove("b17-gdi-enabled");window.removeEventListener("strom-document-changed",documentChanged);main.removeEventListener("strom-pagination",invalidate);main.removeEventListener("scroll",scrolled);window.removeEventListener("resize",invalidate);window.removeEventListener("strom-font-resources",fontsChanged);});
}
