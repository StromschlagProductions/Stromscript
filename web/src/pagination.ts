import { keepThrough } from "./pagination-rules";
import { project } from "./model";
import studio from "../../shared/studio.json" with { type: "json" };
import { Extension } from "@tiptap/core";
import { Plugin, PluginKey } from "@tiptap/pm/state";
import { Decoration, DecorationSet, type EditorView } from "@tiptap/pm/view";
const key = new PluginKey<DecorationSet>("editablePages");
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
              (tr.docChanged
                ? DecorationSet.empty
                : old.map(tr.mapping, tr.doc))
            );
          },
        },
        props: { decorations: (state) => key.getState(state) },
        view(view) {
          let frame = 0,
            measuring = false,
            lastWidth = 0;
          function schedule() {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(() => measure(view));
          }
          function measure(view: EditorView) {
            if (measuring) return;
            const focused = document.activeElement as HTMLElement | null;
            const externalFocus =
              focused &&
              focused !== document.body &&
              !view.dom.contains(focused);
            measuring = true;
            view.dispatch(view.state.tr.setMeta(key, DecorationSet.empty));
            const page = document.querySelector<HTMLElement>("#paper")!,
              main = document.querySelector("main")!;
            // CSS zoom can round font metrics differently between browsers.
            // Measure the canonical page at 100%; restore the view before paint.
            const previousTransform = page.style.transform;
            const scrollTop = main.scrollTop,
              scrollLeft = main.scrollLeft;
            page.style.transform = "none";
            page
              .querySelectorAll(
                ".page-number,.page-surface,.page-more,.page-continuation",
              )
              .forEach((n) => n.remove());
            page.style.minHeight = "";
            const continuous = document.body.dataset.view === "continuous";
            const zoom = 1;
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
            const rect = page.getBoundingClientRect();
            const rows: {
              pos: number;
              y: number;
              bottom: number;
              kind: number;
              role: string;
              rect: DOMRect;
              first: boolean;
              forced: boolean;
            }[] = [];
            let role = "";
            view.state.doc.forEach((node, pos) => {
              if (node.attrs.kind === 0) role = "";
              if (node.attrs.kind === 2)
                role = node.textContent.toLocaleUpperCase("de");
              const el = view.nodeDOM(pos) as HTMLElement;
              if (!el) return;
              const range = document.createRange();
              range.selectNodeContents(el);
              const blockRect = el.getBoundingClientRect();
              const next = el.nextElementSibling;
              const castRect =
                node.attrs.kind === 0 && next?.classList.contains("scene-cast")
                  ? next.getBoundingClientRect()
                  : null;
              const rects = (
                node.attrs.kind === 0
                  ? [
                      new DOMRect(
                        blockRect.left,
                        blockRect.top,
                        blockRect.width,
                        (castRect?.bottom ?? blockRect.bottom) - blockRect.top,
                      ),
                    ]
                  : [...range.getClientRects()]
              ).filter((r) => r.width > 0 && r.height > 0);
              const unique = new Map<number, DOMRect>();
              for (const r of rects) {
                const y = Math.round((r.top - rect.top) / zoom);
                if (!unique.has(y)) unique.set(y, r);
              }
              if (!unique.size)
                unique.set(
                  Math.round(
                    (el.getBoundingClientRect().top - rect.top) / zoom,
                  ),
                  el.getBoundingClientRect(),
                );
              let index = 0;
              for (const [y, r] of unique) {
                rows.push({
                  pos: pos + 1,
                  y,
                  bottom: (r.bottom - rect.top) / zoom,
                  kind: node.attrs.kind,
                  role,
                  rect: r,
                  first: index++ === 0,
                  forced:
                    node.attrs.kind === 0 &&
                    (project.layout?.sceneStartNewPage === true ||
                      node.attrs.extra?.pageBreakBefore === true),
                });
              }
            });
            const decorations: Decoration[] = [];
            const continuations: { page: number; role: string }[] = [];
            const breaks: number[] = [];
            let count = 1,
              shift = 0,
              lastPos = -1;
            for (const [rowIndex, row] of rows.entries()) {
              const limit = count * height + (count - 1) * gap - bottom;
              const keepBottom = rows[keepThrough(rows, rowIndex)].bottom;
              if (
                !(row.forced && row.first && rowIndex > 0) &&
                row.bottom + shift <= limit &&
                (keepBottom + shift <= limit ||
                  keepBottom - row.y > height - top - bottom)
              )
                continue;
              if (!row.first) {
                const r = row.rect;
                const found = view.posAtCoords({
                  left: r.left + Math.min(1, r.width / 2),
                  top: r.top + r.height / 2,
                });
                if (found) row.pos = found.pos;
              }
              if (row.pos === lastPos) continue;
              const amount = count * (height + gap) + top - (row.y + shift);
              const continuation = row.kind === 3 && !row.first;
              const widgetPos = row.first ? row.pos - 1 : row.pos;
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
                  { side: -1, key: `page-${count}-${row.pos}` },
                ),
              );
              if (continuation)
                continuations.push({ page: count, role: row.role });
              breaks.push(row.pos);
              shift += amount;
              count++;
              lastPos = row.pos;
            }
            view.dispatch(
              view.state.tr.setMeta(
                key,
                DecorationSet.create(
                  view.state.doc,
                  continuous ? [] : decorations,
                ),
              ),
            );
            page.dataset.pages = String(count);
            page.dataset.breaks = JSON.stringify(breaks);
            page.style.minHeight = continuous
              ? ""
              : count * height + (count - 1) * gap + "px";
            for (let i = 0; !continuous && i < count; i++) {
              const surface = document.createElement("div");
              surface.className = "page-surface";
              surface.setAttribute("aria-hidden", "true");
              surface.style.top = i * (height + gap) + "px";
              surface.style.height = height + "px";
              page.append(surface);
              const n = document.createElement("span");
              n.className = "page-number";
              n.textContent = `${i + 1}.`;
              n.style.top = i * (height + gap) + 12 * mm + "px";
              page.append(n);
            }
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
            page.style.transform = previousTransform;
            const viewZoom =
              Number(
                getComputedStyle(document.documentElement).getPropertyValue(
                  "--view-zoom",
                ),
              ) || 1;
            document.querySelector<HTMLElement>("#script-frame")!.style.height =
              page.offsetHeight * viewZoom + "px";
            main.scrollTop = scrollTop;
            main.scrollLeft = scrollLeft;
            measuring = false;
            // WebKit can move focus while a decoration update restores the DOM selection.
            if (
              externalFocus &&
              focused.isConnected &&
              document.activeElement !== focused
            )
              focused.focus({ preventScroll: true });
            main.dispatchEvent(new Event("strom-pagination"));
          }
          const resize = new ResizeObserver(() => {
            const w = document.querySelector("main")!.clientWidth;
            if (w !== lastWidth) {
              lastWidth = w;
              schedule();
            }
          });
          resize.observe(document.querySelector("main")!);
          window.addEventListener("strom-layout", schedule);
          document.fonts.ready.then(schedule);
          schedule();
          return {
            update(v, prev) {
              if (!v.state.doc.eq(prev.doc)) schedule();
            },
            destroy() {
              cancelAnimationFrame(frame);
              resize.disconnect();
              window.removeEventListener("strom-layout", schedule);
            },
          };
        },
      }),
    ];
  },
});
