import type { Editor } from "@tiptap/core";
import { activeEntry } from "./workspace";
import { decodeNativeTiles } from "./gdi-packet";
import { GdiLayout, type InkLine } from "./gdi-layout";

const targets = ".tiptap > p,.scene-cast,.page-number,.page-more,.page-continuation";
interface Container { element: HTMLElement; texts: Text[]; structure: boolean; dirty: boolean; geometry: boolean; visible: boolean; lines: Map<string, LineSurface>; touched: number; cached: InkLine[] }
interface LineSurface { id: string; key: string; canvas: HTMLCanvasElement; version: number; ready: boolean }
/** One bounded, disposable projection. The author editor owns every edit and
 * history operation. Position changes reuse pixels; dirty lines use binary RGBA. */
export function initializeGdiSurface(editor: Editor) {
  const bridge = (window as any).__TAURI__?.core;
  if (!bridge || new URLSearchParams(location.search).get("b17gdi") !== "1") return;
  const main = document.querySelector<HTMLElement>("main")!, paper = document.querySelector<HTMLElement>("#paper")!;
  const layer = document.createElement("div"); layer.id = "b17-gdi-surface"; layer.ariaHidden = "true";
  Object.assign(layer.style, { position: "absolute", inset: "0", pointerEvents: "none", zIndex: "3", mixBlendMode:"multiply" }); paper.append(layer);
  const style = document.createElement("style");
  style.textContent = `body.b17-gdi-enabled :is(.tiptap p,.tiptap p *,.scene-cast,.scene-cast *,.page-number,.page-more,.page-continuation) { -webkit-text-fill-color:transparent; caret-color:#000; text-decoration-color:transparent; }
body.b17-gdi-enabled .tiptap p::before,body.b17-gdi-enabled .tiptap p::after {-webkit-text-fill-color:transparent;text-decoration-color:transparent;}
#b17-gdi-surface canvas { position:absolute; pointer-events:none; }
@media print {#b17-gdi-surface {display:none!important} body.b17-gdi-enabled :is(.tiptap p,.tiptap p *,.scene-cast,.scene-cast *,.page-number,.page-more,.page-continuation),body.b17-gdi-enabled .tiptap p::before,body.b17-gdi-enabled .tiptap p::after {-webkit-text-fill-color:currentColor;text-decoration-color:currentColor;}}`;
  document.head.append(style); document.body.classList.add("b17-gdi-enabled");
  const status = document.createElement("span"); status.id = "gdi-status"; status.role = "status";
  status.style.cssText = "font-size:11px;color:#aab4be;position:absolute;right:8px;top:3px;pointer-events:none";
  status.textContent = "GDI wird vorbereitet …"; document.querySelector("header")!.append(status);
  const counters = { rangeReads: 0, layoutHits: 0, layoutMisses: 0, styleReads: 0 };
  const layout = new GdiLayout(counters);
  const stats = (window as any).__STROM_GDI = { status: "starting", engine: "", transport: "raw-rgba-lines", renders: 0, stale: 0, runCount: 0, pending: 0, readyMs: 0, lastMs: 0, lastError: "", paintMs: 0, rasterMs: 0, encodeMs: 0, parseMs: 0, geometryMs: 0, serializeMs: 0, transferMs: 0, uptakeMs: 0, bytes: 0, requests: 0, tiles: 0, cacheHits: 0, counters, samples: [] as any[] };
  const containers = new Map<HTMLElement, Container>(), surfaces = new Map<string, LineSurface>();
  const queue = new Map<string, { surface: LineSurface; version: number; tile: any; rasterKey:string }>();
  const rasterCache=new Map<string,ImageData>();let rasterBytes=0;
  function cache(key:string,image:ImageData){const old=rasterCache.get(key);if(old)rasterBytes-=old.data.byteLength;rasterCache.delete(key);rasterCache.set(key,image);rasterBytes+=image.data.byteLength;while(rasterBytes>16*1024*1024||rasterCache.size>256){const [k,v]=rasterCache.entries().next().value!;rasterBytes-=v.data.byteLength;rasterCache.delete(k);}}
  let engineReady=false, ioSeen=false;
  let frame = 0, busy = true, disposed = false, sequence = 0, epoch = 0, owner = activeEntry(), metricKey = "", placement = true;
  let scheduledAt = 0;
  const schedule = () => { if (!frame && !disposed) { scheduledAt = performance.now(); frame = requestAnimationFrame(update); } };
  function clearContainer(c: Container) { for (const surface of c.lines.values()) { surface.canvas.remove(); surfaces.delete(surface.id); queue.delete(surface.id); } c.lines.clear(); }
  function reset() {
    epoch++; queue.clear();rasterCache.clear();rasterBytes=0; for (const c of containers.values()) clearContainer(c); containers.clear(); layout.invalidate();
    observer.disconnect(); watch(paper); placement = true; schedule();
  }
  const observer = new IntersectionObserver(entries => {
    ioSeen=true;
    for (const item of entries) {
      const el = item.target as HTMLElement; let c = containers.get(el);
      if (!c && item.isIntersecting) { c = { element: el, texts: [], structure: true, dirty: true, geometry: true, visible: true, lines: new Map(), cached: [], touched: performance.now() }; containers.set(el,c); }
      if (c) { c.visible = item.isIntersecting; if (c.visible) { c.geometry = true; c.touched = performance.now(); } }
    }
    placement = true; schedule();
  }, { root: main, rootMargin: "250px 0px" });
  function watch(root: Element) {
    if (root.matches(targets)) observer.observe(root);
    for (const el of root.querySelectorAll(targets)) observer.observe(el);
  }
  function mark(element: Element | null, structure = false) {
    const target = element?.closest<HTMLElement>(targets); if (!target) return;
    const c = containers.get(target); if (c) { c.dirty = true; c.geometry = true; c.structure ||= structure; }
  }
  const mutations = new MutationObserver(records => {
    let changed = false;
    for (const record of records) {
      const element = record.target instanceof Element ? record.target : record.target.parentElement;
      if (element && layer.contains(element)) continue;
      if (record.type === "childList") {
        for (const node of record.addedNodes) if (node instanceof Element && node !== layer) watch(node);
        for (const node of record.removedNodes) if (node instanceof Element) {
          if (node.matches(targets)) observer.unobserve(node);
          for (const el of node.querySelectorAll(targets)) observer.unobserve(el);
        }
      }
      mark(element,record.type === "childList"); changed = true;
    }
    if (changed) { placement = true; schedule(); }
  });
  mutations.observe(paper, { subtree: true, childList: true, characterData: true, attributes: true,
    attributeFilter: ["class","style","data-kind","data-take","data-number","data-cast","data-prefixed","data-wrapped","data-empty-parens","data-open-paren","data-close-paren"] });
  const bodyChanges = new MutationObserver(() => {
    const key = [document.body.dataset.profile,document.body.dataset.takePosition,document.body.dataset.cast,document.body.dataset.view,
      document.documentElement.style.getPropertyValue("--heading-font"),document.documentElement.style.getPropertyValue("--hybrid-font")].join("|");
    if (key !== metricKey) { metricKey = key; layout.invalidate(); for (const c of containers.values()) c.dirty = c.geometry = true; }
    placement = true; schedule();
  });
  bodyChanges.observe(document.body,{attributes:true,attributeFilter:["data-profile","data-take-position","data-cast","data-view"]});
  bodyChanges.observe(document.documentElement,{attributes:true,attributeFilter:["style"]});
  let scaleKey = "";
  function update() {
    frame = 0; if (disposed) return;
    const started = performance.now(), paperBox = paper.getBoundingClientRect(), viewport = main.getBoundingClientRect();
    const zoom = paper.offsetWidth ? paperBox.width / paper.offsetWidth : 0, scale = zoom * devicePixelRatio;
    if (!(scale > 0) || document.body.classList.contains("production-area")) { layer.hidden = true; stats.status = "idle"; return; }
    layer.hidden = false;
    const nextScale = `${scale}:${paper.offsetWidth}`;
    if (nextScale !== scaleKey) { scaleKey = nextScale; epoch++; layout.invalidate(); for (const c of containers.values()) { c.dirty = c.geometry = true; clearContainer(c); } }
    const top = viewport.top - 250, bottom = viewport.bottom + 250;
    const writes: (()=>void)[] = [];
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
        const x = Math.floor((paperBox.left+localX*zoom)*devicePixelRatio)/devicePixelRatio,
          y = Math.floor((paperBox.top+localY*zoom)*devicePixelRatio)/devicePixelRatio;
        const padding = Math.ceil(3*scale)/scale, left = (x-paperBox.left)/zoom - padding, upper = (y-paperBox.top)/zoom - padding;
        const width = Math.max(1,Math.ceil((line.width + 2*padding + 2)*scale)), height = Math.max(1,Math.ceil((line.height + 2*padding + 2)*scale));
        const runs = line.runs.map(run => ({...run,x:run.x+(bounds.left-paperBox.left)/zoom-left,y:run.y+(bounds.top-paperBox.top)/zoom-upper}));
        const key = JSON.stringify([width,height,scale,runs],(_k,v)=>typeof v === "number" ? +v.toFixed(5) : v); const slot = `${Math.round(line.y*64)}:${Math.round(line.x*64)}`; used.add(slot);
        let surface = c.lines.get(slot);
        if (!surface) { const canvas = document.createElement("canvas"); canvas.ariaHidden = "true";canvas.dataset.gdiKind=el.dataset.kind??el.className; writes.push(()=>layer.append(canvas)); surface = { id: String(++sequence), key: "", canvas, version: 0, ready: false }; c.lines.set(slot,surface); surfaces.set(surface.id,surface); }
        const target = surface;
        writes.push(()=>{
          for (const [property,value] of [["left",left],["top",upper],["width",width/scale],["height",height/scale]] as const) if (target.canvas.style[property] !== value+"px") target.canvas.style[property]=value+"px";
        });
        if (surface.key !== key) {
          surface.key=key;surface.version++;
          const saved=rasterCache.get(key);
          if(saved){rasterCache.delete(key);rasterCache.set(key,saved);queue.delete(surface.id);const target=surface;
            writes.push(()=>{target.canvas.width=saved.width;target.canvas.height=saved.height;target.canvas.getContext("2d")!.putImageData(saved,0,0);target.ready=true;stats.cacheHits++;stats.renders++;});
          } else queue.set(surface.id,{surface,version:surface.version,rasterKey:key,tile:{id:surface.id,key:String(surface.version),width,height,scale,runs}});
        }
      }
      for (const [slot,surface] of c.lines) if (!used.has(slot)) { writes.push(()=>surface.canvas.remove()); surfaces.delete(surface.id); queue.delete(surface.id); c.lines.delete(slot); }
      c.dirty = c.geometry = false; c.touched = performance.now();
    }
    // Bound lifetime across scroll sessions, not only across document closure.
    if (containers.size > 160) for (const c of [...containers.values()].filter(c => !c.visible).sort((a,b)=>a.touched-b.touched)) { clearContainer(c); containers.delete(c.element); if (containers.size <= 128) break; }
    const beforeRenders=stats.renders;
    for (const write of writes) write();
    if(stats.renders>beforeRenders&&!queue.size&&!busy)window.dispatchEvent(new CustomEvent("strom-gdi-painted",{detail:{epoch,doc:editor.state.doc}}));
    placement = false; stats.geometryMs = performance.now()-started; stats.pending = queue.size;
    if (!busy && queue.size) void send(scale);
    else if (!busy && engineReady && ioSeen && !queue.size) stats.status="ready";
  }
  async function send(_scale: number) {
    if (disposed || busy || !queue.size) return;
    const batch = [...queue.values()].slice(0,128); for (const item of batch) queue.delete(item.surface.id);
    const sentEpoch = epoch, begin = performance.now(); busy = true; stats.status = "rendering"; stats.requests++;
    const request = { epoch:String(epoch),tiles:batch.map(item=>item.tile) };
    const serialization = performance.now(); const encoded = new TextEncoder().encode(JSON.stringify(request)); stats.serializeMs = performance.now()-serialization;
    const transfer = performance.now();
    try {
      const buffer = await bridge.invoke("native_gdi_render",encoded) as ArrayBuffer;
      const returned = performance.now(), {header,pixels} = decodeNativeTiles(buffer); stats.transferMs = returned-transfer;
      if (frame) await new Promise<void>(resolve=>requestAnimationFrame(()=>resolve()));
      if (!header.engine.includes("QWindowsFontEngine") || header.points !== 12 || header.family !== "Courier Prime") throw Error("GDI-Schriftausgabe nicht bestätigt.");
      const uptake = performance.now(); let accepted = 0;
      if (sentEpoch === epoch && !disposed) for (const tile of header.tiles) {
        const item = batch.find(b=>b.surface.id===tile.id), surface = surfaces.get(tile.id);
        if(!item)continue;
        const rgba = new Uint8ClampedArray(pixels.buffer as ArrayBuffer,pixels.byteOffset+tile.offset,tile.bytes);
        const image=new ImageData(new Uint8ClampedArray(rgba),tile.width,tile.height);cache(item.rasterKey,image);
        if(!surface||surface.version!==item.version){stats.stale++;continue;}
        surface.canvas.width = tile.width; surface.canvas.height = tile.height;
        surface.canvas.getContext("2d")!.putImageData(image,0,0);
        surface.ready = true; accepted++;
      } else stats.stale += header.tiles.length;
      stats.runCount = batch.reduce((n,item)=>n+item.tile.runs.length,0);
      Object.assign(stats,{engine:header.engine,paintMs:header.paintMs,rasterMs:header.rasterMs,encodeMs:header.encodeMs,parseMs:header.parseMs,uptakeMs:performance.now()-uptake,lastMs:performance.now()-begin,tiles:stats.tiles+accepted,bytes:stats.bytes+header.bytes,cacheHits:stats.cacheHits+header.cacheHits});
      if (accepted) { stats.renders++; if (!stats.readyMs) stats.readyMs=performance.now(); }
      stats.pending = queue.size; stats.status = queue.size ? "rendering" : "ready";
      status.textContent = "Qt/GDI"; status.style.color = "#77c4a2";
      stats.samples.push({at:performance.now(),ms:stats.lastMs,geometry:stats.geometryMs,raster:header.rasterMs,reorder:header.encodeMs,transport:stats.transferMs,uptake:stats.uptakeMs,tiles:header.tiles.length,accepted,bytes:header.bytes});
      if (stats.samples.length>256) stats.samples.shift();
      if (accepted && !queue.size) window.dispatchEvent(new CustomEvent("strom-gdi-painted",{detail:{epoch,doc:editor.state.doc}}));
    } catch (error) { stats.status="failed";stats.lastError=String(error).slice(0,160);status.textContent="GDI-Ausgabe unterbrochen";status.style.color="#ff9090"; }
    finally { busy=false; if (queue.size) schedule(); }
  }
  const invalidate = () => { placement=true; schedule(); };
  const documentChanged = () => { const next=activeEntry(); if(next!==owner) {owner=next;reset();} else invalidate(); };
  window.addEventListener("strom-document-changed",documentChanged);
  main.addEventListener("strom-pagination",invalidate); main.addEventListener("scroll",invalidate,{passive:true});
  window.addEventListener("resize",invalidate);
  const resize = new ResizeObserver(invalidate);resize.observe(main);resize.observe(paper);
  watch(paper); document.fonts.ready.then(invalidate);
  void bridge.invoke("native_gdi_render",new TextEncoder().encode(JSON.stringify({epoch:String(epoch),tiles:[]}))).then((data: ArrayBuffer)=>{
    const {header}=decodeNativeTiles(data); if (!header.engine.includes("QWindowsFontEngine")) throw Error("GDI nicht aktiv");
    engineReady=true; stats.engine=header.engine; stats.status=queue.size?"rendering":ioSeen?"ready":"starting"; status.textContent="Qt/GDI"; status.style.color="#77c4a2";
  }).catch((error:unknown)=>{stats.status="failed";stats.lastError=String(error).slice(0,160);status.textContent="GDI-Ausgabe nicht verfügbar";status.style.color="#ff9090";}).finally(()=>{busy=false;schedule();});
  editor.on("destroy",()=>{disposed=true;observer.disconnect();resize.disconnect();mutations.disconnect();bodyChanges.disconnect();cancelAnimationFrame(frame);queue.clear();layer.remove();style.remove();status.remove();document.body.classList.remove("b17-gdi-enabled");window.removeEventListener("strom-document-changed",documentChanged);main.removeEventListener("strom-pagination",invalidate);main.removeEventListener("scroll",invalidate);window.removeEventListener("resize",invalidate);});
}
