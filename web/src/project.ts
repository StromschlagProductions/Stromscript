import { activeEntry } from "./workspace";
import { outputFilename } from "./output-filename";
import type { Document as ScriptDocument } from "./model";
import type { Editor } from "@tiptap/core";
import { documentModal } from "./document-dialog";
import { generateOutput, outputTask, OutputCancelled } from "./output-host";
import {
  project,
  fromEditor,
  registeredRoles,
  roleNames,
  speakers,
  newId,
  normalize,
  type Coordination,
  type CoverItem,
} from "./model";
import { analyze, text } from "./production";
import { download } from "./download";
import { revealPassage } from "./script-tools/reveal";
import { alignSceneViewport } from "./zoom-anchor";
import { el, button, input, area, choose, modal, check } from "./dialog";
import { roleBatchPanel } from "./role-batch-panel";
export { casting } from "./management";
function jump(editor: Editor, index: number) {
  let i = 0;
  let target: number | undefined;
  editor.state.doc.forEach((_node, pos) => { if (i++ === index) target = pos + 1; });
  if (target === undefined) return;
  // Reports fill the work area: go back to the script before showing the passage.
  revealPassage(editor, target, target);
  alignSceneViewport(editor.view.dom, target);
}
export { coverDesigner } from "./cover";
const reportSelection = new WeakMap<object, string>();
export function reports(
  editor: Editor,
  projection?: (
    doc: ScriptDocument,
    highlight?: string,
  ) => Promise<{ bytes: Uint8Array }>,
  initialReport?: string,
  host?: HTMLElement,
) {
  const owner = activeEntry();
  const projectName = owner?.name;
  initialReport ??= owner ? reportSelection.get(owner) ?? "Szenen" : "Szenen";
  const { dialog: d } = documentModal("Unterlagen & Berichte", false, host);
  const
    doc = fromEditor(editor.getJSON()),
    a = analyze(doc),
    types = [
      "Szenen",
      "Rollen",
      "Sprecher",
      "Takes",
      "Rollen-Szenen-Matrix",
      "Finale Credits",
      "Atmo",
      "SFX",
      "Musik",
      "Dialoge",
    ];
  const project = doc.project ?? {}, speakers = doc.speakers ?? {};
  const controls = el("div", d),
    batch = el("div", d),
    content = el("div", d);
  let rows: string[][] = [],
    indices: number[] = [];
  const select = choose(
    controls,
    "Bericht",
    types.map((t) => [t, t]),
    types.includes(initialReport) ? initialReport : types[0],
    render,
  );
  const csv = () =>
    rows
      .map((r) => r.map((s) => '"' + s.replaceAll('"', '""') + '"').join(";"))
      .join("\r\n");
  button(controls, "CSV ↓", () =>
    download("\uFEFF" + csv(), outputFilename(projectName, "csv", select.value), "text/csv;charset=utf-8"),
  );
  button(controls, "Kopieren", () => {
    void navigator.clipboard
      .writeText(rows.map((r) => r.join("\t")).join("\n"))
      .catch(() => alert("Zwischenablage nicht verfügbar. CSV verwenden."));
  });
  button(controls, "PDF ↓", () => {
    const name = select.value;
    const snapshot: ScriptDocument = {
      format: "stromscript", version: 1,
      blocks: rows.map(row => ({ id: newId(), kind: 1, runs: [[row.join(" · "), false, false]] })),
    };
    void outputTask(async () => {
      const result = await generateOutput({ document: snapshot, profile: "classic" });
      await download(
        result.bytes as unknown as BlobPart,
        outputFilename(projectName, "pdf", name),
        "application/pdf",
      );
    }).catch((e) => { if (!(e instanceof OutputCancelled)) alert(String(e)); });
  });
  function render() {
    content.replaceChildren();
    batch.replaceChildren();
    indices = [];
    const type = select.value;
    if (owner) reportSelection.set(owner, type);
    // I25: Sammelausgabe personalisierter PDFs direkt über der Tabelle.
    if (projection && (type === "Rollen" || type === "Sprecher"))
      roleBatchPanel(batch, doc, type === "Rollen" ? "roles" : "speakers", projectName, projection, d);
    const roles = roleNames(doc, project.roleExtensions ?? []);
    for (const [id, r] of Object.entries(project.roles ?? {}))
      if (!roles.has(id)) roles.set(id, r.name);
    if (type === "Szenen") {
      rows = [
        ["Szene", "Überschrift", "Startseite / Umfang", "Rollen", "Takes"],
      ];
      for (const s of a.scenes) {
        const range =
          document.querySelectorAll<HTMLElement>("#scenes button")[s.number - 1]
            ?.dataset.pages ?? "Ansicht berechnet noch";
        rows.push([
          String(s.number),
          s.title,
          range,
          s.cast.join(", "),
          String(a.takes.filter((t) => t.scene === s.number).length),
        ]);
        indices.push(s.index);
      }
    } else if (type === "Rollen" || type === "Rollen-Szenen-Matrix") {
      rows =
        type === "Rollen"
          ? [["Rolle", "Takes", "Wörter", "Szenen"]]
          : [["Rolle", ...a.scenes.map((s) => String(s.number))]];
      for (const [id, name] of roles) {
        const takes = a.takes.filter((t) => t.id === id);
        rows.push(
          type === "Rollen"
            ? [
                name,
                String(takes.length),
                String(takes.reduce((n, t) => n + t.words, 0)),
                [...new Set(takes.map((t) => t.scene))].join(", "),
              ]
            : [
                name,
                ...a.scenes.map((s) =>
                  String(takes.filter((t) => t.scene === s.number).length),
                ),
              ],
        );
        indices.push(takes[0]?.block ?? 0);
      }
    } else if (type === "Sprecher" || type === "Finale Credits") {
      rows = [["Aufgabe / Rolle", "Forum-Alias / Sprecher"]];
      for (const [id, name] of roles)
        if (speakers[id]) {
          rows.push([name, speakers[id]]);
          indices.push(doc.blocks.findIndex((b) => b.role === id));
        }
      for (const c of project.credits ?? []) {
        rows.push([c.task, c.person]);
        indices.push(-1);
      }
    } else if (type === "Takes") {
      rows = [["Take", "Szene", "Rolle", "Wörter"]];
      for (const t of a.takes) {
        rows.push([String(t.number), String(t.scene), t.role, String(t.words)]);
        indices.push(t.block);
      }
    } else {
      const kind =
        type === "Atmo"
          ? [5]
          : type === "SFX"
            ? [6]
            : type === "Musik"
              ? [7]
              : [3];
      rows = [["Szene", "Rolle / Typ", "Text"]];
      let role = "";
      doc.blocks.forEach((b, i) => {
        if (b.kind === 0) role = "";
        if (b.kind === 2) role = text(b);
        if (kind.includes(b.kind)) {
          rows.push([
            String(a.sceneNumber[i]),
            b.kind === 3
              ? role
              : b.kind === 5
                ? "Atmo"
                : b.kind === 6
                  ? "SFX"
                  : "Musik",
            text(b),
          ]);
          indices.push(i);
        }
      });
    }
    const table = el("table", content);
    rows.forEach((row, i) => {
      const tr = el("tr", table);
      for (const cell of row) el(i ? "td" : "th", tr, cell);
      if (i && indices[i - 1] >= 0)
        button(el("td", tr), "Springen", () => {
          d.close();
          jump(editor, indices[i - 1]);
        });
      if (i && (type === "Rollen" || type === "Sprecher") && projection) {
        const ids =
          type === "Rollen"
            ? [...roles].filter(([, name]) => name === row[0]).map(([id]) => id)
            : Object.keys(speakers).filter((id) => speakers[id] === row[1]);
        button(
          el("td", tr),
          type === "Rollen" ? "Rollenskript PDF" : "Sprecherskript PDF",
          () => {
            void outputTask(async () => {
              const result = await projection(doc, ids.join("\n"));
              await download(
                  result.bytes as unknown as BlobPart,
                  outputFilename(projectName, "pdf", type === "Rollen" ? row[0] : row[1]),
                  "application/pdf",
                );
            }).catch((e) => { if (!(e instanceof OutputCancelled)) alert(String(e)); });
          },
        );
      }
      if (i && type === "Szenen")
        button(el("td", tr), "Skript der Szene ↓", () => {
          const scene = a.sceneNumber[indices[i - 1]],
            blocks = doc.blocks.filter(
              (_, index) => a.sceneNumber[index] === scene,
            );
          download(
            JSON.stringify({
              format: "stromscript",
              version: blocks.some((b) => b.kind === 10) ? 2 : 1,
              blocks,
            }),
            outputFilename(projectName, "stromscript", `Szene ${scene}`),
            "application/json",
          );
        });
    });
  }
  render();
}
