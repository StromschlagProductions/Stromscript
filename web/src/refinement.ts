import { Extension, type Editor } from "@tiptap/core";
import { Plugin } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";
import { get, set } from "idb-keyval";
import { fromEditor, speakers, type Document } from "./model";
import { analyze, words, text } from "./production";
import studio from "../../shared/studio.json" with { type: "json" };
import type { Profile } from "./output";
import { activeEntry, saveView, workspace, activate } from "./workspace";
import { casting, coverDesigner, reports } from "./project";
import { exportFountain } from "./fountain";

const profiles = {
  classic: "CALVARIA Classic",
  compact: "KADAITCHA Compact",
};
export const derived = Extension.create({
  name: "derived",
  addProseMirrorPlugins() {
    return [
      new Plugin({
        props: {
          decorations(state) {
            const doc = fromEditor(state.doc.toJSON()),
              a = analyze(doc);
            const dec: Decoration[] = [];
            let i = 0;
            state.doc.forEach((node, pos) => {
              const index = i++;
              const attrs: Record<string, string> = {};
              if (
                [5, 6, 7].includes(node.attrs.kind) &&
                /^(Atmo|SFX|Musik):/i.test(node.textContent)
              )
                attrs["data-prefixed"] = "true";
              if (node.attrs.kind === 4 && /^\(.*\)$/s.test(node.textContent))
                attrs["data-wrapped"] = "true";
              if (node.attrs.kind === 0) {
                attrs["data-number"] = String(a.sceneNumber[index]);
                attrs["data-cast"] = a.cast[index].join(", ");
                if (node.content.size)
                  dec.push(
                    Decoration.inline(pos + 1, pos + node.nodeSize - 1, {
                      class: "scene-heading-text",
                    }),
                  );
                if (attrs["data-cast"])
                  dec.push(
                    Decoration.widget(
                      pos + node.nodeSize,
                      () => {
                        const box = document.createElement("span");
                        box.className = "scene-cast";
                        box.contentEditable = "false";
                        box.setAttribute("aria-label", "Szenenbesetzung");
                        const legend = document.createElement("span");
                        legend.className = "cast-legend";
                        legend.textContent = "BESETZUNG";
                        const names = document.createElement("span");
                        names.textContent = a.cast[index]
                          .join(", ")
                          .toLocaleUpperCase("de");
                        box.append(legend, names);
                        return box;
                      },
                      {
                        side: 1,
                        key: "cast-" + node.attrs.id + "-" + attrs["data-cast"],
                        ignoreSelection: true,
                        stopEvent: () => true,
                      },
                    ),
                  );
              }
              if (a.takeNumber[index])
                attrs["data-take"] = String(a.takeNumber[index]);
              dec.push(Decoration.node(pos, pos + node.nodeSize, attrs));
            });
            return DecorationSet.create(state.doc, dec);
          },
        },
      }),
    ];
  },
});
export function download(data: BlobPart, name: string, type: string) {
  const url = URL.createObjectURL(new Blob([data], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
export function refine(editor: Editor, persist: () => unknown) {
  let zoom = 150,
    profile: Profile = "classic",
    mode = "pages",
    takePosition = "both",
    cast = true,
    fontBytes: ArrayBuffer | undefined;
  let legacyFonts: { name: string; bytes: ArrayBuffer }[] = [];
  let hybridFontBytes: ArrayBuffer | undefined;
  const tools = document.createElement("div");
  tools.className = "refinement";
  tools.innerHTML = `<strong>STROMSCRIPT <small>0.4.1 DEV</small></strong><div class="quick-tools"></div><select id="profile" aria-label="Layoutprofil"><option value="classic">CALVARIA Classic</option><option value="compact">KADAITCHA Compact</option></select><button id="view-mode" title="Seitenansicht / fortlaufend · Strg+Alt+A">Seiten</button><input id="font-file" type="file" accept=".ttf,.otf" hidden><select id="heading-font" aria-label="Lokale Schrift" hidden><option value="">Courier Prime</option><option value="bohemian">Bohemian Typewriter</option></select>`;
  document.querySelector("header")!.after(tools);
  tools
    .querySelector(".quick-tools")!
    .after(document.querySelector("header label")!);
  document
    .getElementById("kind")
    ?.closest("label")
    ?.childNodes.forEach((n) => {
      if (n.nodeType === Node.TEXT_NODE) n.textContent = "";
    });
  document.querySelector("header strong")?.remove();
  const value = <T extends HTMLElement>(id: string) =>
    document.getElementById(id) as T;
  const quick = tools.querySelector(".quick-tools")!;
  const icons: Record<string, string> = {
    ...studio.icons,
    casting:
      "M8 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M2 21v-3a6 6 0 0 1 12 0v3 M17 4a4 4 0 0 1 0 8 M18 15a5 5 0 0 1 4 6",
    cover: "M4 3h16v18H4z M8 8h8 M8 12h5 M8 17h8",
    reports: "M4 3h16v18H4z M8 17v-4 M12 17V7 M16 17v-7",
  };
  function tool(id: string, title: string, action: () => void) {
    const b = document.createElement("button");
    b.id = id;
    b.title = title;
    b.setAttribute("aria-label", title);
    b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[id.replace("quick-", "")] ?? icons.reports}"/></svg>`;
    b.onclick = action;
    quick.append(b);
    return b;
  }
  for (const [id, title] of [
    ["new", "Neu · Strg+N"],
    ["open", "Öffnen"],
    ["save", "Exportieren · Strg+S"],
    ["undo", "Rückgängig · Strg+Z"],
    ["redo", "Wiederholen · Strg+Umschalt+Z"],
    ["bold", "Fett · Strg+B"],
    ["italic", "Kursiv · Strg+I"],
    ["underline", "Unterstreichen · Strg+U"],
  ])
    tool("quick-" + id, title, () => value(id).click());
  tool("pdf", "PDF exportieren", () => void pdf());
  tool("casting", "Rollen & Casting", () => casting(editor, persist));
  tool("cover", "Titelblatt", () => coverDesigner(persist));
  tool("reports", "Berichte", () => reports(editor, produce));
  tool("quick-focus", "Fokusmodus · F11", () => value("focus").click());
  const imports = document.createElement("details");
  imports.className = "submenu";
  imports.innerHTML =
    '<summary>Importieren</summary><div class="submenu-items"></div>';
  for (const [name, extension] of [
    ["Fade In", ".fadein"],
    ["Fountain", ".fountain"],
    ["Final Draft", ".fdx"],
    ["Klartext", ".txt"],
  ]) {
    const b = document.createElement("button");
    b.textContent = name + " (" + extension + ") …";
    b.onclick = () => {
      const f = document.querySelector<HTMLInputElement>("#file")!;
      f.accept = extension;
      f.click();
    };
    imports.lastElementChild!.append(b);
  }
  imports.onpointerenter = () => (imports.open = true);
  document.querySelector("nav > details")!.append(imports);
  document.getElementById("open")!.addEventListener("pointerdown", () => {
    document.querySelector<HTMLInputElement>("#file")!.accept =
      ".stromscript,.fadein,.fountain,.fdx,.txt";
  });
  const extra = document.createElement("details");
  extra.innerHTML =
    '<summary>Werkzeuge</summary><button id="font-import">Bohemian Typewriter lokal laden …</button><button id="fountain-export">Fountain exportieren …</button><button id="preview">PDF-Vorschau</button><button id="cast-toggle">Szenenbesetzung umschalten</button><button id="cover-toggle">Titelblatt im Editor ein-/ausblenden</button><button id="archive">Lokale Ablage öffnen …</button><label>Take-Nummern <select id="take-position"><option value="both">Beidseitig</option><option value="left">Links</option><option value="right">Rechts</option><option value="hidden">Ausgeblendet</option></select></label>';
  document.querySelector("nav")!.append(extra);
  document
    .querySelectorAll<HTMLDetailsElement>("nav > details")
    .forEach((details) => {
      const menu = document.createElement("div");
      menu.className = "menu-items";
      [...details.children]
        .filter((el) => el.tagName !== "SUMMARY")
        .forEach((el) => menu.append(el));
      details.append(menu);
      details.addEventListener("click", (event) => {
        if ((event.target as Element).closest("button")) details.open = false;
      });
    });
  const zoomControl = document.createElement("label");
  zoomControl.className = "zoom";
  zoomControl.innerHTML =
    '<button id="zoom-out" aria-label="Verkleinern">−</button><input id="zoom" aria-label="Zoom in Prozent" type="number" min="50" max="300" value="150"> % <button id="zoom-in" aria-label="Vergrößern">+</button>';
  document.querySelector("footer")!.append(zoomControl);
  const timeline = document.createElement("span");
  timeline.id = "timeline";
  document.querySelector("footer")!.append(timeline);
  const sidebar = document.querySelector("aside")!;
  document.querySelector("main")!.after(sidebar);
  const panel = document.createElement("div");
  panel.id = "sidebar-tools";
  panel.innerHTML =
    '<details><summary>Format</summary><div id="format-options"></div></details><details><summary>Rollen</summary><div id="role-list"></div></details><details><summary>Schauplätze</summary><div id="location-list"></div></details>';
  sidebar.prepend(panel);
  const collapse = document.createElement("button");
  collapse.id = "sidebar-collapse";
  collapse.textContent = "Format · Rollen · Schauplätze";
  collapse.setAttribute(
    "aria-expanded",
    String(localStorage.getItem("stromscript-sidebar-collapsed") !== "true"),
  );
  sidebar.prepend(collapse);
  function collapsed(value: boolean) {
    sidebar.classList.toggle("tools-collapsed", value);
    collapse.setAttribute("aria-expanded", String(!value));
    localStorage.setItem("stromscript-sidebar-collapsed", String(value));
  }
  collapsed(localStorage.getItem("stromscript-sidebar-collapsed") === "true");
  collapse.onclick = () =>
    collapsed(!sidebar.classList.contains("tools-collapsed"));
  const formats = panel.querySelector("#format-options")!;
  for (const id of studio.uiKinds) {
    const l = document.createElement("label");
    l.textContent = studio.labels[id];
    const i = document.createElement("input");
    i.type = "color";
    i.value = studio.elementColors[id];
    i.onchange = () => {
      const colors = { ...(activeEntry()?.view.colors ?? {}), [id]: i.value };
      document.documentElement.style.setProperty(`--kind-${id}`, i.value);
      settings({ colors });
    };
    l.append(i);
    formats.append(l);
  }
  const h = document.createElement("div");
  h.className = "sidebar-handle";
  h.role = "separator";
  h.tabIndex = 0;
  h.setAttribute("aria-label", "Breite der Szenenleiste");
  sidebar.prepend(h);
  function width(n: number) {
    const w = Math.max(180, Math.min(460, n));
    document.documentElement.style.setProperty("--sidebar-width", w + "px");
    localStorage.setItem("stromscript-sidebar-width", String(w));
  }
  width(Number(localStorage.getItem("stromscript-sidebar-width")) || 240);
  h.onpointerdown = (e) => h.setPointerCapture(e.pointerId);
  h.onpointermove = (e) => {
    if (h.hasPointerCapture(e.pointerId)) width(innerWidth - e.clientX);
  };
  h.onkeydown = (e) => {
    if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
      e.preventDefault();
      width(sidebar.clientWidth + (e.key === "ArrowLeft" ? 10 : -10));
    }
  };
  const split = document.createElement("div");
  split.className = "sidebar-splitter";
  split.role = "separator";
  split.tabIndex = 0;
  split.setAttribute("aria-label", "Höhe der Werkzeugleiste");
  panel.after(split);
  function panelHeight(n: number) {
    const height = Math.max(38, Math.min(400, n));
    panel.style.height = height + "px";
    localStorage.setItem("stromscript-sidebar-height", String(height));
  }
  panelHeight(Number(localStorage.getItem("stromscript-sidebar-height")) || 92);
  split.onpointerdown = (e) => split.setPointerCapture(e.pointerId);
  split.onpointermove = (e) => {
    if (split.hasPointerCapture(e.pointerId)) {
      collapsed(false);
      panelHeight(e.clientY - panel.getBoundingClientRect().top);
    }
  };
  split.onkeydown = (e) => {
    if (["ArrowUp", "ArrowDown"].includes(e.key)) {
      e.preventDefault();
      panelHeight(panel.clientHeight + (e.key === "ArrowDown" ? 10 : -10));
    }
  };
  function settings(extra: Record<string, unknown> = {}) {
    saveView({
      ...activeEntry()?.view,
      zoom,
      profile,
      mode,
      takePosition,
      cast,
      ...extra,
    });
  }
  function apply(save = true) {
    document.body.dataset.profile = profile;
    document.body.dataset.fontMissing = String(
      profile === "compact" && !fontBytes,
    );
    const writable = !(profile === "compact" && !fontBytes);
    if (editor.isEditable !== writable) editor.setEditable(writable, false);
    document.body.dataset.view = mode;
    document.body.dataset.cast = cast ? "visible" : "hidden";
    document.body.dataset.takePosition = takePosition;
    document.documentElement.style.setProperty(
      "--view-zoom",
      String(zoom / 100),
    );
    value<HTMLInputElement>("zoom").value = String(zoom);
    value<HTMLSelectElement>("profile").value = profile;
    value<HTMLSelectElement>("take-position").value = takePosition;
    value("view-mode").textContent =
      mode === "pages" ? "Seiten" : "Fortlaufend";
    if (save) settings();
    window.dispatchEvent(new Event("strom-layout"));
  }
  function loadView() {
    const v = activeEntry()?.view ?? {};
    zoom = Math.max(50, Math.min(300, Number(v.zoom) || 150));
    profile =
      v.profile === "compact"
        ? "compact"
        : v.profile === "hybrid"
          ? "hybrid"
          : "classic";
    if (
      profile === "hybrid" &&
      !value<HTMLSelectElement>("profile").querySelector('[value="hybrid"]')
    ) {
      const o = new Option("Hybrid (Altbestand)", "hybrid");
      o.disabled = true;
      value<HTMLSelectElement>("profile").add(o);
    }
    const legacy =
      v.font !== "" && v.font !== undefined
        ? legacyFonts[Number(v.font)]
        : undefined;
    hybridFontBytes = legacy?.bytes;
    document.documentElement.style.setProperty(
      "--hybrid-font",
      legacy ? `LegacyHeading${Number(v.font)}` : "Courier Prime",
    );
    mode = v.mode ?? "pages";
    cast = v.cast !== false;
    takePosition = v.takePosition ?? "both";
    for (const id of studio.uiKinds)
      document.documentElement.style.setProperty(
        `--kind-${id}`,
        v.colors?.[id] ?? studio.elementColors[id],
      );
    apply(false);
  }
  window.addEventListener("strom-document-changed", loadView);
  value<HTMLSelectElement>("profile").onchange = (e) => {
    const selected = (e.target as HTMLSelectElement).value as Profile;
    if (selected === "compact" && !fontBytes) {
      alert(
        "KADAITCHA benötigt Bohemian Typewriter mit deutschen Umlauten. Bitte die Originalschrift lokal laden.",
      );
      value<HTMLSelectElement>("profile").value = profile;
      return;
    }
    profile = selected;
    takePosition = profile === "compact" ? "left" : "both";
    apply();
  };
  value("view-mode").onclick = () => {
    mode = mode === "pages" ? "continuous" : "pages";
    apply();
    editor.view.focus();
  };
  function changeZoom(n: number) {
    zoom = Math.max(
      50,
      Math.min(300, Math.round(Number.isFinite(n) ? n : 150)),
    );
    apply();
  }
  value<HTMLInputElement>("zoom").onchange = (e) =>
    changeZoom(Number((e.target as HTMLInputElement).value));
  value("zoom-in").onclick = () => changeZoom(zoom + 10);
  value("zoom-out").onclick = () => changeZoom(zoom - 10);
  const fontRequired = document.createElement("div");
  fontRequired.id = "font-required";
  fontRequired.textContent =
    "KADAITCHA benötigt Bohemian Typewriter. Unter Werkzeuge die Originalschrift lokal laden oder CALVARIA Classic wählen.";
  document.querySelector("main")!.prepend(fontRequired);
  document.querySelector("main")!.addEventListener(
    "wheel",
    (e) => {
      if ((e as WheelEvent).ctrlKey) {
        e.preventDefault();
        changeZoom(zoom + ((e as WheelEvent).deltaY < 0 ? 10 : -10));
      }
    },
    { passive: false },
  );
  value<HTMLSelectElement>("take-position").onchange = (e) => {
    takePosition = (e.target as HTMLSelectElement).value;
    apply();
  };
  value("cast-toggle").onclick = () => {
    cast = !cast;
    apply();
  };
  value("font-import").onclick = () =>
    value<HTMLInputElement>("font-file").click();
  async function loadFont(bytes: ArrayBuffer) {
    const { default: fontkit } = await import("@pdf-lib/fontkit");
    const f = (fontkit as any).create(new Uint8Array(bytes));
    if (
      !/bohemian\s*typewriter/i.test(`${f.familyName} ${f.fullName}`) ||
      ![..."ÄÖÜäöüß"].every((c) => f.hasGlyphForCodePoint(c.codePointAt(0)))
    )
      throw Error(
        "Datei ist keine Bohemian Typewriter mit vollständigen deutschen Umlauten.",
      );
    const face = new FontFace("Bohemian Typewriter", bytes);
    await face.load();
    document.fonts.add(face);
    fontBytes = bytes;
    document.documentElement.style.setProperty(
      "--heading-font",
      '"Bohemian Typewriter"',
    );
  }
  value<HTMLInputElement>("font-file").onchange = async (e) => {
    const i = e.target as HTMLInputElement;
    try {
      const file = i.files?.[0];
      if (!file) return;
      if (file.size > 15_000_000) throw Error("Schrift maximal 15 MB.");
      const bytes = await file.arrayBuffer();
      await loadFont(bytes);
      await set("stromscript-bohemian-local", bytes);
      loadView();
      alert("Bohemian Typewriter wurde lokal geprüft und geladen.");
    } catch (e) {
      alert(String(e));
    } finally {
      i.value = "";
    }
  };
  void get("stromscript-local-fonts")
    .then(async (saved) => {
      if (!Array.isArray(saved)) return;
      legacyFonts = saved;
      for (let i = 0; i < saved.length; i++) {
        try {
          const face = new FontFace(`LegacyHeading${i}`, saved[i].bytes);
          await face.load();
          document.fonts.add(face);
        } catch {
          /* Original entry remains available for recovery. */
        }
      }
      loadView();
    })
    .catch(() => {});
  void get("stromscript-bohemian-local")
    .then(async (bytes) => {
      if (bytes) {
        await loadFont(bytes);
        loadView();
      }
    })
    .catch(() => {});
  async function produce(
    d: Document = fromEditor(editor.getJSON()),
    highlight?: string,
  ) {
    const { output } = await import("./output");
    return output(
      d,
      profile,
      profile === "hybrid" ? hybridFontBytes : fontBytes,
      highlight,
      {
        cast,
        takePosition,
        colors: activeEntry()?.view.colors,
      },
    );
  }
  async function pdf() {
    try {
      const r = await produce();
      download(
        r.bytes as unknown as BlobPart,
        "Drehbuch.pdf",
        "application/pdf",
      );
    } catch (e) {
      alert(`Ausgabe fehlgeschlagen: ${String(e)}`);
    }
  }
  value("print").onclick = () => void pdf();
  value("fountain-export").onclick = () =>
    download(
      exportFountain(fromEditor(editor.getJSON())),
      "Drehbuch.fountain",
      "text/plain;charset=utf-8",
    );
  value("preview").onclick = async () => {
    try {
      const r = await produce(),
        d = document.createElement("dialog");
      d.id = "report-dialog";
      const close = document.createElement("button");
      close.textContent = "Schließen";
      close.onclick = () => d.close();
      d.append(close);
      const frame = document.createElement("iframe");
      const url = URL.createObjectURL(
        new Blob([r.bytes as unknown as BlobPart], { type: "application/pdf" }),
      );
      frame.src = url;
      frame.style.cssText = "width:80vw;height:80vh";
      d.append(frame);
      document.body.append(d);
      d.addEventListener("close", () => {
        URL.revokeObjectURL(url);
        d.remove();
      });
      d.showModal();
    } catch (e) {
      alert(String(e));
    }
  };
  value("cover-toggle").onclick = () => {
    document.body.classList.toggle("hide-cover");
    settings({ hideCover: document.body.classList.contains("hide-cover") });
    renderCover();
  };
  value("archive").onclick = () => {
    const closed = Object.values(workspace.documents).filter(
      (d) => !workspace.order.includes(d.id),
    );
    if (!closed.length) {
      alert("Keine geschlossenen Dokumente in der lokalen Ablage.");
      return;
    }
    const dialog = document.createElement("dialog");
    for (const entry of closed) {
      const b = document.createElement("button");
      b.textContent = entry.name;
      b.onclick = () => {
        workspace.order.push(entry.id);
        activate(entry.id);
        dialog.close();
      };
      dialog.append(b);
    }
    const close = document.createElement("button");
    close.textContent = "Schließen";
    close.onclick = () => dialog.close();
    dialog.append(close);
    document.body.append(dialog);
    dialog.addEventListener("close", () => dialog.remove());
    dialog.showModal();
  };
  function renderCover() {
    document.querySelector("#editor-cover")?.remove();
    const cover = fromEditor(editor.getJSON()).project?.cover;
    if (!cover?.enabled || document.body.classList.contains("hide-cover"))
      return;
    const page = document.createElement("div");
    page.id = "editor-cover";
    page.className = "editor-cover";
    page.title = "Titelblatt zum Gestalten öffnen";
    page.onclick = () => coverDesigner(persist);
    for (const item of cover.items) {
      const n = document.createElement("div");
      n.style.cssText = `position:absolute;left:${item.x}mm;top:${item.y}mm;width:${item.width}mm;height:${item.height}mm;font:${item.size ?? 12}pt '${item.font ?? "Courier Prime"}';text-align:${item.align ?? "left"};white-space:pre-wrap`;
      if (item.type === "image") {
        const img = document.createElement("img");
        img.src = item.src ?? "";
        img.style.cssText = "width:100%;height:100%;object-fit:contain";
        n.append(img);
      } else n.textContent = item.text ?? "";
      page.append(n);
    }
    document.querySelector("#paper")!.before(page);
  }
  window.addEventListener("strom-document-changed", () => {
    document.body.classList.toggle(
      "hide-cover",
      !!activeEntry()?.view.hideCover,
    );
    renderCover();
  });
  window.addEventListener("strom-layout", renderCover);
  window.addEventListener("keydown", (e) => {
    if (e.ctrlKey && e.altKey && e.key.toLowerCase() === "a") {
      e.preventDefault();
      value("view-mode").click();
    }
  });
  function refresh() {
    for (const mark of ["bold", "italic", "underline"])
      value("quick-" + mark).setAttribute(
        "aria-pressed",
        String(editor.isActive(mark)),
      );
    const doc = fromEditor(editor.getJSON()),
      a = analyze(doc),
      sel = editor.state.selection;
    let block = 0;
    editor.state.doc.forEach((n, p) => {
      if (p < sel.from) block++;
    });
    block = Math.max(0, block - 1);
    const pages = Number(value("paper").dataset.pages) || 1;
    const breaks: number[] = JSON.parse(value("paper").dataset.breaks ?? "[]");
    const current = 1 + breaks.filter((pos) => pos <= sel.from).length;
    const headings: number[] = [];
    editor.state.doc.forEach((node, pos) => {
      if (node.attrs.kind === 0) headings.push(pos);
    });
    const buttons = [
      ...document.querySelectorAll<HTMLElement>("#scenes button"),
    ];
    headings.forEach((pos, i) => {
      const start = 1 + breaks.filter((at) => at <= pos + 1).length;
      const end =
        i + 1 < headings.length
          ? 1 + breaks.filter((at) => at < headings[i + 1]).length
          : pages;
      if (buttons[i])
        buttons[i].dataset.pages = `S. ${start}–${end} · ${end - start + 1} S.`;
    });
    timeline.textContent = `Seite ${current}/${pages} · Szene ${a.sceneNumber[block] ?? 0}/${a.scenes.length} · Take ${a.takes.filter((t) => t.block <= block).at(-1)?.number ?? 0}/${a.takes.length} · ${doc.blocks.reduce((n, b) => n + words(text(b)), 0)} Wörter`;
    const roleList = value("role-list");
    roleList.replaceChildren();
    for (const name of [
      ...new Set(doc.blocks.filter((b) => b.kind === 2).map(text)),
    ]) {
      const n = document.createElement("div");
      n.textContent = name;
      roleList.append(n);
    }
    const loc = value("location-list");
    loc.replaceChildren();
    for (const s of a.scenes) {
      const n = document.createElement("button");
      n.textContent = s.title;
      n.onclick = () => {
        let index = 0;
        editor.state.doc.forEach((node, pos) => {
          if (index++ === s.index)
            editor
              .chain()
              .focus()
              .setTextSelection(pos + 1)
              .scrollIntoView()
              .run();
        });
      };
      loc.append(n);
    }
  }
  document.querySelector("main")!.addEventListener("strom-pagination", refresh);
  loadView();
  return refresh;
}
