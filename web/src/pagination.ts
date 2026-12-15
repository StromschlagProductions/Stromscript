import { keepPlan } from "./pagination-rules";
import { project } from "./model";
import { scriptIndex } from "./script-index";
import studio from "../../shared/studio.json" with { type: "json" };
import { Extension } from "@tiptap/core";
import type { Node as PMNode } from "@tiptap/pm/model";
import { Plugin, PluginKey } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";
const key = new PluginKey<DecorationSet>("editablePages");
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
      new Plugin<DecorationSet>({
        key,
        state: {
          init: () => DecorationSet.empty,
          apply(tr, old) {
            return (
              tr.getMeta(key) ??
              (tr.docChanged ? old.map(tr.mapping, tr.doc) : old)
            );
          },
        },
        props: { decorations: (state) => key.getState(state) },
        view(view) {
          let generation = 0,
            frame = 0,
            destroyed = false,
            fontEpoch = 0,
            followCaret = false,
            geometry = "",
            cache = new WeakMap<PMNode, Map<string, Metrics>>();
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
          const writing = () => {
            followCaret = true;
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
          function extent() {
            const scale =
              Number(
                getComputedStyle(document.documentElement).getPropertyValue(
                  "--view-zoom",
                ),
              ) || 1;
            const height = page.offsetHeight * scale + "px";
            if (frameElement.style.height !== height)
              frameElement.style.height = height;
          }
          function schedule() {
            page.dataset.pagination = "pending";
            const current = ++generation;
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(() =>
              setTimeout(() => void measure(current).catch(error => {
                if (error === canceled) return;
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
          ): Promise<Metrics> {
            const signature = (first ? "first:" : "") + cast;
            let saved = cache.get(node);
            const existing = saved?.get(signature);
            if (existing) return existing;
            const live = view.nodeDOM(pos) as HTMLElement;
            const copy = live.cloneNode(true) as HTMLElement;
            copy.removeAttribute("id");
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
              const legend = document.createElement("strong");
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
              for (const r of range.getClientRects()) {
                if (!r.width || !r.height) continue;
                const y = Math.round(r.top - bounds.top);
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
                  y: r.top - bounds.top,
                  bottom: r.bottom - bounds.top,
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
              cache.set(node, saved);
            }
            saved.set(signature, result);
            mirror.replaceChildren();
            return result;
          }
          async function measure(ticket: number) {
            if (destroyed || ticket !== generation) return;
            if (document.body.dataset.workspace === "empty") {
              page.querySelectorAll(".page-surface,.page-number,.page-more,.page-continuation").forEach(node => node.remove());
              page.dataset.pages = "0"; page.dataset.breaks = "[]";
              page.style.minHeight = ""; frameElement.style.height = "0px";
              page.dataset.pagination = "ready";
              return;
            }
            const doc = view.state.doc,
              index = scriptIndex(doc),
              style = getComputedStyle(page);
            const viewScale =
              Number(
                getComputedStyle(document.documentElement).getPropertyValue(
                  "--view-zoom",
                ),
              ) || 1;
            const editorStyle = getComputedStyle(view.dom);
            for (const property of [
              "whiteSpace",
              "wordBreak",
              "overflowWrap",
              "fontVariantLigatures",
              "fontFeatureSettings",
            ] as const)
              mirror.style[property] = editorStyle[property];
            const width = view.dom.getBoundingClientRect().width / viewScale;
            const config = [
              width,
              document.body.dataset.profile,
              document.body.dataset.cast,
              getComputedStyle(document.documentElement).getPropertyValue(
                "--heading-font",
              ),
              getComputedStyle(document.documentElement).getPropertyValue(
                "--hybrid-font",
              ),
              fontEpoch,
            ].join("|");
            if (config !== geometry) {
              geometry = config;
              cache = new WeakMap();
              mirror.style.width = width + "px";
            }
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
            }[] = [];
            let y = parseFloat(style.paddingTop),
              role = "",
              slice = performance.now();
            for (const [i, block] of index.blocks.entries()) {
              if (destroyed || ticket !== generation || view.state.doc !== doc)
                return;
              const { node, pos } = block,
                kind = node.attrs.kind;
              if (kind === 0) role = "";
              if (kind === 2) role = block.text.toLocaleUpperCase("de");
              const m = await metrics(node, pos, i === 0, index.cast[i].join(", "), ticket);
              y += m.margin;
              m.lines.forEach((line, n) =>
                rows.push({
                  pos: pos + 1 + line.offset,
                  y: Math.round(y + line.y),
                  bottom: y + line.bottom,
                  kind,
                  role,
                  first: n === 0,
                  forced:
                    kind === 0 &&
                    (project.layout?.sceneStartNewPage === true ||
                      node.attrs.extra?.pageBreakBefore === true),
                  id: node.attrs.id,
                  offset: line.offset,
                }),
              );
              y += m.height;
              if (performance.now() - slice > 8) {
                await new Promise((r) => setTimeout(r, 0));
                slice = performance.now();
              }
            }
            if (destroyed || ticket !== generation || view.state.doc !== doc)
              return;
            const decorations: Decoration[] = [],
              breaks: number[] = [],
              continuations: { page: number; role: string }[] = [];
            let count = 1,
              shift = 0,
              lastPos = -1;
            const groups = keepPlan(rows);
            for (const [i, row] of rows.entries()) {
              const limit = count * height + (count - 1) * gap - bottom,
                keepBottom = rows[groups[i]].bottom;
              if (
                !(row.forced && row.first && i > 0) &&
                row.bottom + shift <= limit &&
                (keepBottom + shift <= limit ||
                  keepBottom - row.y > height - top - bottom)
              )
                continue;
              if (row.pos === lastPos) continue;
              const amount = count * (height + gap) + top - (row.y + shift),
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
              if (row.kind === 3 && !row.first)
                continuations.push({ page: count, role: row.role });
              breaks.push(row.pos);
              shift += amount;
              count++;
              lastPos = row.pos;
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
            const planned = continuous ? [] : decorations;
            const previous = key.getState(view.state)?.find() ?? [];
            const positions = new Map(
              previous.map((d) => [d.spec.key, d.from]),
            );
            if (
              previous.length !== planned.length ||
              planned.some((d) => positions.get(d.spec.key) !== d.from)
            )
              view.dispatch(
                view.state.tr.setMeta(key, DecorationSet.create(doc, planned)),
              );
            page.dataset.pages = String(count);
            page.dataset.breaks = JSON.stringify(breaks);
            page.style.minHeight = continuous
              ? ""
              : count * height + (count - 1) * gap + "px";
            const surfaces = [
                ...page.querySelectorAll<HTMLElement>(".page-surface"),
              ],
              numbers = [...page.querySelectorAll<HTMLElement>(".page-number")];
            for (
              let i = 0;
              i < Math.max(surfaces.length, continuous ? 0 : count);
              i++
            ) {
              if (continuous || i >= count) {
                surfaces[i]?.remove();
                numbers[i]?.remove();
                continue;
              }
              if (surfaces[i]) continue;
              const surface = document.createElement("div");
              surface.className = "page-surface";
              surface.setAttribute("aria-hidden", "true");
              surface.style.top = i * (height + gap) + "px";
              surface.style.height = height + "px";
              const n = document.createElement("span");
              n.className = "page-number";
              n.textContent = `${i + 1}.`;
              n.style.top = i * (height + gap) + 12 * mm + "px";
              page.append(surface, n);
            }
            const labelKey = continuous ? "" : JSON.stringify(continuations);
            if (page.dataset.continuations !== labelKey) {
              page
                .querySelectorAll(".page-more,.page-continuation")
                .forEach((n) => n.remove());
              if (!continuous)
                for (const c of continuations) {
                  const more = document.createElement("span");
                  more.className = "page-more";
                  more.textContent = "(MEHR)";
                  more.style.top =
                    c.page * height + (c.page - 1) * gap - bottom + 12 + "px";
                  const label = document.createElement("span");
                  label.className = "page-continuation";
                  label.textContent = c.role + " (FORTS.)";
                  label.style.top = c.page * (height + gap) + top - 20 + "px";
                  more.setAttribute("aria-hidden", "true");
                  label.setAttribute("aria-hidden", "true");
                  page.append(more, label);
                }
              page.dataset.continuations = labelKey;
            }
            extent();
            // Use the CURRENT logical selection at commit, never a saved pixel offset.
            if ((visible || followCaret) && view.hasFocus()) {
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
          const fonts = () => {
            fontEpoch++;
            schedule();
          };
          window.addEventListener("strom-layout", schedule);
          document.fonts.addEventListener("loadingdone", fonts);
          document.fonts.ready.then(schedule);
          schedule();
          return {
            update(v, prev) {
              if (v.state.doc !== prev.doc) schedule();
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
              window.removeEventListener("strom-layout", schedule);
              document.fonts.removeEventListener("loadingdone", fonts);
            },
          };
        },
      }),
    ];
  },
});
