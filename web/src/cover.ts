import { get, update } from "idb-keyval";
import { project, newId, type CoverItem, type CoverData } from "./model";
import { el, button, input, choose, check } from "./dialog";
import { documentModal } from "./document-dialog";
import classic from "../../shared/cover-classic.json" with { type: "json" };
const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v));
const key = "stromscript-cover-templates";
// Form history is temporary and uses the same 100-change horizon as the author
// editor. Item strings (including images) are immutable; do not JSON-copy their
// potentially large bytes into every position/size history checkpoint.
const historyCopy = (data: CoverData): CoverData => ({ ...data, items: data.items.map(item => ({ ...item })) });
const blocks = [
  "Titel",
  "Untertitel",
  "Autor",
  "Buch und Regie",
  "Lektorat",
  "Produktion",
  "Copyright",
  "Versionsstand",
  "Datum",
  "Adresse",
  "Kontaktinformationen",
  "Website",
  "Logo",
  "Covergrafik",
];
/** Optional imported line height; every existing title page keeps 1.2. */
export const coverLineHeight = (item: CoverItem) =>
  typeof item.lineHeight === "number" && item.lineHeight >= 0.5 && item.lineHeight <= 4 ? item.lineHeight : undefined;
export const coverTextStyle = (item: CoverItem) => ({
  fontFamily: ["Helvetica", "Sans Serif"].includes(item.font ?? "")
    ? "Arial"
    : ["Times Roman", "Serif"].includes(item.font ?? "")
      ? "Times New Roman"
      : (item.font ?? "Courier Prime"),
  fontSize: `${item.size ?? 12}pt`,
  fontWeight: item.bold ? "700" : "400",
  fontStyle: item.italic ? "italic" : "normal",
  textDecoration: item.underline ? "underline" : "none",
  color: item.color ?? "#000000",
  textAlign: item.align ?? "left",
  whiteSpace: "pre-wrap",
  lineHeight: String(coverLineHeight(item) ?? 1.2),
  // Tight imported lines may let an accent rise slightly above the box.
  ...(coverLineHeight(item) ? { overflow: "visible" } : {}),
  overflowWrap: "anywhere",
});
function instantiate(source: CoverData): CoverData {
  const copy = clone(source);
  copy.items = copy.items.map((i) => ({ ...i, id: newId() }));
  return copy;
}
export async function coverDesigner(persist: () => unknown) {
  const { dialog: d, scope } = documentModal("Titelblatt-Editor");
  d.classList.add("cover-editor");
  const tools = el("div", d);
  tools.className = "cover-toolbar";
  let cover: CoverData = project.cover
    ? clone(project.cover)
    : instantiate(classic as CoverData);
  let selected: string | undefined = cover.items[0]?.id,
    scale = 60,
    snap = true,
    editing = false;
  let history = [historyCopy(cover)],
    at = 0;
  let templates: Record<string, CoverData> = (await get(key)) ?? {};
  if (!scope.valid()) return;
  try {
    const old = JSON.parse(
      localStorage.getItem("stromscript-cover-template") ?? "null",
    );
    if (Array.isArray(old) && !templates["Altvorlage 0.4"])
      templates["Altvorlage 0.4"] = { enabled: false, items: old };
  } catch {}
  const save = () => {
    if (!scope.valid()) return;
    project.cover = clone(cover);
    void persist();
    window.dispatchEvent(new Event("strom-layout"));
  };
  const commit = () => {
    if (!scope.valid()) return;
    if (JSON.stringify(cover) !== JSON.stringify(history[at])) {
      history = history.slice(0, at + 1);
      history.push(historyCopy(cover));
      if (history.length > 101) history.shift();
      at = history.length - 1;
      save();
    }
    undo.disabled = !at;
    redo.disabled = at + 1 >= history.length;
  };
  const current = () => cover.items.find((i) => i.id === selected);
  check(tools, "Titelblatt im PDF", cover.enabled, (on) => {
    cover.enabled = on;
    commit();
  });
  const add = (item: CoverItem) => {
    if (!scope.valid()) return;
    cover.items.push(item);
    selected = item.id;
    commit();
    render();
  };
  const addText = (name = "Textfeld", text = "Neuer Text") =>
    add({
      id: newId(),
      name,
      type: "text",
      text,
      x: 30,
      y: 55,
      width: 150,
      height: 25,
      size: 18,
      font: "Courier Prime",
      align: "left",
      color: "#000000",
    });
  button(tools, "Textfeld hinzufügen", () => addText());
  let imageName = "Grafik";
  const readers = new Set<FileReader>(), images = new Set<HTMLImageElement>();
  d.addEventListener("close", () => {
    for (const reader of readers) if (reader.readyState === FileReader.LOADING) reader.abort();
    for (const image of images) { image.onload = null; image.src = ""; }
    readers.clear(); images.clear();
  }, { once: true });
  const file = el("input", tools);
  file.type = "file";
  file.accept = "image/png,image/jpeg";
  file.hidden = true;
  file.ariaLabel = "Titelbild einfügen";
  file.onchange = async () => {
    const f = file.files?.[0];
    if (!f || !scope.valid()) return;
    const requestedName = imageName;
    if (f.size > 5_000_000) {
      alert("Bild maximal 5 MB.");
      return;
    }
    const reader = new FileReader();
    readers.add(reader);
    reader.onloadend = () => readers.delete(reader);
    reader.onload = () => {
      if (!scope.valid()) return;
      const im = new Image();
      images.add(im);
      im.onerror = () => images.delete(im);
      im.onload = () => {
        images.delete(im);
        if (!scope.valid()) return;
        add({
          id: newId(),
          name: requestedName,
          type: "image",
          x:
            (210 - Math.min(120, (180 * im.naturalWidth) / im.naturalHeight)) /
            2,
          y: 55,
          width: Math.min(120, (180 * im.naturalWidth) / im.naturalHeight),
          height: Math.min(180, (120 * im.naturalHeight) / im.naturalWidth),
          src: String(reader.result),
          aspectRatio: im.naturalWidth / im.naturalHeight,
        });
      };
      im.src = String(reader.result);
    };
    reader.readAsDataURL(f);
    file.value = "";
  };
  button(tools, "Grafik hinzufügen …", () => {
    imageName = "Grafik";
    file.click();
  });
  const block = choose(
    tools,
    "Baustein",
    blocks.map((n) => [n, n]),
    blocks[0],
    () => {},
  );
  button(tools, "Baustein hinzufügen", () => {
    const n = block.value;
    if (["Logo", "Covergrafik"].includes(n)) {
      imageName = n;
      file.click();
    } else
      addText(n, n === "Datum" ? new Date().toLocaleDateString("de-DE") : n);
  });
  const historyBar = el("div", d);
  historyBar.className = "cover-toolbar";
  const undo = button(historyBar, "Rückgängig", () => {
    if (at) {
      cover = historyCopy(history[--at]);
      selected = cover.items[0]?.id;
      save();
      render();
    }
    undo.disabled = !at;
    redo.disabled = at + 1 >= history.length;
  });
  const redo = button(historyBar, "Wiederholen", () => {
    if (at + 1 < history.length) {
      cover = historyCopy(history[++at]);
      save();
      render();
    }
    undo.disabled = !at;
    redo.disabled = at + 1 >= history.length;
  });
  undo.disabled = redo.disabled = true;
  check(historyBar, "An Hilfslinien einrasten", snap, (on) => (snap = on));
  const zoom = input(
    historyBar,
    "Titelblattzoom",
    String(scale),
    (v) => {
      scale = Math.max(20, Math.min(250, Number(v) || 60));
      drawZoom();
    },
    "number",
  );
  zoom.min = "20";
  zoom.max = "250";
  button(historyBar, "Seite einpassen", () => {
    scale = Math.max(
      20,
      Math.min(
        100,
        Math.floor(
          Math.min(
            (work.clientWidth - 48) / 794,
            (work.clientHeight - 48) / 1123,
          ) * 100,
        ),
      ),
    );
    zoom.value = String(scale);
    drawZoom();
  });
  const body = el("div", d);
  body.className = "cover-editor-body";
  const work = el("div", body);
  work.className = "cover-workspace";
  const host = el("div", work);
  host.className = "cover-sheet-host";
  const canvas = el("div", host);
  canvas.className = "cover-canvas cover-visual-page";
  canvas.ariaLabel = "Titelblattseite";
  const panel = el("div", body);
  panel.className = "cover-properties";
  const list = el("select", panel);
  list.size = 5;
  list.ariaLabel = "Titelblattelemente";
  list.onchange = () => {
    selected = list.value;
    render();
  };
  const inspector = el("div", panel);
  inspector.className = "cover-inspector";
  const templateBar = el("div", d);
  templateBar.className = "cover-toolbar";
  const template = choose(
    templateBar,
    "Titelblattvorlagen",
    ["Fade-In Classic", ...Object.keys(templates)].map((n) => [n, n]),
    "Fade-In Classic",
    () => {},
  );
  const templateName = input(templateBar, "Vorlagenname", "", () => {});
  button(templateBar, "Vorlage speichern", async () => {
    const n = templateName.value.trim();
    if (!n) return;
    const saved = clone(cover);
    await update<Record<string, CoverData>>(key, current => ({ ...current, [n]: saved }));
    if (!scope.valid()) return;
    templates[n] = saved;
    if (![...template.options].some((o) => o.value === n))
      template.add(new Option(n, n));
    template.value = n;
  });
  button(templateBar, "Vorlage laden", () => {
    const source =
      template.value === "Fade-In Classic"
        ? (classic as CoverData)
        : templates[template.value];
    if (!source) return;
    cover = instantiate(source);
    selected = cover.items[0]?.id;
    commit();
    render();
  });
  const guideX = el("div", canvas),
    guideY = el("div", canvas);
  guideX.className = "cover-guide vertical";
  guideY.className = "cover-guide horizontal";
  guideX.hidden = guideY.hidden = true;
  function drawZoom() {
    d.style.setProperty("--cover-zoom", String(scale / 100));
    host.style.width = `${(794 * scale) / 100}px`;
    host.style.height = `${(1123 * scale) / 100}px`;
  }
  function locate(node: HTMLElement, item: CoverItem) {
    Object.assign(node.style, {
      left: `${item.x}mm`,
      top: `${item.y}mm`,
      width: `${item.width}mm`,
      height: `${item.height}mm`,
    });
  }
  function align(operation: string) {
    const i = current();
    if (!i) return;
    if (operation === "horizontal") i.x = (210 - i.width) / 2;
    if (operation === "vertical") i.y = (297 - i.height) / 2;
    if (operation === "left") i.x = 0;
    if (operation === "right") i.x = 210 - i.width;
    commit();
    render();
  }
  function render() {
    canvas.querySelectorAll(".cover-object").forEach((n) => n.remove());
    inspector.replaceChildren();
    list.replaceChildren();
    const checked = d.querySelector<HTMLInputElement>('input[type="checkbox"]');
    if (checked) checked.checked = cover.enabled;
    for (const item of cover.items) {
      const option = new Option(
        item.name ??
          (item.type === "image"
            ? "Grafik"
            : (item.text?.split("\n")[0] ?? "Textfeld")),
        item.id,
      );
      list.add(option);
      option.selected = item.id === selected;
      const node = el("div", canvas);
      node.className =
        "cover-object" + (item.id === selected ? " selected" : "");
      node.dataset.coverId = item.id;
      node.tabIndex = 0;
      node.ariaLabel = item.name ?? item.type;
      locate(node, item);
      const content = el("div", node);
      content.className = "cover-object-content";
      if (item.type === "image") {
        const image = el("img", content);
        image.src = item.src ?? "";
        image.draggable = false;
        image.alt = item.name ?? "Titelblattgrafik";
      } else {
        Object.assign(content.style, coverTextStyle(item));
        content.textContent = item.text ?? "";
        node.ondblclick = (e) => {
          e.stopPropagation();
          selected = item.id;
          editing = true;
          content.contentEditable = "true";
          content.focus();
        };
        content.oninput = () => (item.text = content.textContent ?? "");
        content.addEventListener("strom-flush", () => {
          if (!editing || !scope.valid()) return;
          item.text = content.innerText;
          commit();
        });
        content.onblur = () => {
          if (!editing || !scope.valid()) return;
          editing = false;
          content.contentEditable = "false";
          item.text = content.innerText;
          commit();
          const field =
            inspector.querySelector<HTMLTextAreaElement>("textarea");
          if (field) field.value = item.text;
        };
      }
      for (const corner of ["nw", "ne", "sw", "se"]) {
        const handle = el("span", node);
        handle.className = "cover-handle " + corner;
        handle.dataset.corner = corner;
        handle.ariaLabel = "Größe ändern: " + corner;
      }
      node.onpointerdown = (e) => {
        if (editing || e.button !== 0) return;
        e.preventDefault();
        e.stopPropagation();
        selected = item.id;
        canvas
          .querySelectorAll(".cover-object")
          .forEach((n) =>
            n.classList.toggle(
              "selected",
              (n as HTMLElement).dataset.coverId === selected,
            ),
          );
        list.value = selected;
        renderInspector();
        let moved = false;
        const corner = (e.target as HTMLElement).dataset.corner;
        const start = clone(item),
          sx = e.clientX,
          sy = e.clientY;
        const unit = canvas.getBoundingClientRect().width / 210;
        const im = node.querySelector("img");
        const ratio =
          item.aspectRatio ??
          (im?.naturalWidth && im.naturalHeight
            ? im.naturalWidth / im.naturalHeight
            : item.width / item.height);
        node.setPointerCapture(e.pointerId);
        node.onpointermove = (event) => {
          if (Math.abs(event.clientX - sx) + Math.abs(event.clientY - sy) > 2)
            moved = true;
          const dx = (event.clientX - sx) / unit,
            dy = (event.clientY - sy) / unit;
          if (corner) {
            const left = corner.includes("w"),
              top = corner.includes("n");
            const ax = start.x + (left ? start.width : 0),
              ay = start.y + (top ? start.height : 0);
            let w = Math.max(5, start.width + (left ? -dx : dx)),
              h = Math.max(5, start.height + (top ? -dy : dy));
            const mw = left ? ax : 210 - ax,
              mh = top ? ay : 297 - ay;
            if (item.type === "image") {
              w = Math.min(Math.max(w, h * ratio), mw, mh * ratio);
              h = w / ratio;
            } else {
              w = Math.min(w, mw);
              h = Math.min(h, mh);
            }
            item.width = w;
            item.height = h;
            item.x = ax - (left ? w : 0);
            item.y = ay - (top ? h : 0);
          } else {
            item.x = Math.max(0, Math.min(210 - item.width, start.x + dx));
            item.y = Math.max(0, Math.min(297 - item.height, start.y + dy));
            const nearX = Math.abs(item.x + item.width / 2 - 105) < 2,
              nearY = Math.abs(item.y + item.height / 2 - 148.5) < 2;
            guideX.hidden = !nearX;
            guideY.hidden = !nearY;
            if (snap && nearX) item.x = 105 - item.width / 2;
            if (snap && nearY) item.y = 148.5 - item.height / 2;
          }
          locate(node, item);
        };
        const finish = () => {
          node.onpointermove = null;
          node.onpointerup = null;
          node.onpointercancel = null;
          guideX.hidden = guideY.hidden = true;
          if (moved) {
            commit();
            render();
          }
        };
        node.onpointerup = finish;
        node.onpointercancel = () => {
          Object.assign(item, start);
          finish();
        };
      };
    }
    renderInspector();
  }
  function renderInspector() {
    inspector.replaceChildren();
    const item = current();
    if (!item) return;
    el("h3", inspector, item.name ?? "Ausgewähltes Element");
    button(inspector, "Horizontal auf Seite zentrieren", () =>
      align("horizontal"),
    );
    button(inspector, "Vertikal auf Seite zentrieren", () => align("vertical"));
    const edges = el("div", inspector);
    edges.className = "cover-toolbar";
    button(edges, "Element links", () => align("left"));
    button(edges, "Element rechts", () => align("right"));
    const prop = <K extends keyof CoverItem>(key: K, value: CoverItem[K]) => {
      item[key] = value;
      commit();
      render();
    };
    if (item.type === "text") {
      const text = el("textarea", inspector);
      text.ariaLabel = "Titelblatttext";
      text.value = item.text ?? "";
      text.onchange = () => prop("text", text.value);
      choose(
        inspector,
        "Schriftart",
        ["Courier Prime", "Arial", "Times New Roman"].map((n) => [n, n]),
        item.font ?? "Courier Prime",
        (v) => prop("font", v),
      );
      input(
        inspector,
        "Schriftgröße",
        String(item.size ?? 12),
        (v) => prop("size", Math.max(6, Math.min(96, Number(v) || 12))),
        "number",
      );
      const flags = el("div", inspector);
      flags.className = "cover-toolbar";
      check(flags, "Fett", !!item.bold, (v) => prop("bold", v));
      check(flags, "Kursiv", !!item.italic, (v) => prop("italic", v));
      check(flags, "Unterstrichen", !!item.underline, (v) =>
        prop("underline", v),
      );
      input(
        inspector,
        "Schriftfarbe",
        item.color ?? "#000000",
        (v) => prop("color", v),
        "color",
      );
      choose(
        inspector,
        "Text im Feld",
        [
          ["left", "Links"],
          ["center", "Zentriert"],
          ["right", "Rechts"],
        ],
        item.align ?? "left",
        (v) => prop("align", v as CoverItem["align"]),
      );
    }
    const precision = el("details", inspector);
    el("summary", precision, "Maße als Präzisionsoption");
    for (const [field, label] of [
      ["x", "X (mm)"],
      ["y", "Y (mm)"],
      ["width", "Breite (mm)"],
      ["height", "Höhe (mm)"],
    ] as const)
      input(
        precision,
        label,
        String(Math.round(item[field] * 10) / 10),
        (value) => {
          const n = Math.max(
            field === "x" || field === "y" ? 0 : 1,
            Number(value) || 0,
          );
          const originalRatio = item.aspectRatio ?? item.width / item.height;
          item[field] = n;
          if (
            item.type === "image" &&
            (field === "width" || field === "height")
          ) {
            const ratio = originalRatio;
            if (field === "width") item.height = n / ratio;
            else item.width = n * ratio;
          }
          commit();
          render();
        },
        "number",
      );
    const operations = el("div", inspector);
    operations.className = "cover-toolbar";
    button(operations, "Duplizieren", () =>
      add({
        ...clone(item),
        id: newId(),
        x: Math.min(210 - item.width, item.x + 5),
        y: Math.min(297 - item.height, item.y + 5),
      }),
    );
    button(operations, "Löschen", () => {
      cover.items = cover.items.filter((v) => v.id !== item.id);
      selected = cover.items[0]?.id;
      commit();
      render();
    });
    for (const [label, front] of [
      ["In den Vordergrund", true],
      ["In den Hintergrund", false],
    ] as const)
      button(inspector, label, () => {
        cover.items = cover.items.filter((v) => v.id !== item.id);
        if (front) cover.items.push(item);
        else cover.items.unshift(item);
        commit();
        render();
      });
  }
  canvas.onpointerdown = (e) => {
    if (e.target === canvas) {
      selected = undefined;
      render();
    }
  };
  d.addEventListener("keydown", (e) => {
    const target = e.target as HTMLElement;
    if (target.isContentEditable) return;
    if (
      e.ctrlKey &&
      e.key.toLowerCase() === "z" &&
      !target.matches("input,textarea")
    ) {
      e.preventDefault();
      (e.shiftKey ? redo : undo).click();
    }
  });
  drawZoom();
  render();
}
