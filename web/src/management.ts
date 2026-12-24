import { roleListDialog } from "./role-list-dialog";
import { undoRoleList, type RoleListReceipt } from "./role-list";
import { scriptIndex } from "./script-index";
import { renameRole } from "./session";
import { uppercaseName } from './name-case';
import { documentModal } from "./document-dialog";
import { guardDialogAction } from "./dialog-guards";
import type { Editor } from "@tiptap/core";
import { closeHistory } from "@tiptap/pm/history";
import {
  project,
  fromEditor,
  speakers,
  newId,
  normalize,
  type Coordination,
  type RoleInfo,
} from "./model";
import { analyze, text } from "./production";
import { el, button, input, area, choose, modal } from "./dialog";
import { sortable } from "./reorder";
function registry(editor: Editor) {
  project.roles ??= {};
  for (const role of scriptIndex(editor.state.doc).roles)
    project.roles[role.id] = { ...project.roles[role.id], name: role.name };
  return project.roles;
}
export function roleOrder(roles: Record<string, RoleInfo>) {
  const saved = Array.isArray(project.roleOrder) ? project.roleOrder : [];
  return [
    ...new Set([
      ...saved.filter((id) => roles[id]),
      ...Object.keys(roles)
        .filter((id) => !saved.includes(id))
        .sort((a, b) => roles[a].name.localeCompare(roles[b].name, "de")),
    ]),
  ];
}
function person(alias: string) {
  project.people ??= {};
  let id = Object.keys(project.people).find(
    (id) => normalize(project.people![id].alias) === normalize(alias),
  );
  if (!id) {
    id = newId();
    project.people[id] = { alias: alias.trim() };
  }
  return id;
}
function migratePeople() {
  project.people ??= {};
  project.final ??= {};
  for (const [rid, alias] of Object.entries(speakers))
    if (alias.trim() && !project.final[rid]) project.final[rid] = person(alias);
  for (const credit of project.credits ?? [])
    if (credit.person && !credit.personId)
      credit.personId = person(credit.person);
}
function assignment(rid: string) {
  return (
    project.people?.[project.final?.[rid] ?? ""]?.alias ?? speakers[rid] ?? ""
  );
}
function table(parent: Element, headers: string[], id: string) {
  const wrap = el("div", parent);
  wrap.className = "table-scroll";
  const t = el("table", wrap);
  t.id = id;
  const h = el("tr", el("thead", t));
  for (const label of headers) el("th", h, label);
  return { wrap, body: el("tbody", t), table: t };
}
function icon(
  parent: Element,
  label: string,
  kind: "rename" | "delete",
  fn: () => void,
) {
  const b = button(parent, "", fn);
  b.title = label;
  b.setAttribute("aria-label", label);
  b.className = "row-action";
  b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${kind === "rename" ? "M4 20l4-1L20 7l-4-4L4 15z M13 6l4 4" : "M4 6h16 M9 6V3h6v3 M6 6l1 15h10l1-15 M10 10v7 M14 10v7"}"/></svg>`;
  return b;
}
function toggle(
  parent: Element,
  label: string,
  value: boolean,
  fn: (v: boolean) => void,
) {
  const i = el("input", parent);
  i.type = "checkbox";
  i.checked = value;
  i.setAttribute("aria-label", label);
  i.onchange = guardDialogAction(parent, () => fn(i.checked));
  return i;
}
function orderMove(ids: string[], id: string, before?: string) {
  if (id === before) return ids;
  const list = ids.filter((i) => i !== id),
    index = before ? list.indexOf(before) : list.length;
  list.splice(index < 0 ? list.length : index, 0, id);
  return list;
}
export function casting(editor: Editor, persist: () => unknown, initialTab: 0 | 1 | 2 = 0, host?: HTMLElement, tabChanged?: (tab: 0 | 1 | 2) => void) {
  const { dialog: d, scope } = documentModal("Rollen & Besetzung", true, host);
  d.classList.add("management-dialog");
  const header = el("div", d);
  header.className = "management-header";
  header.append(d.querySelector("h2")!);
  const close = d.querySelector("button");
  if (close) header.append(close);
  const nav = el("div", d);
  nav.className = "dialog-tabs";
  nav.role = "tablist";
  const content = el("div", d);
  content.className = "management-content";
  let tab: number = initialTab,
    search = "",
    castFilter = "all",
    stateFilter = "all",
    selected = "",
    appSelected = "",
    coordSelected = "";
  registry(editor);
  project.people ??= {};
  project.applications ??= [];
  project.final ??= {};
  project.coordination ??= {};
  project.credits ??= [];
  migratePeople();
  const save = () => {
    if (!scope.valid()) return;
    void persist();
    window.dispatchEvent(new Event("strom-project-changed"));
  };
  const tabs = ["Rollen", "Casting & Besetzung", "Aufnahmestand"].map((name, i) => {
    const b = button(nav, name, () => {
      tab = i;
      d.dataset.activeTab = String(i);
      tabChanged?.(i as 0 | 1 | 2);
      search = "";
      render();
    });
    b.role = "tab";
    b.id = "management-tab-" + i;
    b.setAttribute("aria-controls", "management-panel");
    return b;
  });
  content.id = "management-panel";
  content.role = "tabpanel";
  let lastList: RoleListReceipt | undefined;
  let listResult = "";
  let disposeSort: (() => void) | undefined;
  d.addEventListener("close", () => disposeSort?.());
  function render() {
    disposeSort?.();
    disposeSort = undefined;
    tabs.forEach((b, i) => {
      b.setAttribute("aria-selected", String(tab === i));
      b.tabIndex = tab === i ? 0 : -1;
    });
    content.replaceChildren();
    const roles = registry(editor),
      order = roleOrder(roles),
      index = scriptIndex(editor.state.doc),
      used = new Map(index.roles.map(role => [role.id, role])),
      stats = new Map(order.map(id => {
        const role = used.get(id);
        return [id, { takes: role?.takes ?? 0, words: role?.words ?? 0, scenes: role?.scenes ?? [], used: index.roleReferences.has(id) }];
      }));
    const toolbar = el("div", content);
    toolbar.className = "management-tools";
    const searchInput = input(toolbar, "Suche", search, () => {});
    searchInput.oninput = guardDialogAction(toolbar, () => {
      search = searchInput.value;
      renderRows();
    });
    let renderRows = () => {};
    if (tab === 0) {
      const name = input(toolbar, "Neue Rolle", "", () => {});
      button(toolbar, "Rolle hinzufügen", () => {
        const n = uppercaseName(name.value.trim());
        if (
          !n ||
          order.some((id) => normalize(roles[id].name) === normalize(n))
        )
          return;
        const id = newId();
        roles[id] = { name: n };
        project.roleOrder = [...order, id];
        save();
        render();
      });
      button(toolbar, "Rollenliste einfügen …", () => roleListDialog(editor, receipt => {
        if (!scope.valid()) return;
        lastList = receipt; listResult = `${receipt.entries.length} ${receipt.entries.length === 1 ? "Rolle" : "Rollen"} aus der Liste angelegt.`;
        save(); render();
      }, d));
      if (lastList) button(toolbar, "Listenübernahme rückgängig", () => {
        const result = undoRoleList(editor, lastList!);
        listResult = `${result.removed} ${result.removed === 1 ? "Rolle" : "Rollen"} entfernt.` + (result.protected ? ` ${result.protected} inzwischen bearbeitete oder verwendete Rollen bleiben geschützt.` : "");
        if (!result.protected) lastList = undefined;
        save(); render();
      });
      if (listResult) { const result = el("p", content, listResult); result.setAttribute("role", "status"); }
      button(toolbar, "Alphabetisch sortieren", () => {
        project.roleOrder = [...order].sort((a, b) =>
          roles[a].name.localeCompare(roles[b].name, "de"),
        );
        save();
        render();
      });
      const t = table(
        content,
        ["Rollenname", "Umbenennen", "Löschen"],
        "role-table",
      );
      renderRows = () => {
        t.body.replaceChildren();
        for (const id of order.filter((id) =>
          normalize(roles[id].name).includes(normalize(search)),
        )) {
          const r = roles[id],
            tr = el("tr", t.body);
          tr.dataset.dragId = id;
          tr.tabIndex = 0;
          tr.setAttribute("aria-label", r.name);
          const cell = el("td", tr);
          const handle = el("span", cell, "⋮⋮");
          handle.className = "drag-handle";
          handle.title = "Rolle ziehen; Alt+Pfeil verschiebt";
          el("span", cell, r.name);
          const renameCell = el("td", tr);
          icon(renameCell, "Umbenennen: " + r.name, "rename", () => {
            renameCell.replaceChildren();
            const field = input(
              renameCell,
              "Neuer Rollenname",
              r.name,
              () => {},
            );
            button(renameCell, "Übernehmen", () => {
              const n = uppercaseName(field.value.trim());
              if (
                !n ||
                order.some(
                  (other) =>
                    other !== id &&
                    normalize(roles[other].name) === normalize(n),
                )
              ) {
                alert("Rollenname ist leer oder bereits vorhanden.");
                return;
              }
              renameRole(editor, id, n);
              save();
              render();
            });
            field.focus();
            field.select();
          });
          const remove = icon(
            el("td", tr),
            "Löschen: " + r.name,
            "delete",
            () => {
              const apps = project.applications!.filter(
                (app) => app.role === id,
              );
              if (
                (apps.length || assignment(id) || project.coordination?.[id]) &&
                !confirm(
                  `Die unbenutzte Rolle „${r.name}“ mit ihren Casting- und Koordinationsdaten löschen? Gemeinsame Personen bleiben erhalten.`,
                )
              )
                return;
              delete roles[id];
              delete speakers[id];
              delete project.final![id];
              delete project.coordination![id];
              project.applications = project.applications!.filter(
                (app) => app.role !== id,
              );
              project.roleOrder = order.filter((v) => v !== id);
              save();
              render();
            },
          );
          remove.disabled = stats.get(id)!.used;
          remove.title = remove.disabled
            ? "Im Skript verwendet – Inhalte bleiben geschützt"
            : remove.title;
          tr.onkeydown = (e) => {
            if (e.altKey && ["ArrowUp", "ArrowDown"].includes(e.key)) {
              e.preventDefault();
              const index = order.indexOf(id),
                at = e.key === "ArrowUp" ? order[index - 1] : order[index + 2];
              if (
                (e.key === "ArrowUp" && index === 0) ||
                (e.key === "ArrowDown" && index === order.length - 1)
              )
                return;
              project.roleOrder = orderMove(order, id, at);
              save();
              render();
            }
          };
        }
      };
      disposeSort = sortable(t.wrap, "tbody tr[data-drag-id]", (id, before) => {
        project.roleOrder = orderMove(order, id, before);
        save();
        render();
      });
      renderRows();
    } else if (tab === 1) {
      const filled = order.filter((id) => assignment(id)).length;
      el(
        "span",
        toolbar,
        `${order.length} Rollen · ${filled} besetzt · ${order.length - filled} offen`,
      ).className = "management-summary";
      choose(
        toolbar,
        "Besetzung",
        [
          ["all", "Alle"],
          ["open", "Offen"],
          ["filled", "Besetzt"],
        ],
        castFilter,
        (v) => {
          castFilter = v;
          renderRows();
        },
      );
      const split = el("div", content);
      split.className = "management-split";
      const t = table(
        split,
        ["Rolle", "Takes", "Szenen", "Bewerber", "Sprecher", "Status"],
        "casting-overview",
      );
      const details = el("section", split);
      details.className = "role-detail";
      details.setAttribute("aria-label", "Castingdetails");
      function detail(id: string) {
        selected = id;
        split.classList.remove("no-selection");
        details.replaceChildren();
        const r = roles[id],
          s = stats.get(id)!;
        el("h3", details, r.name);
        const fields = el("div", details);
        fields.className = "detail-fields";
        const description = area(
          fields,
          "Rollenbeschreibung",
          r.description ?? "",
          (v) => {
            r.description = v;
            save();
          },
        );
        description.rows = 2;
        input(fields, "Spielalter", r.age ?? "", (v) => {
          r.age = v;
          save();
        });
        input(fields, "Stimmprofil", r.voice ?? "", (v) => {
          r.voice = v;
          save();
        });
        el(
          "p",
          details,
          `${s.takes} ${s.takes === 1 ? "Take" : "Takes"} · ${s.words} ${s.words === 1 ? "Wort" : "Wörter"} · ${s.scenes.length} ${s.scenes.length === 1 ? "Szene" : "Szenen"}`,
        ).className = "role-statistics";
        const appearances = el("details", details);
        el("summary", appearances, `Szenenauftritte (${s.scenes.length})`);
        const sceneList = el("div", appearances);
        sceneList.className = "appearance-list";
        for (const number of s.scenes) {
          const scene = index.scenes.find((scene) => scene.number === number);
          if (!scene) continue;
          button(sceneList, `${number}. ${scene.title}`, () => {
            d.close();
            let i = 0;
            editor.state.doc.forEach((node, pos) => {
              if (i++ === scene.index)
                editor
                  .chain()
                  .focus()
                  .setTextSelection(pos + 1)
                  .scrollIntoView()
                  .run();
            });
          });
        }
        const assign = el("div", details);
        assign.className = "inline-form";
        const alias = input(
          assign,
          "Zugewiesener Sprecher / Forum-Alias",
          assignment(id),
          () => {},
        );
        alias.setAttribute("list", "management-people");
        const list = el("datalist", assign);
        list.id = "management-people";
        for (const p of Object.values(project.people!))
          el("option", list, p.alias).value = p.alias;
        button(assign, "Direkt zuweisen", () => {
          const value = alias.value.trim();
          if (!value) return;
          project.final![id] = person(value);
          speakers[id] = value;
          save();
          render();
        });
        if (assignment(id))
          button(assign, "Zuordnung aufheben", () => {
            delete project.final![id];
            delete speakers[id];
            save();
            render();
          });
        el("h4", details, "Bewerbungen");
        const add = el("div", details);
        add.className = "inline-form";
        const applicant = input(add, "Forum-Alias", "", () => {});
        applicant.setAttribute("list", "management-people");
        button(add, "Bewerbung hinzufügen", () => {
          if (!applicant.value.trim()) return;
          const pid = person(applicant.value);
          let app = project.applications!.find(
            (app) => app.role === id && app.person === pid,
          );
          if (!app) {
            app = { id: newId(), role: id, person: pid };
            project.applications!.push(app);
          }
          appSelected = app.id;
          save();
          render();
        });
        const apps = project.applications!.filter((app) => app.role === id);
        const at = table(
          details,
          ["Forum-Alias", "Favorit", "Besetzung", "Entfernen"],
          "casting-table",
        );
        for (const app of apps) {
          const p = project.people![app.person];
          if (!p) continue;
          const row = el("tr", at.body);
          row.dataset.appId = app.id;
          row.setAttribute("aria-selected", String(appSelected === app.id));
          button(el("td", row), p.alias, () => {
            appSelected = app.id;
            detail(id);
          });
          toggle(el("td", row), "Favorit: " + p.alias, !!app.favorite, (v) => {
            app.favorite = v;
            save();
          });
          button(
            el("td", row),
            project.final![id] === app.person ? "Besetzt ✓" : "Besetzen",
            () => {
              project.final![id] = app.person;
              speakers[id] = p.alias;
              save();
              render();
            },
          );
          icon(
            el("td", row),
            "Bewerbung entfernen: " + p.alias,
            "delete",
            () => {
              project.applications = project.applications!.filter(
                (v) => v.id !== app.id,
              );
              save();
              render();
            },
          );
        }
        const app = apps.find((app) => app.id === appSelected);
        if (app) {
          const p = project.people![app.person],
            box = el("div", details);
          box.className = "detail-fields applicant-detail";
          input(box, "Forum-Alias bearbeiten", p.alias, (v) => {
            const n = v.trim();
            if (
              !n ||
              Object.entries(project.people!).some(
                ([pid, person]) =>
                  pid !== app.person &&
                  normalize(person.alias) === normalize(n),
              )
            ) {
              alert("Alias leer oder bereits vergeben.");
              return;
            }
            const old = p.alias;
            p.alias = n;
            for (const [rid, pid] of Object.entries(project.final!))
              if (pid === app.person) speakers[rid] = n;
            for (const credit of project.credits!)
              if (
                credit.personId === app.person ||
                normalize(credit.person) === normalize(old)
              )
                credit.person = n;
            save();
            render();
          });
          input(box, "Tatsächlicher Name (optional)", p.realName ?? "", (v) => {
            p.realName = v;
            save();
          });
          area(box, "Hörproben / Links", p.samples ?? "", (v) => {
            p.samples = v;
            save();
          }).rows = 2;
          area(box, "Persönliche Castingnotizen", app.notes ?? "", (v) => {
            app.notes = v;
            save();
          }).rows = 2;
        }
      }
      renderRows = () => {
        t.body.replaceChildren();
        const visible = order.filter(
          (id) =>
            normalize(roles[id].name + " " + assignment(id)).includes(
              normalize(search),
            ) &&
            (castFilter === "all" ||
              (castFilter === "open" && !assignment(id)) ||
              (castFilter === "filled" && !!assignment(id))),
        );
        for (const id of visible) {
          const s = stats.get(id)!,
            tr = el("tr", t.body);
          tr.dataset.roleId = id;
          tr.tabIndex = 0;
          tr.setAttribute("aria-selected", String(selected === id));
          for (const value of [
            roles[id].name,
            String(s.takes),
            String(s.scenes.length),
            String(
              project.applications!.filter((app) => app.role === id).length,
            ),
            assignment(id) || "–",
            assignment(id) ? "Besetzt" : "Offen",
          ])
            el("td", tr, value);
          tr.onclick = guardDialogAction(t.body, () => {
            detail(id);
            for (const row of t.body.querySelectorAll("tr"))
              row.setAttribute(
                "aria-selected",
                String((row as HTMLElement).dataset.roleId === id),
              );
          });
          tr.onkeydown = (e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              tr.click();
            }
          };
        }
        if (selected && visible.includes(selected)) detail(selected);
        else {
          split.classList.add("no-selection");
          details.replaceChildren();
          el(
            "p",
            details,
            "Rolle auswählen, um Details und Bewerbungen zu bearbeiten.",
          );
        }
      };
      renderRows();
    } else {
      choose(
        toolbar,
        "Koordinationsstatus",
        [
          ["all", "Alle"],
          ["pending", "Takes offen"],
          ["done", "Takes eingereicht"],
        ],
        stateFilter,
        (v) => {
          stateFilter = v;
          renderRows();
        },
      );
      button(toolbar, "Sprechaufgabe hinzufügen", () => {
        const box = el("div", content);
        box.className = "inline-form credit-form";
        const task = input(box, "Aufgabe ohne Skriptrolle", "", () => {}),
          alias = input(box, "Sprecher / Forum-Alias", "", () => {});
        button(box, "Aufgabe übernehmen", () => {
          if (!task.value.trim()) return;
          const value = alias.value.trim();
          project.credits!.push({
            id: newId(),
            task: task.value.trim(),
            person: value,
            ...(value ? { personId: person(value) } : {}),
            state: {},
          });
          save();
          render();
        });
      });
      const t = table(
        content,
        [
          "Rolle / Aufgabe",
          "Sprecher / Forum-Alias",
          "Angeschrieben",
          "Zusage",
          "Skript & Info verschickt",
          "Takes eingereicht",
          "Details",
        ],
        "coordination-table",
      );
      const detail = el("section", content);
      detail.className = "coordination-detail";
      function extra(id: string, name: string, state: Coordination) {
        coordSelected = id;
        detail.replaceChildren();
        el("h3", detail, name);
        const fields = el("div", detail);
        fields.className = "detail-fields";
        input(
          fields,
          "Termin",
          state.deadline ?? "",
          (v) => {
            state.deadline = v;
            save();
          },
          "date",
        );
        area(fields, "Retakes", state.retakes ?? "", (v) => {
          state.retakes = v;
          save();
        }).rows = 2;
        area(fields, "Koordinationsnotizen", state.notes ?? "", (v) => {
          state.notes = v;
          save();
        }).rows = 2;
      }
      renderRows = () => {
        t.body.replaceChildren();
        detail.replaceChildren();
        const rows = order
          .filter((id) => assignment(id))
          .map((id) => ({
            id,
            name: roles[id].name,
            alias: assignment(id),
            state: (project.coordination![id] ??= {}),
          }));
        for (const c of project.credits!)
          rows.push({
            id: c.id,
            name: c.task,
            alias: c.person,
            state: c.state,
          });
        for (const row of rows) {
          if (
            !normalize(row.name + " " + row.alias).includes(
              normalize(search),
            ) ||
            (stateFilter === "pending" && row.state.submitted) ||
            (stateFilter === "done" && !row.state.submitted)
          )
            continue;
          const tr = el("tr", t.body);
          tr.dataset.roleId = row.id;
          el("td", tr, row.name);
          el("td", tr, row.alias);
          for (const [key, label] of [
            ["contacted", "Angeschrieben"],
            ["confirmed", "Zusage"],
            ["sent", "Skript & Info verschickt"],
            ["submitted", "Takes eingereicht"],
          ] as const)
            toggle(
              el("td", tr),
              label + ": " + row.name,
              !!row.state[key],
              (v) => {
                row.state[key] = v;
                save();
              },
            );
          button(el("td", tr), "Details", () =>
            extra(row.id, row.name, row.state),
          );
          if (coordSelected === row.id) extra(row.id, row.name, row.state);
        }
      };
      renderRows();
    }
  }
  nav.onkeydown = (e) => {
    const current = tabs.indexOf(document.activeElement as HTMLButtonElement);
    if (current >= 0 && ["ArrowLeft", "ArrowRight"].includes(e.key)) {
      e.preventDefault();
      const next = (current + (e.key === "ArrowRight" ? 1 : -1) + 3) % 3;
      tabs[next].click();
      tabs[next].focus();
    }
  };
  d.dataset.activeTab = String(initialTab);
  render();
}
export function locations(editor: Editor) {
  const { dialog: d } = documentModal("Schauplätze", false);
  d.classList.add("locations-dialog");
  const filter = input(d, "Schauplätze filtern", "", () => {});
  const t = table(d, ["Szene / Schauplatz"], "location-table");
  const doc = fromEditor(editor.getJSON()),
    scenes = analyze(doc).scenes;
  const rows = scenes.map((scene) => {
    const tr = el("tr", t.body);
    button(el("td", tr), scene.title || "Neue Szene", () => {
      d.close();
      let i = 0;
      editor.state.doc.forEach((node, pos) => {
        if (i++ === scene.index)
          editor
            .chain()
            .focus()
            .setTextSelection(pos + 1)
            .scrollIntoView()
            .run();
      });
    });
    return { tr, title: scene.title };
  });
  filter.oninput = guardDialogAction(d, () => {
    for (const r of rows)
      r.tr.hidden = !normalize(r.title).includes(normalize(filter.value));
  });
}
