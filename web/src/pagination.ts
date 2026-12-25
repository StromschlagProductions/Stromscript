import { acousticJoin } from "./acoustic-role-names";
import { acousticLayoutKey, acousticDisplayChanged } from "./acoustic-role-display";
import { zoomAnchorActive } from "./zoom-anchor";
import { PagePresenter, type PagePresentation } from "./page-presentation";
import { keepPlan, keepPairs } from "./pagination-rules";
import { shownPairs } from "./dual-dialogue/view";
import { dualBox, type Column } from "./dual-dialogue/pairs";
import { continuationHeading } from "./role-format";
import { project } from "./model";
import { scriptIndex } from "./script-index";
import {scriptNoteLayout,scriptNoteLayoutKey} from './script-notes/view';
import { screenModes, screenProjectionKey } from "./screen-projection";
import { sceneFocusChanged } from "./scene-focus-state";
import studio from "../../shared/studio.json" with { type: "json" };
import { Extension } from "@tiptap/core";
import type { Node as PMNode } from "@tiptap/pm/model";
import { Plugin, PluginKey } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";
const fontIds = new WeakMap<FontFace, number>();
let fontSequence = 0;
// Keep ONLY the current set strongly referenced. WebKit may otherwise collect
// JS wrappers of still-present CSS FontFaces and expose fresh wrappers later,
// invalidating WeakMap identities despite unchanged fonts and layout.
let currentFonts: FontFace[] = [];
function fontSignature() {
  currentFonts = [...document.fonts];
  return currentFonts.map(face => {
    if (!fontIds.has(face)) fontIds.set(face, ++fontSequence);
    return [fontIds.get(face), face.family, face.weight, face.style, face.stretch,
      face.status, face.featureSettings,
      (face as FontFace & { variationSettings?: string }).variationSettings ?? ""].join(":");
  }).join("|");
}
interface PageState {
  owner: { geometry: string; metrics: WeakMap<PMNode, Map<string, Metrics>> };
  pages: DecorationSet;
  presentation?: PagePresentation;
}
const key = new PluginKey<PageState>("editablePages");
type Metrics = {
  margin: number;
  height: number;
  lines: { y: number; bottom: number; offset: number }[];
};
// Only detached copies of changed paragraphs are measured. No live selection,
// page gaps, transform or scroll position is temporarily dismantled.
export const pagination = Extension.create({
  name: "editablePages",
  addProseMirrorPlugins() {
    return [
      new Plugin<PageState>({
        key,
        state: {
          init: () => ({ owner: { geometry: "", metrics: new WeakMap() }, pages: DecorationSet.empty }),
          apply(tr, old) {
            const planned = tr.getMeta(key) as { pages: DecorationSet; presentation: PagePresentation } | undefined;
            if (planned) return { ...old, ...planned };
            if (!tr.docChanged) return old;
            return { owner: old.owner, pages: old.pages.map(tr.mapping, tr.doc) };
          },
        },
        props: { decorations: state => {
          const layout = key.getState(state);
          return layout?.presentation?.continuous || document.body.dataset.view === "continuous"
            ? DecorationSet.empty : layout?.pages;
        } },
        view(view) {
          let generation = 0,
            frame = 0,
            destroyed = false,
            followCaret = false,
            measurements = key.getState(view.state)!.owner;
          const page = document.querySelector<HTMLElement>("#paper")!,
            main = document.querySelector<HTMLElement>("main")!,
            frameElement =
              document.querySelector<HTMLElement>("#script-frame")!;
          const mirror = document.createElement("div");
          mirror.className = "script-measure";
          mirror.setAttribute("aria-hidden", "true");
          mirror.inert = true;
          mirror.style.cssText =
            "position:fixed;left:-20000px;top:0;visibility:hidden;pointer-events:none;contain:layout style paint;z-index:-1";
          document.body.append(mirror);
          const writing = (event: KeyboardEvent) => {
            if (!["Control", "Shift", "Alt", "Meta"].includes(event.key)) followCaret = true;
          };
          const browsing = () => {
            followCaret = false;
          };
          const pointing = (event: PointerEvent) => {
            followCaret = view.dom.contains(event.target as Node);
          };
          view.dom.addEventListener("keydown", writing);
          main.addEventListener("pointerdown", pointing);
          main.addEventListener("wheel", browsing, { passive: true });
          main.addEventListener("touchmove", browsing, { passive: true });
          const presenter = new PagePresenter(page, frameElement);
          function configuration() {
            const root = getComputedStyle(document.documentElement);
            const scale = Number(root.getPropertyValue("--view-zoom")) || 1;
            // Text layout uses the logical CSS box. A transformed viewport
            // rectangle can acquire subpixel rounding from scroll/activation;
            // it must not invalidate an unchanged paragraph layout.
            const logicalWidth = parseFloat(getComputedStyle(view.dom).width);
            const width = Number.isFinite(logicalWidth) ? logicalWidth : view.dom.getBoundingClientRect().width / scale;
            return { width, value: [width, document.body.dataset.profile, document.body.dataset.cast, document.body.dataset.castAlignment,
              root.getPropertyValue("--heading-font"), root.getPropertyValue("--hybrid-font"), fontSignature()].join("|") };
          }
          function schedule(reuse = false) {
            if (destroyed) return;
            const current = ++generation;
            cancelAnimationFrame(frame);
            if (document.body.dataset.workspace === "empty") {
              presenter.clear(); page.dataset.pagination = "ready"; return;
            }
            const state = key.getState(view.state)!;
            if (reuse && state.presentation && state.presentation.geometry === configuration().value + "|" + screenProjectionKey(view.state)+'|'+scriptNoteLayoutKey(view)) {
              const continuous = document.body.dataset.view === "continuous";
              if (state.presentation.continuous !== continuous)
                view.dispatch(view.state.tr.setMeta(key, { pages: state.pages,
                  presentation: { ...state.presentation, continuous } }));
              else presenter.apply(state.presentation);
              page.dataset.pagination = "ready";
              return;
            }
            presenter.prepare();
            page.dataset.pagination = "pending";
            frame = requestAnimationFrame(() =>
              setTimeout(() => void measure(current).catch(error => {
                if (error === canceled || destroyed || current !== generation) return;
                page.dataset.pagination = "failed";
                window.dispatchEvent(new CustomEvent("strom-layout-failed", { detail: String(error) }));
              }), 0),
            );
          }
          const canceled = Symbol("canceled layout");
          async function metrics(
            node: PMNode,
            pos: number,
            first: boolean,
            cast: string,
            ticket: number,
            mode = "show",
            joined = false,
            column?: Column,
          ): Promise<Metrics> {
            // I26: eine blasse Trennzeile bzw. Stichwortzeile hat eigene Maße.
            const signature = (first ? "first:" : "") + (mode === "show" ? "" : mode + ":") + (column ? `dual${column}:` : "") + cast + "|joined:" + joined + "|names:" + acousticLayoutKey(view.state.doc, node, pos);
            let saved = measurements.metrics.get(node);
            const existing = saved?.get(signature);
            if (existing) return existing;
            const live = view.nodeDOM(pos) as HTMLElement;
            const copy = live.cloneNode(true) as HTMLElement;
            copy.removeAttribute("id");
            copy.setAttribute("data-acoustic-joined", String(joined));
            copy
              .querySelectorAll("[id]")
              .forEach((n) => n.removeAttribute("id"));
            copy
              .querySelectorAll(".page-break,.direction-bracket")
              .forEach((n) => n.remove());
            const dummy = document.createElement("p");
            dummy.style.cssText = "height:0;min-height:0;margin:0;padding:0";
            if (first) copy.style.marginTop = "0";
            mirror.replaceChildren(dummy, copy);
            if (
              node.attrs.kind === 0 &&
              cast &&
              document.body.dataset.cast !== "hidden"
            ) {
              const box = document.createElement("span");
              box.className = "scene-cast";
              const legend = document.createElement("span");
              legend.className = "cast-legend";
              legend.textContent = studio.castStyle.label + " ";
              box.append(
                legend,
                document.createTextNode(cast.toLocaleUpperCase("de")),
              );
              mirror.append(box);
            }
            const bounds = copy.getBoundingClientRect(),
              host = mirror.getBoundingClientRect();
            const lines = new Map<
              number,
              { y: number; bottom: number; offset: number }
            >();
            const walker = document.createTreeWalker(
              copy,
              NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT,
            );
            let offset = 0, slice = performance.now();
            const checkpoint = async () => {
              if (performance.now() - slice < 8) return;
              await new Promise(resolve => setTimeout(resolve, 0));
              if (destroyed || ticket !== generation) {
                // A newer job may already own the shared mirror. Never remove
                // its nodes or commit this canceled paragraph's measurements.
                if (mirror.contains(copy)) mirror.replaceChildren();
                throw canceled;
              }
              slice = performance.now();
            };
            for (
              let child = walker.nextNode();
              child;
              child = walker.nextNode()
            ) {
              if (child.nodeType === Node.ELEMENT_NODE) {
                if (
                  (child as Element).tagName === "BR" &&
                  !(child as Element).classList.contains(
                    "ProseMirror-trailingBreak",
                  )
                )
                  offset++;
                continue;
              }
              const value = child.textContent ?? "";
              if (!value.length) continue;
              const range = document.createRange();
              range.selectNodeContents(child);
              const cssLine=parseFloat(getComputedStyle((child as Node).parentElement!).lineHeight);
              for (const r of range.getClientRects()) {
                if (!r.width || !r.height) continue;
                // Pagination consumes CSS line boxes, not the font's larger ink
                // rectangle. Courier's 18px range sits in a 16px line box.
                // Rounding absolute rows accumulated baseline drift at breaks.
                const leading=Number.isFinite(cssLine)?(r.height-cssLine)/2:0;
                const y = Math.round((r.top - bounds.top+leading)*64)/64;
                if (lines.has(y)) continue;
                let low = 0,
                  high = value.length - 1;
                while (low < high) {
                  const mid = (low + high) >> 1;
                  range.setStart(child, mid);
                  range.setEnd(child, mid + 1);
                  if (range.getBoundingClientRect().top < r.top - 0.5)
                    low = mid + 1;
                  else high = mid;
                }
                lines.set(y, {
                  y: r.top - bounds.top+leading,
                  bottom: r.bottom - bounds.top-leading,
                  offset: offset + low,
                });
                if (performance.now() - slice >= 8) await checkpoint();
              }
              offset += value.length;
            }
            if (!lines.size)
              lines.set(0, { y: 0, bottom: bounds.height, offset: 0 });
            const result = {
              margin: bounds.top - host.top,
              height: host.height - (bounds.top - host.top),
              lines: [...lines.values()].sort((a, b) => a.y - b.y),
            };
            if (node.attrs.kind === 0) {
              const box = mirror
                .querySelector(".scene-cast")
                ?.getBoundingClientRect();
              result.lines = [
                {
                  y: 0,
                  bottom: box ? box.bottom - bounds.top : bounds.height,
                  offset: 0,
                },
              ];
            }
            if (!saved) {
              saved = new Map();
              measurements.metrics.set(node, saved);
            }
            // A scene heading can stay alive through arbitrarily many role
            // edits. Do not retain every historical cast string on that node.
            if (!saved.has(signature) && saved.size >= 4) saved.delete(saved.keys().next().value!);
            saved.set(signature, result);
            mirror.replaceChildren();
            return result;
          }
          async function measure(ticket: number) {
            if (destroyed || ticket !== generation) return;
            if (document.body.dataset.workspace === "empty") {
              presenter.clear();
              page.dataset.pagination = "ready";
              return;
            }
            const doc = view.state.doc,
              index = scriptIndex(doc),
              style = getComputedStyle(page);
            const editorStyle = getComputedStyle(view.dom);
            for (const property of [
              "whiteSpace",
              "wordBreak",
              "overflowWrap",
              "fontVariantLigatures",
              "fontFeatureSettings",
            ] as const)
              if (mirror.style[property] !== editorStyle[property]) mirror.style[property] = editorStyle[property];
            const { width, value: config } = configuration();
            if (config !== measurements.geometry) {
              measurements.geometry = config;
              measurements.metrics = new WeakMap();
            }
            if (mirror.style.width !== width + "px") mirror.style.width = width + "px";
            const profile =
              studio.profiles[
                document.body.dataset.profile === "compact"
                  ? 1
                  : document.body.dataset.profile === "hybrid"
                    ? 2
                    : 0
              ];
            const mm = 96 / 25.4,
              height = 297 * mm,
              gap = 22,
              top = profile.top * mm,
              bottom = profile.bottom * mm;
            const rows: {
              pos: number;
              y: number;
              bottom: number;
              kind: number;
              role: string;
              first: boolean;
              forced: boolean;
              id: string;
              offset: number;
              note?:boolean;
              pair?: number;
              column?: Column;
            }[] = [];
            let y = parseFloat(style.paddingTop),
              role = "",
              slice = performance.now();
            // I26: Ausgeblendete Absätze belegen keinen Platz; die Seiten der
            // gefilterten Ansicht folgen nur dem sichtbaren Inhalt.
            const filtered = screenModes(view.state);
            let firstVisible = true, previousVisibleKind: number | undefined;
            // I11: both columns of a pair begin at the same height; the text
            // below continues after the longer one.
            const pairs = shownPairs(view.state);
            let pairIndex = 0, pairTop = 0, firstEnd = 0;
            const notes=scriptNoteLayout(view).sort((a,b)=>a.position-b.position);let noteIndex=0;
            const appendNotes=(boundary:number)=>{
              while(noteIndex<notes.length&&notes[noteIndex].position<=boundary){const note=notes[noteIndex++];
                rows.push({pos:note.position+1,y,bottom:y+note.height,kind:-1,role:'',first:true,forced:false,id:note.id,offset:0,note:true});y+=note.height;
              }
            };
            for (const [i, block] of index.blocks.entries()) {
              if (destroyed || ticket !== generation || view.state.doc !== doc)
                return;
              const { node, pos } = block,
                kind = node.attrs.kind;
              appendNotes(pos);
              if (kind === 0) role = "";
              if (kind === 2) role = block.text.toLocaleUpperCase("de");
              const mode = filtered?.[i] ?? "show";
              if (mode === "hide") continue;
              while (pairIndex < pairs.length && pairs[pairIndex].end <= i) pairIndex++;
              const dual = pairs[pairIndex]?.start <= i ? pairs[pairIndex] : undefined,
                column: Column | undefined = dual ? i < dual.second ? 1 : 2 : undefined;
              const m = await metrics(node, pos, firstVisible, mode === "divider" ? "" : index.cast[i].join(", "), ticket, mode, acousticJoin(previousVisibleKind, kind), column);
              previousVisibleKind = kind;
              firstVisible = false;
              if (dual && i === dual.second) { firstEnd = y; y = pairTop - m.margin; }
              y += m.margin;
              if (dual && i === dual.start) pairTop = y;
              m.lines.forEach((line, n) =>
                rows.push({
                  pos: pos + 1 + line.offset,
                  y: y + line.y,
                  bottom: y + line.bottom,
                  kind,
                  role,
                  first: n === 0,
                  forced:
                    mode === "show" && !(dual && i !== dual.start) &&
                    (kind === 0 && project.layout?.sceneStartNewPage === true ||
                      node.attrs.extra?.pageBreakBefore === true),
                  id: node.attrs.id,
                  offset: line.offset,
                  ...(dual ? { pair: pairIndex, column } : {}),
                }),
              );
              y += m.height;
              if (dual && i === dual.end - 1) y = Math.max(y, firstEnd);
              if (performance.now() - slice > 8) {
                await new Promise((r) => setTimeout(r, 0));
                slice = performance.now();
              }
            }
            appendNotes(doc.content.size);
            if (destroyed || ticket !== generation || view.state.doc !== doc)
              return;
            const decorations: Decoration[] = [],
              breaks: number[] = [],
              continuations: PagePresentation["continuations"] = [];
            const headingCache = new Map<string, ReturnType<typeof continuationHeading>>();
            const heading = (name: string, column?: Column) => {
              const key = (column ? "dual:" : "") + name;
              if (!headingCache.has(key)) {
                headingCache.set(key, continuationHeading(document.body.dataset.profile, name,
                  column && dualBox(document.body.dataset.profile, column).width));
              }
              return headingCache.get(key)!;
            };
            let count = 1,
              shift = 0,
              lastPos = -1;
            const groups = keepPlan(rows);
            const keptPairs = keepPairs(rows, groups, i => rows[i].y, i => rows[i].bottom, height - top - bottom);
            let afterNote=false;
            // One position per sheet. The second column of a divided pair only
            // adds the sheets the first column did not reach.
            const breakAt = (pos: number) => { if (breaks.length < count) breaks.push(pos); };
            const place = (i: number) => {
              const row = rows[i];
              if(row.note){
                // A long editable note is one continuous, growing box. It may
                // cross editor sheets without clipping or internal scrollbars.
                // Empty script page positions are still represented for navigation.
                while(row.bottom+shift>count*height+(count-1)*gap-bottom){breakAt(Math.min(row.pos-1,doc.content.size));count++;}
                afterNote=true;return;
              }
              if(afterNote){
                const floor=(count-1)*(height+gap)+top,amount=Math.max(0,floor-row.y-shift);
                if(amount>0)decorations.push(Decoration.widget(row.pos-1,()=>{const el=document.createElement('span');el.className='page-break';el.contentEditable='false';el.style.height=amount+'px';el.setAttribute('aria-hidden','true');return el;},{side:-1,key:`note-end-${row.id}-${amount.toFixed(3)}`}));
                shift+=amount;afterNote=false;
              }
              const limit = count * height + (count - 1) * gap - bottom,
                keepBottom = rows[groups[i]].bottom;
              if (
                !(row.forced && row.first && i > 0) &&
                row.bottom + shift <= limit &&
                (keepBottom + shift <= limit ||
                  keepBottom - row.y > height - top - bottom)
              )
                return;
              if (row.pos === lastPos) return;
              const continued = row.kind === 3 && !row.first ? heading(row.role, row.column) : undefined;
              const amount = count * (height + gap) + top + (continued?.reserve ?? 0) / .75 - (row.y + shift),
                widgetPos = row.first ? row.pos - 1 : row.pos;
              decorations.push(
                Decoration.widget(
                  widgetPos,
                  () => {
                    const el = document.createElement("span");
                    el.className = "page-break";
                    el.contentEditable = "false";
                    el.style.height = Math.max(0, amount) + "px";
                    el.setAttribute("aria-hidden", "true");
                    return el;
                  },
                  {
                    side: -1,
                    key: `page-${count}-${row.id}-${row.offset}-${amount.toFixed(3)}`,
                  },
                ),
              );
              if (continued)
                continuations.push({ page: count, role: row.role, rows: continued.rows, top: continued.top, ...(row.column ? { column: row.column } : {}) });
              breakAt(row.pos);
              shift += amount;
              count++;
              lastPos = row.pos;
            };
            for (let i = 0; i < rows.length; i++) {
              const pair = rows[i].pair;
              place(i);
              if (pair === undefined) continue;
              if (keptPairs.has(pair)) { while (rows[i + 1]?.pair === pair) i++; continue; }
              // Longer than one sheet: both columns begin beside each other and
              // then follow their own run of sheets.
              const start = { count, shift };
              let last = i;
              while (rows[last + 1]?.pair === pair && rows[last + 1].column === 1) place(++last);
              const first = { count, end: rows[last].bottom + shift, bottom: rows[last].bottom };
              count = start.count; shift = start.shift;
              while (rows[last + 1]?.pair === pair) place(++last);
              count = Math.max(count, first.count);
              shift = Math.max(first.end, rows[last].bottom + shift) - Math.max(first.bottom, rows[last].bottom);
              i = last;
            }
            const focused = document.activeElement as HTMLElement | null,
              external =
                focused &&
                focused !== document.body &&
                !view.dom.contains(focused);
            const viewport = main.getBoundingClientRect();
            let visible = false;
            if (view.hasFocus()) {
              const caret = view.coordsAtPos(view.state.selection.head);
              visible =
                caret.bottom >= viewport.top && caret.top <= viewport.bottom;
            }
            const continuous = document.body.dataset.view === "continuous";
            // The complete plan travels with the EditorState. Re-activation
            // restores its decorations, surfaces and extent in one synchronous
            // view update; history does not accumulate a separate global cache.
            view.dispatch(view.state.tr.setMeta(key, {
              pages: DecorationSet.create(doc, decorations),
              presentation: { count, breaks, continuations, continuous, height, gap, top, bottom, geometry: config + "|" + screenProjectionKey(view.state)+'|'+scriptNoteLayoutKey(view) } satisfies PagePresentation,
            }));
            // Use the CURRENT logical selection at commit, never a saved pixel offset.
            if (!zoomAnchorActive(view.dom) && (visible || followCaret) && view.hasFocus()) {
              const caret = view.coordsAtPos(view.state.selection.head),
                bounds = main.getBoundingClientRect();
              if (caret.top < bounds.top + 8)
                main.scrollTop += caret.top - bounds.top - 8;
              else if (caret.bottom > bounds.bottom - 8)
                main.scrollTop += caret.bottom - bounds.bottom + 8;
            }
            if (
              external &&
              focused.isConnected &&
              document.activeElement !== focused
            )
              focused.focus({ preventScroll: true });
            page.dataset.pagination = "ready";
            main.dispatchEvent(new Event("strom-pagination"));
          }
          const fonts = () => schedule(true);
          const layoutChanged = () => schedule(true);
          window.addEventListener("strom-layout", layoutChanged);
          document.fonts.addEventListener("loadingdone", fonts);
          document.fonts.addEventListener("loadingerror", fonts);
          const initial = key.getState(view.state)!;
          if (initial.presentation) presenter.apply(initial.presentation);
          else presenter.bootstrap();
          schedule(true);
          return {
            update(v, prev) {
              const current = key.getState(v.state)!, previous = key.getState(prev)!;
              if (current.owner !== previous.owner) {
                measurements = current.owner;
                followCaret = false;
                if (current.presentation) presenter.apply(current.presentation);
                else presenter.bootstrap();
                schedule(true);
                return;
              }
              if (current.presentation && current.presentation !== previous.presentation) presenter.apply(current.presentation);
              if (v.state.doc !== prev.doc || acousticDisplayChanged(prev, v.state) || sceneFocusChanged(prev, v.state)) schedule();
            },
            destroy() {
              destroyed = true;
              generation++;
              cancelAnimationFrame(frame);
              mirror.remove();
              view.dom.removeEventListener("keydown", writing);
              main.removeEventListener("pointerdown", pointing);
              main.removeEventListener("wheel", browsing);
              main.removeEventListener("touchmove", browsing);
              window.removeEventListener("strom-layout", layoutChanged);
              document.fonts.removeEventListener("loadingdone", fonts);
              document.fonts.removeEventListener("loadingerror", fonts);
            },
          };
        },
      }),
    ];
  },
});
