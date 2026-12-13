import { Extension, type Editor } from "@tiptap/core";
import { Plugin } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";
import { get, set } from "idb-keyval";
import { fromEditor, speakers, type Document } from "./model";
import { analyze, clock, text } from "./production";
import studio from "../../shared/studio.json" with { type: "json" };
import type { Profile } from "./output";
const profiles = {
  classic: "CALVARIA Classic",
  compact: "KADAITCHA Compact",
  hybrid: "Hybrid",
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
              if (node.attrs.kind === 0) {
                attrs["data-number"] = String(a.sceneNumber[index]);
                attrs["data-cast"] = a.cast[index].join(", ");
                if (attrs["data-cast"])
                  attrs.style = `margin-bottom:${Math.max(1, Math.ceil(attrs["data-cast"].length / 62)) * 12}pt`;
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
  let takePosition = "both";
  let zoom = 150,
    profile: Profile = "classic",
    fontBytes: ArrayBuffer | undefined,
    fonts: { name: string; bytes: ArrayBuffer }[] = [];
  const tools = document.createElement("div");
  tools.className = "refinement";
  tools.innerHTML = `<label>Layout <select id="profile">${Object.entries(
    profiles,
  )
    .map(([v, n]) => `<option value="${v}">${n}</option>`)
    .join(
      "",
    )}</select></label><label>Überschrift <select id="heading-font"><option value="">Courier Prime</option></select></label><button id="font-import" title="Persönliche TTF- oder OTF-Datei nur lokal laden">Schrift laden …</button><button id="preview">Seitenansicht</button><button id="pdf">PDF ↓</button><button id="reports">Rollen & Berichte</button><label class="zoom"><button id="zoom-out" aria-label="Verkleinern">−</button><input id="zoom" aria-label="Zoom in Prozent" type="number" min="50" max="300" step="10" value="150"> % <button id="zoom-in" aria-label="Vergrößern">+</button></label><input id="font-file" type="file" accept=".ttf,.otf" hidden>`;
  const quick = document.createElement("div");
  quick.className = "quick-tools";
  const icons: Record<string, string> = studio.icons;
  for (const [id, title] of [
    ["new", "Neu"],
    ["open", "Öffnen"],
    ["save", "Exportieren"],
    ["undo", "Rückgängig"],
    ["redo", "Wiederholen"],
    ["bold", "Fett"],
    ["italic", "Kursiv"],
    ["print", "Drucken / PDF"],
    ["focus", "Fokusmodus"],
  ]) {
    const button = document.createElement("button");
    button.title = title;
    button.setAttribute("aria-label", title);
    button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[id]}"/></svg>`;
    button.onclick = () => document.getElementById(id)!.click();
    quick.append(button);
  }
  tools.prepend(quick);
  document.querySelector("header")!.after(tools);
  const pdfButton = document.getElementById("pdf")!;
  pdfButton.innerHTML =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' +
    studio.icons.pdf +
    '"/></svg>';
  pdfButton.title = "PDF exportieren";
  pdfButton.setAttribute("aria-label", "PDF exportieren");
  quick.append(pdfButton);
  const profileLabel = document.getElementById("profile")!.closest("label")!;
  profileLabel.childNodes.forEach((n) => {
    if (n.nodeType === Node.TEXT_NODE) n.textContent = "";
  });

  const logo = document.createElement("img");
  logo.src = `${import.meta.env.BASE_URL}logo.png`;
  logo.alt = "Stromschlag Audio";
  logo.className = "brand-logo";
  document.querySelector("header strong")!.prepend(logo);
  const brand = document.querySelector("header strong")!;
  tools.prepend(brand);
  tools
    .querySelector(".quick-tools")!
    .after(document.querySelector("header label")!);
  document.querySelector("header label")?.childNodes.forEach((n) => {
    if (n.nodeType === Node.TEXT_NODE) n.textContent = "";
  });
  const zoomControl = tools.querySelector(".zoom")!;
  document.querySelector("footer")!.append(zoomControl);
  const extra = document.createElement("details");
  extra.innerHTML = "<summary>Werkzeuge</summary>";
  document.querySelector("nav")!.append(extra);
  for (const id of ["preview", "reports", "font-import"])
    extra.append(document.getElementById(id)!);
  const headingLabel = document
    .getElementById("heading-font")!
    .closest("label")!;
  extra.append(headingLabel);
  const toggle = document.createElement("button");
  toggle.id = "cast-toggle";
  toggle.textContent = "Szenenbesetzung umschalten";
  toggle.onclick = () => {
    document.body.dataset.cast =
      document.body.dataset.cast === "hidden" ? "visible" : "hidden";
    settings();
  };
  extra.append(toggle);
  const take = document.createElement("select");
  take.id = "take-position";
  take.setAttribute("aria-label", "Take-Nummern");
  for (const [v, t] of [
    ["both", "Takes beidseitig"],
    ["left", "Takes links"],
    ["right", "Takes rechts"],
    ["hidden", "Takes ausgeblendet"],
  ])
    take.add(new Option(t, v));
  take.onchange = () => {
    takePosition = take.value;
    document.body.dataset.takePosition = takePosition;
    value<HTMLSelectElement>("take-position").value = takePosition;
    settings();
  };
  extra.append(take);
  document
    .querySelectorAll<HTMLDetailsElement>("nav details")
    .forEach((details) => {
      const menu = document.createElement("div");
      menu.className = "menu-items";
      [...details.children]
        .filter((el) => el.tagName !== "SUMMARY")
        .forEach((el) => menu.append(el));
      details.append(menu);
      details.addEventListener("click", (event) => {
        if ((event.target as Element).closest("button")) details.open = false;
        if ((event.target as Element).closest("summary"))
          document
            .querySelectorAll<HTMLDetailsElement>("nav details")
            .forEach((other) => {
              if (other !== details) other.open = false;
            });
      });
    });
  const sidebar = document.querySelector("aside")!;
  document.querySelector("main")!.after(sidebar);
  const handle = document.createElement("div");
  handle.className = "sidebar-handle";
  handle.role = "separator";
  handle.tabIndex = 0;
  handle.setAttribute("aria-label", "Breite der Szenenleiste");
  sidebar.prepend(handle);
  function width(n: number) {
    const value = Math.max(160, Math.min(420, n));
    document.documentElement.style.setProperty("--sidebar-width", value + "px");
    localStorage.setItem("stromscript-sidebar-width", String(value));
  }
  width(Number(localStorage.getItem("stromscript-sidebar-width")) || 224);
  handle.onpointerdown = (e) => {
    handle.setPointerCapture(e.pointerId);
  };
  handle.onpointermove = (e) => {
    if (handle.hasPointerCapture(e.pointerId)) width(innerWidth - e.clientX);
  };
  handle.onkeydown = (e) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      width(
        sidebar.getBoundingClientRect().width +
          (e.key === "ArrowLeft" ? 10 : -10),
      );
    }
  };
  const observer = new ResizeObserver(() => reserveCast());
  observer.observe(document.querySelector("#paper")!);
  function reserveCast() {
    document
      .querySelectorAll<HTMLElement>(".tiptap p[data-cast]")
      .forEach((el) => {
        const cast = el.dataset.cast ?? "";
        if (!cast || document.body.dataset.cast === "hidden") {
          el.style.marginBottom = "0px";
          return;
        }
        const measure = document.createElement("div");
        measure.textContent = cast;
        measure.style.cssText =
          "position:absolute;visibility:hidden;width:" +
          el.clientWidth +
          "px;font:16px/16px 'Courier Prime';white-space:normal;overflow-wrap:anywhere";
        document.body.append(measure);
        el.style.marginBottom = measure.offsetHeight + "px";
        measure.remove();
      });
  }

  const timeline = document.createElement("span");
  timeline.id = "timeline";
  timeline.title =
    "Vorläufiges Desktop-Modell 1 · nicht empirisch kalibriert · Effekte und Spielpausen können die Laufzeit stark verändern.";
  document.querySelector("footer")!.append(timeline);
  const dialog = document.createElement("dialog");
  dialog.id = "report-dialog";
  dialog.innerHTML =
    '<button id="close-dialog" autofocus>Schließen</button><div id="dialog-content"></div>';
  document.body.append(dialog);
  dialog.querySelector("button")!.onclick = () => dialog.close();
  const value = <T extends HTMLElement>(id: string) =>
    document.getElementById(id) as T;
  const settings = () =>
    void set("stromscript-view-02", {
      zoom,
      profile,
      font: value<HTMLSelectElement>("heading-font").value,
      cast: document.body.dataset.cast !== "hidden",
      takePosition: document.body.dataset.takePosition ?? "both",
    }).catch(() => {
      timeline.title = "Ansichtseinstellung konnte nicht gespeichert werden.";
    });
  function apply() {
    document.body.dataset.profile = profile;
    document.body.dataset.takePosition = takePosition;
    document.documentElement.style.setProperty(
      "--view-zoom",
      String(zoom / 100),
    );
    value<HTMLInputElement>("zoom").value = String(zoom);
    settings();
  }
  value<HTMLSelectElement>("profile").onchange = (e) => {
    profile = (e.target as HTMLSelectElement).value as Profile;
    takePosition = profile === "compact" ? "left" : "both";
    apply();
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
  document.querySelector("main")!.addEventListener(
    "wheel",
    (e) => {
      const w = e as WheelEvent;
      if (w.ctrlKey) {
        w.preventDefault();
        changeZoom(zoom + (w.deltaY < 0 ? 10 : -10));
      }
    },
    { passive: false },
  );
  value("font-import").onclick = () =>
    value<HTMLInputElement>("font-file").click();
  async function loadFont(f: { name: string; bytes: ArrayBuffer }, i: number) {
    const face = new FontFace(`LocalHeading${i}`, f.bytes);
    await face.load();
    document.fonts.add(face);
    const option = document.createElement("option");
    option.value = String(i);
    option.textContent = f.name;
    value("heading-font").append(option);
  }
  value<HTMLInputElement>("font-file").onchange = async (e) => {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    try {
      if (file.size > 15_000_000) throw Error("Schriftdatei ist zu groß.");
      const f = {
        name: file.name.replace(/\.(ttf|otf)$/i, ""),
        bytes: await file.arrayBuffer(),
      };
      await loadFont(f, fonts.length);
      fonts.push(f);
      await set("stromscript-local-fonts", fonts);
      value<HTMLSelectElement>("heading-font").value = String(fonts.length - 1);
      chooseFont();
    } catch (e) {
      alert(
        `Schrift konnte nicht lokal geladen werden: ${(e as Error).message}`,
      );
    }
    input.value = "";
  };
  function chooseFont() {
    const selected = value<HTMLSelectElement>("heading-font").value;
    const f = selected !== "" ? fonts[Number(selected)] : undefined;
    fontBytes = f?.bytes;
    document.documentElement.style.setProperty(
      "--heading-font",
      f ? `LocalHeading${selected}` : "Courier Prime",
    );
    settings();
  }
  value<HTMLSelectElement>("heading-font").onchange = chooseFont;
  async function produce(d = fromEditor(editor.getJSON()), highlight?: string) {
    try {
      const { output } = await import("./output");
      return await output(d, profile, fontBytes, highlight, {
        cast: document.body.dataset.cast !== "hidden",
        takePosition: document.body.dataset.takePosition,
      });
    } catch (e) {
      alert(`Ausgabe fehlgeschlagen: ${(e as Error).message}`);
    }
  }
  async function pdf(d?: Document, highlight?: string) {
    const result = await produce(d, highlight);
    if (result)
      download(
        result.bytes as unknown as BlobPart,
        "Drehbuch.pdf",
        "application/pdf",
      );
  }
  value("pdf").onclick = () => void pdf();
  // The toolbar and file menu share one explicit PDF output, without browser headers.
  document.getElementById("print")!.onclick = () => void pdf();
  value("preview").onclick = async () => {
    const result = await produce();
    if (!result) return;
    const content = value("dialog-content");
    content.replaceChildren();
    const container = document.createElement("div");
    container.className = "page-preview";
    for (let i = 0; i < result.pageCount; i++) {
      const page = document.createElement("div");
      page.className = "output-page";
      for (const p of result.placements.filter((p) => p.page === i)) {
        const span = document.createElement("span");
        span.textContent = p.text;
        span.style.cssText = `position:absolute;left:${p.x}pt;top:${p.y}pt;font-size:${p.size}pt;line-height:1;font-family:${p.font === "heading" ? "var(--heading-font)" : "Courier Prime"};font-weight:${p.font.includes("bold") ? "bold" : "normal"};font-style:${p.font.includes("italic") ? "italic" : "normal"};text-decoration:${p.underline ? "underline" : "none"};white-space:pre`;
        page.append(span);
      }
      container.append(page);
    }
    content.append(container);
    dialog.showModal();
  };
  value("reports").onclick = () => {
    const d = fromEditor(editor.getJSON()),
      a = analyze(d),
      content = value("dialog-content");
    content.replaceChildren();
    const h = document.createElement("h2");
    h.textContent = "Rollen & Produktion";
    content.append(h);
    const summary = document.createElement("p");
    summary.textContent = `Sprechzeit ≈ ${clock(a.speech)} · Gesamt ≈ ${clock(a.total)} · Vorläufiges Modell 1, nicht kalibriert`;
    content.append(summary);
    const table = document.createElement("table");
    const head = table.createTHead().insertRow();
    for (const label of [
      "Rolle",
      "Takes",
      "Wörter",
      "Szenen",
      "Sprecher (optional)",
      "Rollenskript",
    ]) {
      const th = document.createElement("th");
      th.textContent = label;
      head.append(th);
    }
    const body = table.createTBody();
    const roles = new Map(
      d.blocks
        .filter((b) => b.kind === 2 && b.role)
        .map((b) => [b.role!, text(b).toLocaleUpperCase("de")]),
    );
    for (const [id, name] of roles) {
      const takes = a.takes.filter((t) => t.id === id);
      const row = body.insertRow();
      for (const str of [
        name,
        String(takes.length),
        String(takes.reduce((v, t) => v + t.words, 0)),
        [...new Set(takes.map((t) => t.scene))].join(", "),
      ])
        row.insertCell().textContent = str;
      const input = document.createElement("input");
      input.setAttribute("aria-label", `Sprecher für ${name}`);
      input.value = speakers[id] ?? "";
      input.onchange = () => {
        if (input.value.trim()) speakers[id] = input.value.trim();
        else delete speakers[id];
        void persist();
      };
      row.insertCell().append(input);
      const button = document.createElement("button");
      button.textContent = "PDF";
      button.onclick = () => void pdf(fromEditor(editor.getJSON()), id);
      row.insertCell().append(button);
    }
    content.append(table);
    const takes = document.createElement("button");
    takes.textContent = "Takeliste herunterladen";
    takes.onclick = () =>
      download(
        [
          "Take\tSzene\tRolle\tWörter\tSprechzeit",
          ...a.takes.map((t) =>
            [t.number, t.scene, t.role, t.words, clock(t.speech)].join("\t"),
          ),
        ].join("\n"),
        "Takeliste.txt",
        "text/plain;charset=utf-8",
      );
    content.append(takes);
    const sceneTitle = document.createElement("h3");
    sceneTitle.textContent = "Szenenexport";
    content.append(sceneTitle);
    for (const scene of a.scenes) {
      const b = document.createElement("button");
      b.textContent = `${scene.number} · ${scene.title} · ≈ ${clock(scene.duration)}`;
      b.onclick = () => {
        const blocks = d.blocks.filter(
          (_, i) => a.sceneNumber[i] === scene.number,
        );
        download(
          JSON.stringify({ ...d, blocks }),
          `Szene-${scene.number}.stromscript`,
          "application/json",
        );
      };
      content.append(b);
    }
    dialog.showModal();
  };
  void (async () => {
    try {
      const savedFonts = await get("stromscript-local-fonts");
      if (Array.isArray(savedFonts)) {
        fonts = savedFonts;
        for (let i = 0; i < fonts.length; i++) await loadFont(fonts[i], i);
      }
      const saved = await get("stromscript-view-02");
      if (saved) {
        document.body.dataset.cast =
          saved.cast === false ? "hidden" : "visible";
        takePosition =
          saved.takePosition ?? (saved.profile === "compact" ? "left" : "both");
        zoom = Math.max(50, Math.min(300, Number(saved.zoom) || 150));
        if (saved.profile in profiles) profile = saved.profile;
        value<HTMLSelectElement>("profile").value = profile;
        value<HTMLSelectElement>("heading-font").value = saved.font ?? "";
        chooseFont();
      }
      apply();
      if (saved) {
        document.body.dataset.cast =
          saved.cast === false ? "hidden" : "visible";
        document.body.dataset.takePosition = takePosition;
      }
      reserveCast();
    } catch {
      apply();
    }
  })();
  document.body.dataset.profile = profile;
  document.documentElement.style.setProperty("--view-zoom", "1.5");
  return () => {
    const d = fromEditor(editor.getJSON()),
      a = analyze(d);
    const block = editor.state.selection.$from.index(0);
    reserveCast();
    timeline.textContent = `Spielposition ≈ ${clock(a.at(block, editor.state.selection.$from.parentOffset))} | Skript ≈ ${clock(a.total)}`;
  };
}
