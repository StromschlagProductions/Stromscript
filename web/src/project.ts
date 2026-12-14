import type { Document as ScriptDocument } from "./model";
import type { Editor } from "@tiptap/core";
import {
  project,
  fromEditor,
  registeredRoles,
  speakers,
  newId,
  normalize,
  type Coordination,
  type CoverItem,
} from "./model";
import { analyze, text } from "./production";
import { download } from "./refinement";
function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  parent: Element,
  value?: string,
) {
  const n = document.createElement(tag);
  if (value !== undefined) n.textContent = value;
  parent.append(n);
  return n;
}
function button(parent: Element, label: string, action: () => void) {
  const b = el("button", parent, label);
  b.onclick = action;
  return b;
}
function input(
  parent: Element,
  label: string,
  value: string,
  change: (v: string) => void,
  type = "text",
) {
  const l = el("label", parent, label),
    i = el("input", l);
  i.type = type;
  i.value = value;
  i.setAttribute("aria-label", label);
  i.onchange = () => change(i.value);
  return i;
}
function area(
  parent: Element,
  label: string,
  value: string,
  change: (v: string) => void,
) {
  const l = el("label", parent, label),
    i = el("textarea", l);
  i.value = value;
  i.setAttribute("aria-label", label);
  i.onchange = () => change(i.value);
  return i;
}
function choose(
  parent: Element,
  label: string,
  values: [string, string][],
  value: string,
  change: (v: string) => void,
) {
  const l = el("label", parent, label),
    s = el("select", l);
  s.setAttribute("aria-label", label);
  for (const [v, t] of values) s.add(new Option(t, v));
  s.value = value;
  s.onchange = () => change(s.value);
  return s;
}
function modal(title: string) {
  const d = el("dialog", document.body);
  d.className = "project-dialog";
  button(d, "Schließen", () => d.close());
  d.addEventListener("close", () => d.remove());
  el("h2", d, title);
  d.showModal();
  return d;
}
function registry(editor: Editor) {
  project.roles ??= {};
  const d = fromEditor(editor.getJSON());
  const seen = new Set<string>();
  for (const b of d.blocks)
    if (b.kind === 2 && b.role && !seen.has(b.role)) {
      project.roles[b.role] = { ...project.roles[b.role], name: text(b) };
      seen.add(b.role);
    }
  return project.roles;
}
function jump(editor: Editor, index: number) {
  let i = 0;
  editor.state.doc.forEach((node, pos) => {
    if (i++ === index)
      editor
        .chain()
        .focus()
        .setTextSelection(pos + 1)
        .scrollIntoView()
        .run();
  });
}
export function casting(editor: Editor, persist: () => unknown) {
  const d = modal("Rollen, Casting & Koordination"),
    nav = el("div", d),
    content = el("div", d);
  nav.className = "dialog-tabs";
  let tab = 0,
    filter = "";
  const save = () => {
    void persist();
    window.dispatchEvent(new Event("strom-project-changed"));
  };
  ["Rollen", "Casting", "Koordination"].forEach((label, i) =>
    button(nav, label, () => {
      tab = i;
      render();
    }),
  );
  function render() {
    content.replaceChildren();
    const roles = registry(editor),
      entries = Object.entries(roles).sort((a, b) =>
        a[1].name.localeCompare(b[1].name, "de"),
      );
    const people = (project.people ??= {});
    project.final ??= {};
    project.applications ??= [];
    project.coordination ??= {};
    project.credits ??= [];
    if (tab === 0) {
      const add = el("div", content);
      const name = input(add, "Neue Rolle", "", () => {});
      button(add, "Rolle anlegen", () => {
        const n = name.value.trim();
        if (!n || registeredRoles().some((v) => normalize(v) === normalize(n)))
          return;
        roles[newId()] = { name: n };
        save();
        render();
      });
      input(content, "Rollen filtern", filter, (v) => {
        filter = v;
        render();
      });
      for (const [id, r] of entries.filter(([, r]) =>
        normalize(r.name).includes(normalize(filter)),
      )) {
        const box = el("fieldset", content);
        el("legend", box, r.name);
        const a = analyze(fromEditor(editor.getJSON())),
          takes = a.takes.filter((t) => t.id === id);
        el(
          "p",
          box,
          `${takes.length} Takes · ${takes.reduce((n, t) => n + t.words, 0)} Wörter · Szenen ${[...new Set(takes.map((t) => t.scene))].join(", ") || "–"}`,
        );
        const renamed = input(box, "Name", r.name, () => {});
        button(box, "Global umbenennen", () => {
          const name = renamed.value.trim();
          if (!name) return;
          if (
            entries.some(
              ([other, role]) =>
                other !== id && normalize(role.name) === normalize(name),
            )
          ) {
            alert("Dieser Rollenname ist bereits vergeben.");
            return;
          }
          const doc = fromEditor(editor.getJSON()),
            tr = editor.state.tr;
          let i = 0;
          const changes: { from: number; to: number }[] = [];
          editor.state.doc.forEach((node, pos) => {
            if (doc.blocks[i++]?.role === id)
              changes.push({ from: pos + 1, to: pos + node.nodeSize - 1 });
          });
          for (const c of changes.reverse()) tr.insertText(name, c.from, c.to);
          r.name = name;
          editor.view.dispatch(tr);
          save();
          render();
        });
        input(
          box,
          "Farbe",
          r.color ?? "#14272d",
          (v) => {
            r.color = v;
            save();
          },
          "color",
        );
        area(box, "Beschreibung", r.description ?? "", (v) => {
          r.description = v;
          save();
        });
        input(box, "Alter", r.age ?? "", (v) => {
          r.age = v;
          save();
        });
        input(box, "Stimmprofil", r.voice ?? "", (v) => {
          r.voice = v;
          save();
        });
        input(
          box,
          "Direkter Sprecher / Forum-Alias",
          speakers[id] ?? "",
          (v) => {
            speakers[id] = v.trim();
            delete project.final![id];
            save();
          },
        );
      }
    } else if (tab === 1) {
      const form = el("fieldset", content);
      el("legend", form, "Bewerbung erfassen");
      const role = choose(
        form,
        "Rolle",
        entries.map(([id, r]) => [id, r.name]),
        entries[0]?.[0] ?? "",
        () => {},
      );
      const alias = input(form, "Forum-Alias", "", () => {});
      alias.setAttribute("list", "people-aliases");
      const list = el("datalist", form);
      list.id = "people-aliases";
      for (const p of Object.values(people))
        el("option", list, p.alias).value = p.alias;
      const real = input(form, "Realname (optional)", "", () => {}),
        samples = area(form, "Hörproben / Links", "", () => {});
      button(form, "Bewerbung hinzufügen", () => {
        if (!role.value || !alias.value.trim()) return;
        let id = Object.keys(people).find(
          (id) => normalize(people[id].alias) === normalize(alias.value),
        );
        if (!id) {
          id = newId();
          people[id] = {
            alias: alias.value.trim(),
            realName: real.value,
            samples: samples.value,
          };
        }
        project.applications!.push({
          id: newId(),
          role: role.value,
          person: id,
        });
        save();
        render();
      });
      for (const app of project.applications) {
        const person = people[app.person];
        if (!person) continue;
        const box = el("fieldset", content);
        el(
          "legend",
          box,
          `${roles[app.role]?.name ?? "Rolle"} · ${person.alias}`,
        );
        input(box, "Realname", person.realName ?? "", (v) => {
          person.realName = v;
          save();
        });
        area(box, "Hörproben / Links", person.samples ?? "", (v) => {
          person.samples = v;
          save();
        });
        area(box, "Private Castingnotizen", app.notes ?? "", (v) => {
          app.notes = v;
          save();
        });
        check(box, "Favorit", !!app.favorite, (v) => {
          app.favorite = v;
          save();
        });
        button(
          box,
          project.final![app.role] === app.person
            ? "Final besetzt ✓"
            : "Final besetzen",
          () => {
            project.final![app.role] = app.person;
            speakers[app.role] = person.alias;
            save();
            render();
          },
        );
        button(box, "Bewerbung entfernen", () => {
          project.applications = project.applications!.filter(
            (v) => v.id !== app.id,
          );
          save();
          render();
        });
      }
    } else {
      const status = choose(
        content,
        "Statusfilter",
        [
          ["all", "Alle"],
          ["pending", "Takes offen"],
          ["done", "Takes abgegeben"],
        ],
        "all",
        () => renderRows(),
      );
      const rows = el("div", content);
      function stateFields(box: Element, state: Coordination) {
        for (const [key, label] of [
          ["contacted", "Kontaktiert"],
          ["confirmed", "Zugesagt"],
          ["sent", "Skript gesendet"],
          ["submitted", "Takes abgegeben"],
        ] as const)
          check(box, label, !!state[key], (v) => {
            state[key] = v;
            save();
          });
        input(
          box,
          "Frist",
          state.deadline ?? "",
          (v) => {
            state.deadline = v;
            save();
          },
          "date",
        );
        area(box, "Retakes", state.retakes ?? "", (v) => {
          state.retakes = v;
          save();
        });
        area(box, "Private Koordinationsnotizen", state.notes ?? "", (v) => {
          state.notes = v;
          save();
        });
      }
      function renderRows() {
        rows.replaceChildren();
        const table = el("table", rows),
          head = el("tr", table);
        for (const label of [
          "Rolle / Aufgabe",
          "Sprecher",
          "Kontaktiert",
          "Zugesagt",
          "Skript gesendet",
          "Takes abgegeben",
          "Zusatzangaben",
        ])
          el("th", head, label);
        function row(name: string, person: string, state: Coordination) {
          if (
            (status.value === "pending" && state.submitted) ||
            (status.value === "done" && !state.submitted)
          )
            return;
          const tr = el("tr", table);
          el("td", tr, name);
          el("td", tr, person);
          for (const [key, label] of [
            ["contacted", "Kontaktiert"],
            ["confirmed", "Zugesagt"],
            ["sent", "Skript gesendet"],
            ["submitted", "Takes abgegeben"],
          ] as const) {
            const cell = el("td", tr);
            const i = el("input", cell);
            i.type = "checkbox";
            i.setAttribute("aria-label", label);
            i.checked = !!state[key];
            i.onchange = () => {
              state[key] = i.checked;
              save();
            };
          }
          const details = el("details", el("td", tr));
          el("summary", details, "Details");
          input(
            details,
            "Frist",
            state.deadline ?? "",
            (v) => {
              state.deadline = v;
              save();
            },
            "date",
          );
          area(details, "Retakes", state.retakes ?? "", (v) => {
            state.retakes = v;
            save();
          });
          area(
            details,
            "Private Koordinationsnotizen",
            state.notes ?? "",
            (v) => {
              state.notes = v;
              save();
            },
          );
        }
        for (const [id, r] of entries)
          if (speakers[id])
            row(r.name, speakers[id], (project.coordination![id] ??= {}));
        for (const credit of project.credits!)
          row(credit.task, credit.person, credit.state);
      }
      renderRows();
      const form = el("fieldset", content),
        task = input(form, "Nicht sprechende Aufgabe", "", () => {}),
        person = input(form, "Mitwirkende Person", "", () => {});
      button(form, "Aufgabe hinzufügen", () => {
        if (!task.value.trim()) return;
        project.credits!.push({
          id: newId(),
          task: task.value.trim(),
          person: person.value.trim(),
          state: {},
        });
        save();
        renderRows();
      });
    }
  }
  render();
}
function check(
  parent: Element,
  label: string,
  value: boolean,
  change: (v: boolean) => void,
) {
  const l = el("label", parent),
    i = el("input", l);
  i.type = "checkbox";
  i.checked = value;
  i.onchange = () => change(i.checked);
  el("span", l, label);
}
export function coverDesigner(persist: () => unknown) {
  const d = modal("Titelblatt gestalten"),
    controls = el("div", d),
    layout = el("div", d);
  layout.className = "cover-layout";
  const canvas = el("div", layout);
  canvas.className = "cover-canvas";
  const inspector = el("div", layout);
  inspector.className = "cover-inspector";
  const cover = (project.cover ??= { enabled: false, items: [] });
  let selected = cover.items[0]?.id;
  const save = () => {
    void persist();
    window.dispatchEvent(new Event("strom-layout"));
  };
  check(controls, "Titelblatt im PDF", cover.enabled, (v) => {
    cover.enabled = v;
    save();
  });
  button(controls, "Textfeld", () => {
    const item: CoverItem = {
      id: newId(),
      type: "text",
      x: 30,
      y: 60,
      width: 150,
      height: 20,
      text: "Titel",
      size: 24,
      font: "Courier Prime",
      align: "center",
    };
    cover.items.push(item);
    selected = item.id;
    save();
    render();
  });
  const file = el("input", controls);
  file.type = "file";
  file.accept = "image/png,image/jpeg";
  file.setAttribute("aria-label", "Titelbild einfügen");
  file.onchange = () => {
    const f = file.files?.[0];
    if (!f) return;
    if (f.size > 5_000_000) {
      alert("Bild maximal 5 MB.");
      return;
    }
    const r = new FileReader();
    r.onload = () => {
      const item: CoverItem = {
        id: newId(),
        type: "image",
        x: 40,
        y: 100,
        width: 130,
        height: 90,
        src: String(r.result),
      };
      cover.items.push(item);
      selected = item.id;
      save();
      render();
    };
    r.readAsDataURL(f);
  };
  button(controls, "Vorlage speichern", () => {
    localStorage.setItem(
      "stromscript-cover-template",
      JSON.stringify(cover.items),
    );
  });
  button(controls, "Vorlage laden", () => {
    try {
      const items = JSON.parse(
        localStorage.getItem("stromscript-cover-template") ?? "[]",
      );
      if (!Array.isArray(items)) return;
      cover.items = items.map((i: CoverItem) => ({ ...i, id: newId() }));
      save();
      render();
    } catch {
      alert("Vorlage nicht lesbar.");
    }
  });
  function render() {
    canvas.replaceChildren();
    inspector.replaceChildren();
    for (const item of cover.items) {
      const n = el("div", canvas);
      n.className = "cover-item" + (selected === item.id ? " selected" : "");
      n.style.cssText = `left:${(item.x / 210) * 100}%;top:${(item.y / 297) * 100}%;width:${(item.width / 210) * 100}%;height:${(item.height / 297) * 100}%;font-size:${(item.size ?? 12) * 0.75}px;font-family:${item.font ?? "Courier Prime"};text-align:${item.align ?? "left"}`;
      if (item.type === "image") {
        const img = el("img", n);
        img.src = item.src ?? "";
      } else n.textContent = item.text ?? "";
      n.onpointerdown = (e) => {
        e.preventDefault();
        selected = item.id;
        n.setPointerCapture(e.pointerId);
        const rect = canvas.getBoundingClientRect(),
          x = e.clientX,
          y = e.clientY,
          startX = item.x,
          startY = item.y;
        n.onpointermove = (move) => {
          if (!n.hasPointerCapture(move.pointerId)) return;
          item.x = Math.max(
            0,
            Math.min(
              210 - item.width,
              startX + ((move.clientX - x) / rect.width) * 210,
            ),
          );
          item.y = Math.max(
            0,
            Math.min(
              297 - item.height,
              startY + ((move.clientY - y) / rect.height) * 297,
            ),
          );
          n.style.left = (item.x / 210) * 100 + "%";
          n.style.top = (item.y / 297) * 100 + "%";
        };
        n.onpointerup = () => {
          save();
          render();
        };
      };
    }
    const item = cover.items.find((i) => i.id === selected);
    if (!item) return;
    if (item.type === "text") {
      area(inspector, "Text", item.text ?? "", (v) => {
        item.text = v;
        save();
        render();
      });
      input(
        inspector,
        "Schriftgröße",
        String(item.size ?? 12),
        (v) => {
          item.size = Math.max(6, Math.min(96, Number(v) || 12));
          save();
          render();
        },
        "number",
      );
      choose(
        inspector,
        "Schrift",
        [
          ["Courier Prime", "Courier Prime"],
          ["Helvetica", "Sans Serif"],
          ["Times Roman", "Serif"],
        ],
        item.font ?? "Courier Prime",
        (v) => {
          item.font = v;
          save();
          render();
        },
      );
      choose(
        inspector,
        "Ausrichtung",
        [
          ["left", "Links"],
          ["center", "Zentriert"],
          ["right", "Rechts"],
        ],
        item.align ?? "left",
        (v) => {
          item.align = v as CoverItem["align"];
          save();
          render();
        },
      );
    }
    for (const [key, label, max] of [
      ["x", "X (mm)", 210],
      ["y", "Y (mm)", 297],
      ["width", "Breite (mm)", 210],
      ["height", "Höhe (mm)", 297],
    ] as const)
      input(
        inspector,
        label,
        String(Math.round(item[key] * 10) / 10),
        (v) => {
          item[key] = Math.max(
            key === "x" || key === "y" ? 0 : 1,
            Math.min(max, Number(v) || 1),
          );
          save();
          render();
        },
        "number",
      );
    button(inspector, "Feld entfernen", () => {
      cover.items = cover.items.filter((i) => i.id !== item.id);
      selected = cover.items[0]?.id;
      save();
      render();
    });
  }
  render();
}
export function reports(
  editor: Editor,
  projection?: (
    doc: ScriptDocument,
    highlight?: string,
  ) => Promise<{ bytes: Uint8Array }>,
) {
  const d = modal("Berichte"),
    doc = fromEditor(editor.getJSON()),
    a = analyze(doc),
    types = [
      "Szenen",
      "Rollen",
      "Sprecher",
      "Takes",
      "Rollen-Szenen-Matrix",
      "Finale Credits",
      "Schauplätze",
      "Atmo",
      "SFX",
      "Musik",
      "Sounddesign",
      "Dialoge",
    ];
  const controls = el("div", d),
    content = el("div", d);
  let rows: string[][] = [],
    indices: number[] = [];
  const select = choose(
    controls,
    "Bericht",
    types.map((t) => [t, t]),
    types[0],
    render,
  );
  const csv = () =>
    rows
      .map((r) => r.map((s) => '"' + s.replaceAll('"', '""') + '"').join(";"))
      .join("\r\n");
  button(controls, "CSV ↓", () =>
    download("\uFEFF" + csv(), `${select.value}.csv`, "text/csv;charset=utf-8"),
  );
  button(controls, "Kopieren", () => {
    void navigator.clipboard
      .writeText(rows.map((r) => r.join("\t")).join("\n"))
      .catch(() => alert("Zwischenablage nicht verfügbar. CSV verwenden."));
  });
  button(controls, "PDF ↓", () => {
    void (async () => {
      const { output } = await import("./output");
      const result = await output(
        {
          format: "stromscript",
          version: 1,
          blocks: rows.map((r) => ({
            id: newId(),
            kind: 1,
            runs: [[r.join(" · "), false, false]],
          })),
        },
        "classic",
      );
      download(
        result.bytes as unknown as BlobPart,
        `${select.value}.pdf`,
        "application/pdf",
      );
    })().catch((e) => alert(String(e)));
  });
  function render() {
    content.replaceChildren();
    indices = [];
    const type = select.value;
    const roles = new Map(
      doc.blocks
        .filter((b) => b.kind === 2 && b.role)
        .map((b) => [b.role!, text(b)]),
    );
    for (const [id, r] of Object.entries(project.roles ?? {}))
      if (!roles.has(id)) roles.set(id, r.name);
    if (type === "Szenen" || type === "Schauplätze") {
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
              : type === "Sounddesign"
                ? [5, 6, 7]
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
            void projection(doc, ids.join("\n"))
              .then((result) =>
                download(
                  result.bytes as unknown as BlobPart,
                  "Sprechfassung.pdf",
                  "application/pdf",
                ),
              )
              .catch((e) => alert(String(e)));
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
            `Szene-${scene}.stromscript`,
            "application/json",
          );
        });
    });
  }
  render();
}
