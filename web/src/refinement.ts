import { initializePageOverview } from "./page-overview";
import { ZoomAnchor } from "./zoom-anchor";
import { registerOriginalFont, removeOriginalFont, captureOutputFonts } from "./original-fonts";
import { distributeToolbarCommands } from "./toolbar-menus";
import { outputFilename } from "./output-filename";
import { nearestZoom, adjacentZoom, zoomValues } from "./script-zoom";
import { FontSlot } from "./font-slot";
import { bindDocumentDialog } from "./document-dialog";
import { generateOutput, outputTask, disposeOutput, OutputCancelled } from "./output-host";
import { scriptIndex } from "./script-index";
import { lowerBound, upperBound } from "./ordered-index";
import toolbar from "../../shared/toolbar.json" with { type: "json" };
import { isNative, nativeExport } from "./native-bridge";
import { coverTextStyle } from "./cover";
import {alignCoverBaseline} from './cover-baseline';
import { initializeUiScale } from "./ui-scale";
import { Extension, type Editor } from "@tiptap/core";
import { Plugin, PluginKey } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";
import { get, set } from "idb-keyval";
import { fromEditor, speakers, project, type Document } from "./model";
import { analyze, words, text } from "./production";
import studio from "../../shared/studio.json" with { type: "json" };
import type { Profile } from "./output";
import { operationIntent, acceptsIntent, activeEntry, saveView, currentView, updateAuthorLayout, workspace, activate, recentEntries, reopenEntry } from "./workspace";
import { coverDesigner, reports, locations } from "./project";
import { exportFountain } from "./fountain";
import { filterActive, excerptPlan, describe as describeFilter } from "./role-solo";

const profiles = {
  classic: "CALVARIA Classic",
  compact: "KADAITCHA Compact",
};
const derivedKey = new PluginKey<DecorationSet>("derivedScript");
export const derived = Extension.create({
  name: "derived",
  addProseMirrorPlugins() {
    return [
      new Plugin<DecorationSet>({
        state: {
          init: (_, state) => build(state.doc),
          apply(tr, old, previous) {
            if (!tr.docChanged) return old;
            let inlineDialogue = tr.doc.childCount === previous.doc.childCount;
            for (const map of tr.mapping.maps)
              map.forEach((a, b, c, d) => {
                const before = previous.doc
                    .resolve(Math.min(a, previous.doc.content.size))
                    .index(0),
                  after = tr.doc
                    .resolve(Math.min(c, tr.doc.content.size))
                    .index(0);
                if (
                  previous.doc.maybeChild(before)?.attrs.kind !== 3 ||
                  tr.doc.maybeChild(after)?.attrs.kind !== 3 ||
                  previous.doc
                    .resolve(Math.min(b, previous.doc.content.size))
                    .index(0) !== before ||
                  tr.doc.resolve(Math.min(d, tr.doc.content.size)).index(0) !==
                    after
                )
                  inlineDialogue = false;
              });
            return inlineDialogue ? old.map(tr.mapping, tr.doc) : build(tr.doc);
          },
        },
        props: { decorations: (state) => derivedKey.getState(state) },
        key: derivedKey,
      }),
    ];
    function build(doc: import("@tiptap/pm/model").Node) {
      const a = scriptIndex(doc);
      const dec: Decoration[] = [];
      let i = 0;
      doc.forEach((node, pos) => {
        const index = i++;
        const attrs: Record<string, string> = {};
        if (
          [5, 6, 7].includes(node.attrs.kind) &&
          /^(Atmo|SFX|Musik):/i.test(node.textContent)
        )
          attrs["data-prefixed"] = "true";
        if (node.attrs.kind === 4 && /^\(.*\)$/s.test(node.textContent))
          attrs["data-wrapped"] = "true";
        if (node.attrs.kind === 4) {
          if (!node.content.size) {
            attrs["data-empty-parens"] = "true";
            for (const side of [-1, 1])
              dec.push(
                Decoration.widget(
                  pos + 1,
                  () => {
                    const bracket = document.createElement("span");
                    bracket.className = "direction-bracket";
                    bracket.textContent = side < 0 ? "(" : ")";
                    bracket.contentEditable = "false";
                    bracket.setAttribute("aria-hidden", "true");
                    return bracket;
                  },
                  {
                    side,
                    key: `direction-${node.attrs.id}-${side}`,
                    ignoreSelection: true,
                  },
                ),
              );
          }
          if (node.textContent.trimStart().startsWith("("))
            attrs["data-open-paren"] = "true";
          if (node.textContent.trimEnd().endsWith(")"))
            attrs["data-close-paren"] = "true";
        }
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
                  const legend = document.createElement("strong");
                  legend.className = "cast-legend";
                  legend.textContent = studio.castStyle.label + " ";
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
        if (Object.keys(attrs).length)
          dec.push(Decoration.node(pos, pos + node.nodeSize, attrs));
      });
      return DecorationSet.create(doc, dec);
    }
  },
});
export function download(data: BlobPart, name: string, type: string) {
  if (isNative) {
    return nativeExport(data, name).catch((e) =>
      alert(`Speichern fehlgeschlagen: ${(e as Error).message ?? e}`),
    );
  }
  const url = URL.createObjectURL(new Blob([data], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
export function refine(editor: Editor, persist: () => unknown) {
  editor.on("destroy", disposeOutput);
  let zoomAnchor: ZoomAnchor | undefined;
  initializeUiScale();
  let zoom = 150,
    profile: Profile = "classic",
    mode = "pages",
    takePosition = "both",
    cast = true,
    fontBytes: ArrayBuffer | undefined;
  let legacyFonts: { name: string; bytes: ArrayBuffer }[] = [];
  let hybridFontBytes: ArrayBuffer | undefined;
  let nativeLegacyAlias:string|undefined;
  const tools = document.createElement("div");
  tools.className = "refinement";
  tools.innerHTML = `<div class="quick-tools"></div><select id="profile" aria-label="Layoutprofil"><option value="classic">CALVARIA Classic</option><option value="compact">KADAITCHA Compact</option></select><button id="view-mode" aria-label="Seitenansicht" aria-pressed="true" title="Seitenansicht · Strg+Alt+A"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 2h14v8H5z M5 14h14v8H5z M8 5h8 M8 18h8"/></svg></button><input id="font-file" type="file" accept=".ttf,.otf" hidden><select id="heading-font" aria-label="Lokale Schrift" hidden><option value="">Courier Prime</option><option value="bohemian">Bohemian Typewriter</option></select>`;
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
  value("kind").setAttribute("aria-label", "Skriptformat");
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
    ["save", "Speichern · Strg+S"],
    ["undo", "Rückgängig · Strg+Z"],
    ["redo", "Wiederholen · Strg+Umschalt+Z"],
    ["bold", "Fett · Strg+B"],
    ["italic", "Kursiv · Strg+I"],
    ["underline", "Unterstreichen · Strg+U"],
  ])
    tool("quick-" + id, title, () => value(id).click());
  tool("pdf", "PDF exportieren", () => void pdf());
  // I26: Das Figur-Symbol öffnet den Reiter „Rollen“ (Solo/Mute); die Besetzung
  // selbst bleibt unverändert und ist dort sowie über die linke Navigation erreichbar.
  tool("casting", "Rollenreiter – Solo/Mute oder Hervorheben", () => window.dispatchEvent(new Event("strom-open-roles")));
  tool("cover", "Titelblatt", () => coverDesigner(persist));
  const openReports = (initialReport?: string, host?: HTMLElement) => {
    if (!host) { window.dispatchEvent(new Event("strom-open-reports")); return; }
    const settings = outputSettings();
    reports(editor, (doc, highlight) => produce(doc, highlight, settings), initialReport, host);
  };
  const overviewButton = tool("page-overview-toggle", "Seitenübersicht", () => {});
  overviewButton.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 2h7v8H3z M14 2h7v8h-7z M3 14h7v8H3z M14 14h7v8h-7z"/></svg>';
  overviewButton.setAttribute("aria-pressed", "false");
  tool("quick-focus", "Fokusmodus · F11", () => value("focus").click());
  const alignmentIcons = {
    left: "M3 5h18 M3 10h11 M3 15h18 M3 20h11",
    center: "M3 5h18 M7 10h10 M3 15h18 M7 20h10",
    right: "M3 5h18 M10 10h11 M3 15h18 M10 20h11",
    justify: "M3 5h18 M3 10h18 M3 15h18 M3 20h18",
    default: "M3 5h18 M3 10h11 M3 15h18 M3 20h11 M17 18l3 2-3 2",
  };
  for (const [alignment, label] of Object.entries({
    left: "Linksbündig",
    center: "Zentriert",
    right: "Rechtsbündig",
    justify: "Blocksatz",
    default: "Profilausrichtung wiederherstellen",
  })) {
    icons["align-" + alignment] =
      alignmentIcons[alignment as keyof typeof alignmentIcons];
    tool("quick-align-" + alignment, label, () => {
      const tr = editor.state.tr;
      const { from, to } = editor.state.selection;
      editor.state.doc.nodesBetween(from, to, (node, pos) => {
        if (node.type.name !== "paragraph") return;
        const extra = { ...node.attrs.extra };
        if (alignment === "default") delete extra.alignment;
        else extra.alignment = alignment;
        tr.setNodeMarkup(pos, undefined, { ...node.attrs, extra });
      });
      editor.view.dispatch(tr);
      editor.view.focus();
    });
  }
  tool("quick-search", "Suchen · Strg+F", () => {
    const query = prompt("Suchen");
    if (!query) return;
    const start = editor.state.selection.to;
    let found = -1;
    editor.state.doc.descendants((node, pos) => {
      if (!node.isText || found >= 0) return;
      const at = node
        .text!.toLocaleLowerCase("de")
        .indexOf(query.toLocaleLowerCase("de"), Math.max(0, start - pos));
      if (at >= 0) found = pos + at;
    });
    if (found >= 0)
      editor
        .chain()
        .focus()
        .setTextSelection({ from: found, to: found + query.length })
        .scrollIntoView()
        .run();
    else alert("Kein weiterer Treffer.");
  });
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
    '<summary>Werkzeuge</summary><button id="font-import">Bohemian Typewriter lokal laden …</button><button id="fountain-export">Fountain exportieren …</button><button id="preview">PDF-Vorschau</button><button id="cast-toggle">Szenenbesetzung umschalten</button><button id="cover-toggle">Titelblatt im Editor ein-/ausblenden</button><button id="archive">Lokale Ablage öffnen …</button><button id="locations">Schauplätze …</button><button id="format-colors">Formatfarben …</button><label>Take-Nummern <select id="take-position"><option value="both">Beidseitig</option><option value="left">Links</option><option value="right">Rechts</option><option value="hidden">Ausgeblendet</option></select></label>';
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
  const runtimeComparison = document.createElement("button");
  runtimeComparison.id = "runtime-model-comparison";
  runtimeComparison.textContent = "Spielzeitmodelle vergleichen …";
  runtimeComparison.onclick = () => { void import("./runtime-comparison").then(module => module.openRuntimeComparison(editor)); };
  extra.querySelector(".menu-items")!.append(runtimeComparison);
  value("locations").onclick = () => locations(editor);
  value("format-colors").onclick = () => {
    const dialog = document.createElement("dialog");
    const scope = bindDocumentDialog(dialog);
    dialog.className = "project-dialog";
    dialog.innerHTML = "<h2>Formatfarben</h2>";
    for (const id of studio.uiKinds.filter((id) => id !== 2)) {
      const label = document.createElement("label");
      label.textContent = studio.labels[id];
      const color = document.createElement("input");
      color.type = "color";
      color.value =
        project.layout?.colors?.[id] ??
        studio.elementColors[id];
      color.onchange = () => {
        if (!scope.valid()) return;
        const colors = {
          ...project.layout?.colors,
          [id]: color.value,
        };
        updateAuthorLayout({ colors });
      };
      label.append(color);
      dialog.append(label);
    }
    const close = document.createElement("button");
    close.textContent = "Schließen";
    close.onclick = () => dialog.close();
    dialog.append(close);
    dialog.onclose = () => dialog.remove();
    document.body.append(dialog);
    dialog.showModal();
  };
  const zoomControl = document.createElement("label");
  zoomControl.className = "zoom";
  zoomControl.innerHTML = `<select id="zoom" aria-label="Skriptzoom" title="Skriptzoom">${zoomValues.map((n) => `<option value="${n}">${n} %</option>`).join("")}</select>`;
  tools.insertBefore(zoomControl, tools.querySelector(".toolbar-brand"));
  const commands = document.createElement("div");
  commands.className = "toolbar-commands";
  const direct = new Set([
    "pdf",
    "cover",
    "casting",
    "reports",
    "kind",
    "profile",
    "view-mode",
    "zoom",
  ]);
  const groups = toolbar.groups.map((group) =>
    group
      .filter((id) => id !== "reports" && !toolbar.webOmissions.includes(id))
      .map((id) => (direct.has(id) ? id : "quick-" + id)),
  );
  for (const [i, ids] of groups.entries()) {
    const group = document.createElement("div");
    group.className = "toolbar-group";
    group.dataset.group = String(i + 1);
    for (const id of ids) {
      const el = value(id);
      group.append(id === "kind" || id === "zoom" ? el.closest("label")! : el);
    }
    commands.append(group);
  }
  zoomControl.after(overviewButton);
  tools.prepend(commands);
  quick.remove();
  distributeToolbarCommands();
  const timeline = document.createElement("span");
  timeline.id = "timeline";
  document.querySelector("footer")!.append(timeline);
  const sidebar = document.querySelector("aside")!;
  document.querySelector("main")!.after(sidebar);
  function settings(extra: Record<string, unknown> = {}) {
    saveView({
      ...activeEntry()?.view,
      zoom,
      mode,
      ...extra,
    });
  }
  function apply(save = true) {
    document.body.dataset.profile = profile;
    const geometry =
      studio.profiles[profile === "compact" ? 1 : profile === "hybrid" ? 2 : 0];
    value("paper").style.paddingBottom = geometry.bottom + "mm";
    document.body.dataset.fontMissing = "false";
    editor.setEditable(!!activeEntry(), false);
    document.body.dataset.view = mode;
    document.body.dataset.cast = cast ? "visible" : "hidden";
    document.body.dataset.takePosition = takePosition;
    document.documentElement.style.setProperty(
      "--view-zoom",
      String(zoom / 100),
    );
    value<HTMLSelectElement>("zoom").value = String(zoom);
    value<HTMLSelectElement>("profile").value = profile;
    value<HTMLSelectElement>("take-position").value = takePosition;
    const viewMode = value("view-mode");
    const label = mode === "pages" ? "Seitenansicht" : "Fortlaufende Ansicht";
    viewMode.setAttribute("aria-label", label);
    viewMode.setAttribute("aria-pressed", String(mode === "pages"));
    viewMode.title = label + " · Strg+Alt+A";
    viewMode.dataset.mode = mode;
    if (save) settings();
    window.dispatchEvent(new Event("strom-layout"));
  }
  let authorViewStamp = "";
  let observedAuthorLayout: unknown, observedAuthorStamp = "";
  const authorStamp = () => {
    const layout = editor.state.doc.attrs.native?.project?.layout;
    if (layout !== observedAuthorLayout) {
      observedAuthorLayout = layout;
      observedAuthorStamp = JSON.stringify([layout?.profile, layout?.font, layout?.colors, layout?.takePosition, layout?.cast]);
    }
    return observedAuthorStamp;
  };
  function loadView() {
    const v = currentView();
    authorViewStamp = authorStamp();
    // Device preference takes precedence over historic per-document view values.
    let saved: string | null = null;
    try {
      saved = localStorage.getItem("strom-script-zoom");
    } catch {
      /* restricted storage */
    }
    zoom = nearestZoom(saved ?? v.zoom ?? 150);
    if (activeEntry()) {
      try {
        localStorage.setItem("strom-script-zoom", String(zoom));
      } catch {
        /* view still usable */
      }
    }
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
    const alias=legacy?`LegacyHeading${Number(v.font)}`:undefined;
    if(nativeLegacyAlias&&nativeLegacyAlias!==alias)removeOriginalFont(nativeLegacyAlias);
    nativeLegacyAlias=alias;
    if(legacy)registerOriginalFont(alias!,legacy.bytes);
    document.documentElement.style.setProperty(
      "--hybrid-font",
      legacy ? `LegacyHeading${Number(v.font)}` : "Courier Prime",
    );
    mode = v.mode === "continuous" ? "continuous" : "pages";
    cast = v.cast !== false;
    takePosition = ["both", "left", "right", "hidden"].includes(String(v.takePosition)) ? String(v.takePosition) : "both";
    for (const id of studio.uiKinds)
      document.documentElement.style.setProperty(
        `--kind-${id}`,
        project.layout?.colors?.[id] ??
          studio.elementColors[id],
      );
    apply(false);
    zoomAnchor?.finish();
  }
  window.addEventListener("strom-document-changed", () => { loadView(); zoomAnchor?.activate(); });
  value<HTMLSelectElement>("profile").onchange = (e) => {
    const selected = (e.target as HTMLSelectElement).value as Profile;
    updateAuthorLayout({ profile: selected, takePosition: selected === "compact" ? "left" : "both" });
  };
  value("view-mode").onclick = () => {
    mode = mode === "pages" ? "continuous" : "pages";
    apply();
    editor.view.focus();
  };
  zoomAnchor = new ZoomAnchor(editor.view, document.querySelector("main")!, () => {
    const intent = operationIntent();
    return intent ? () => acceptsIntent(intent) : undefined;
  }, () => zoom);
  editor.on("destroy", () => zoomAnchor?.dispose());
  function changeZoom(n: number) {
    const next = nearestZoom(n);
    if (next === zoom) return;
    zoomAnchor!.begin();
    zoom = next;
    try {
      localStorage.setItem("strom-script-zoom", String(zoom));
    } catch {
      /* view still usable */
    }
    apply(false);
    zoomAnchor!.finish();
    settings();
  }
  value<HTMLSelectElement>("zoom").onchange = (e) =>
    changeZoom(Number((e.target as HTMLSelectElement).value));
  document.querySelector("main")!.addEventListener(
    "wheel",
    (e) => {
      if ((e as WheelEvent).ctrlKey) {
        e.preventDefault();
        changeZoom(adjacentZoom(zoom, (e as WheelEvent).deltaY < 0 ? 1 : -1));
      }
    },
    { passive: false },
  );
  value<HTMLSelectElement>("take-position").onchange = (e) => {
    updateAuthorLayout({ takePosition: (e.target as HTMLSelectElement).value });
  };
  value("cast-toggle").onclick = () => {
    updateAuthorLayout({ cast: !cast });
  };
  value("font-import").onclick = () =>
    value<HTMLInputElement>("font-file").click();
  const bohemian = new FontSlot("Bohemian Typewriter");
  editor.on("destroy", () => bohemian.dispose());
  let fontWrites = Promise.resolve();
  async function loadFont(bytes: ArrayBuffer, ticket: number) {
    const face = await bohemian.replace(ticket, bytes, async () => {
      const { default: fontkit } = await import("@pdf-lib/fontkit");
      const f = (fontkit as any).create(new Uint8Array(bytes));
      if (
        !/bohemian\s*typewriter/i.test(`${f.familyName} ${f.fullName}`) ||
        ![..."ÄÖÜäöüß"].every((c) => f.hasGlyphForCodePoint(c.codePointAt(0)))
      )
        throw Error(
          "Datei ist keine Bohemian Typewriter mit vollständigen deutschen Umlauten.",
        );
    });
    if (!face) return;
    fontBytes = bytes;
    document.documentElement.style.setProperty(
      "--heading-font",
      '"Bohemian Typewriter"',
    );
    return face;
  }
  value<HTMLInputElement>("font-file").onchange = async (e) => {
    const i = e.target as HTMLInputElement;
    try {
      const file = i.files?.[0];
      if (!file) return;
      const ticket = bohemian.reserve();
      if (file.size > 15_000_000) throw Error("Schrift maximal 15 MB.");
      const bytes = await file.arrayBuffer();
      const face = await loadFont(bytes, ticket);
      if (!face) return;
      const write = fontWrites.then(async () => {
        if (bohemian.current === face) await set("stromscript-bohemian-local", bytes);
      });
      fontWrites = write.catch(() => {});
      await write;
      if (bohemian.current !== face) return;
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
  // Reserve before IndexedDB returns: a slow startup read cannot supersede a
  // font the author deliberately selected in the meantime.
  const restoreFontTicket = bohemian.reserve();
  void get("stromscript-bohemian-local")
    .then(async (bytes) => {
      if (bytes) {
        if (await loadFont(bytes, restoreFontTicket)) loadView();
      }
    })
    .catch(() => {});
  function outputSettings() {
    return { profile, font: profile === "hybrid" ? hybridFontBytes : fontBytes,
      options: { cast, takePosition, colors: { ...project.layout?.colors } } };
  }
  function outputRequest(
    d: Document = fromEditor(editor.getJSON()),
    highlight?: string,
    settings = outputSettings(),
  ) {
    // Capture text AND all output options before the first asynchronous boundary.
    return {
      document: d, ...settings, options:{...settings.options,originalFonts:captureOutputFonts(d)},highlight,
    };
  }
  const produce = (d: Document, highlight: string | undefined, settings: ReturnType<typeof outputSettings>) =>
    generateOutput(outputRequest(d, highlight, settings));

  /** I26: Mit aktivem Solo/Mute fragt der Export, was ins PDF soll.
   * Voreingestellt ist das komplette Skript. */
  function askExcerpt(): Promise<"full" | "excerpt" | undefined> {
    return new Promise(resolve => {
      const dialog = document.createElement("dialog");
      dialog.id = "solo-pdf-dialog"; dialog.className = "project-dialog";
      const title = document.createElement("h2"); title.textContent = "PDF exportieren";
      const text = document.createElement("p");
      text.textContent = `Im Skript ist ein Filter aktiv (${describeFilter()?.text ?? ""}). Was soll ins PDF?`;
      const row = document.createElement("div"); row.className = "solo-pdf-buttons";
      let result: "full" | "excerpt" | undefined;
      const add = (label: string, value: "full" | "excerpt" | undefined) => {
        const b = document.createElement("button"); b.type = "button"; b.textContent = label;
        b.onclick = () => { result = value; dialog.close(); };
        row.append(b); return b;
      };
      const full = add("Komplettes Skript", "full");
      add("Nur die gefilterte Ansicht", "excerpt");
      add("Abbrechen", undefined);
      dialog.append(title, text, row);
      dialog.onclose = () => { dialog.remove(); resolve(result); };
      document.body.append(dialog);
      dialog.showModal();
      full.focus();
    });
  }
  async function pdf() {
    try {
      let excerpt: ReturnType<typeof excerptPlan>;
      if (filterActive()) {
        const choice = await askExcerpt();
        if (!choice) return;
        if (choice === "excerpt") excerpt = excerptPlan(editor.state.doc);
      }
      const request: import("./output-host").OutputRequest = outputRequest(), filename = outputFilename(activeEntry()?.name, "pdf", excerpt ? "Auszug" : undefined);
      if (excerpt) request.options = { ...request.options, excerpt };
      await outputTask(async () => {
        const r = await generateOutput(request);
        await download(r.bytes as unknown as BlobPart, filename, "application/pdf");
      });
    } catch (e) {
      if (!(e instanceof OutputCancelled)) alert(`Ausgabe fehlgeschlagen: ${String(e)}`);
    }
  }
  value("print").onclick = () => void pdf();
  value("fountain-export").onclick = () =>
    download(
      exportFountain(fromEditor(editor.getJSON())),
      outputFilename(activeEntry()?.name, "fountain"),
      "text/plain;charset=utf-8",
    );
  value("preview").onclick = async () => {
    try {
      const name = activeEntry()?.name ?? "Drehbuch", request = outputRequest();
      await outputTask(async () => {
        const r = await generateOutput(request), d = document.createElement("dialog");
        d.id = "report-dialog";
        d.setAttribute("aria-label", "PDF-Vorschau · " + name);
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
      });
    } catch (e) {
      if (!(e instanceof OutputCancelled)) alert(String(e));
    }
  };
  value("cover-toggle").onclick = () => {
    document.body.classList.toggle("hide-cover");
    settings({ hideCover: document.body.classList.contains("hide-cover") });
    renderCover();
  };
  value("archive").onclick = () => {
    const closed = recentEntries().filter(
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
        void reopenEntry(entry.id).catch(error => alert(String(error)));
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
  let renderedCover: unknown;
  function renderCover() {
    renderedCover = editor.state.doc.attrs.native?.project?.cover;
    document.querySelector("#editor-cover-frame")?.remove();
    document.querySelector("#editor-cover")?.remove();
    const cover = project.cover;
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
      } else {
        n.dataset.coverText="text";n.style.overflow="hidden";
        const ink = document.createElement('span');
        ink.className='cover-ink';ink.style.position='relative';
        ink.textContent = item.text ?? "";n.append(ink);
        Object.assign(n.style, coverTextStyle(item));
      }
      page.append(n);
    }
    const frame = document.createElement("div");
    frame.id = "editor-cover-frame";
    frame.append(page);
    document.querySelector("#script-frame")!.before(frame);
    for(const item of page.querySelectorAll<HTMLElement>('[data-cover-text]'))
      alignCoverBaseline(item,item.querySelector<HTMLElement>('.cover-ink')!);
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
  let lastBands: { scenes: ReturnType<typeof scriptIndex>["scenes"]; breaks: string; pages: number; first: Element | null } | undefined;
  let parsedBreaks: { value: string; positions: number[] } | undefined;
  let lastStatistics = "";
  function refresh() {
    if (renderedCover !== editor.state.doc.attrs.native?.project?.cover) renderCover();
    if (authorViewStamp !== authorStamp()) loadView();
    if (!activeEntry()) {
      lastBands = undefined; parsedBreaks = undefined; lastStatistics = "";
      window.dispatchEvent(new CustomEvent("strom-statistics", { detail: {
        page: "Seite 0 / 0", scene: "Szene 0 / 0", take: "Take 0 / 0", words: "0 Wörter",
      } }));
      return;
    }
    const alignment =
      editor.state.selection.$from.parent.attrs.extra?.alignment ?? "default";
    for (const key of ["left", "center", "right", "justify", "default"]) {
      const button = value("quick-align-" + key), pressed = String(key === alignment);
      if (button.getAttribute("aria-pressed") !== pressed) button.setAttribute("aria-pressed", pressed);
    }
    for (const mark of ["bold", "italic", "underline"]) {
      const button = value("quick-" + mark), pressed = String(editor.isActive(mark));
      if (button.getAttribute("aria-pressed") !== pressed) button.setAttribute("aria-pressed", pressed);
    }
    const a = scriptIndex(editor.state.doc),
      sel = editor.state.selection;
    const block = sel.$from.index(0);
    const pages = Number(value("paper").dataset.pages) || 1;
    const rawBreaks = value("paper").dataset.breaks ?? "[]";
    if (parsedBreaks?.value !== rawBreaks) parsedBreaks = { value: rawBreaks, positions: JSON.parse(rawBreaks) };
    const breaks = parsedBreaks.positions;
    const current = 1 + upperBound(breaks, sel.from);
    const navigator = value("scenes");
    if (lastBands?.scenes !== a.scenes || lastBands.breaks !== rawBreaks || lastBands.pages !== pages || lastBands.first !== navigator.firstElementChild) {
      const buttons = navigator.children;
      a.scenes.forEach((scene, i) => {
        const start = 1 + upperBound(breaks, scene.pos + 1);
        const end = i + 1 < a.scenes.length ? 1 + lowerBound(breaks, a.scenes[i + 1].pos) : pages;
        const label = `${start === end ? "Seite " + start : "Seite " + start + "–" + end} · ${end - start + 1} ${start === end ? "Seite" : "Seiten"}`;
        const button = buttons[i] as HTMLElement | undefined;
        if (button && button.dataset.pages !== label) button.dataset.pages = label;
      });
      lastBands = { scenes: a.scenes, breaks: rawBreaks, pages, first: navigator.firstElementChild };
    }
    const detail = {
          page: `Seite ${current} / ${pages}`,
          scene: `Szene ${a.sceneNumber[block] ?? 0} / ${a.scenes.length}`,
          take: `Take ${a.currentTakeNumber[block] ?? 0} / ${a.takes.length}`,
          words: `${a.words} Wörter`,
    };
    const statistics = JSON.stringify(detail);
    if (lastStatistics !== statistics) {
      lastStatistics = statistics;
      window.dispatchEvent(new CustomEvent("strom-statistics", { detail }));
    }
  }
  document.querySelector("main")!.addEventListener("strom-pagination", refresh);
  window.addEventListener("strom-statistics-request", () => { lastStatistics = ""; refresh(); });
  initializePageOverview(editor, overviewButton, zoomControl, () => outputRequest());
  loadView();
  return Object.assign(refresh, { openReports });
}
