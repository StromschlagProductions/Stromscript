import type { Editor } from "@tiptap/core";
import { project, type CastingTextData } from "./model";
import { scriptIndex } from "./script-index";
import { documentModal } from "./document-dialog";
import { el, button, input, area, choose, check } from "./dialog";
import { guardDialogAction } from "./dialog-guards";
import { download } from "./download";
import { outputFilename } from "./output-filename";
import { formatCastingCall, type CastingFormat, type CastingCall } from "./casting-text-format";
import "./casting-text.css";

export function castingText(editor: Editor, persist: () => unknown, host?: HTMLElement) {
  const { dialog: d, scope } = documentModal("Castingtexte", true, host); d.classList.add("casting-text-dialog");
  const config = (): CastingTextData => project.castingText && typeof project.castingText === "object" && !Array.isArray(project.castingText) ? project.castingText : {};
  const string = (key: keyof CastingTextData) => typeof config()[key] === "string" ? config()[key] as string : "";
  const ids = (key: "roleIds" | "takeIds") => Array.isArray(config()[key]) ? config()[key]!.filter(id => typeof id === "string") : [];
  const save = (patch: Partial<CastingTextData>) => {
    if (!scope.valid()) return;
    project.castingText = { ...config(), ...patch }; void persist();
    window.dispatchEvent(new Event("strom-project-changed"));
  };
  const settings = el("details", d); el("summary", settings, "Angaben zum Casting-Aufruf (optional)");
  const fields = el("div", settings); fields.className = "casting-call-fields";
  for (const [key, title] of [["intro", "Einleitung"], ["genre", "Genre"], ["duration", "Geplante Laufzeit"], ["production", "Produktion"], ["editing", "Lektorat"], ["conditions", "Aufnahme und Bewerbung"], ["contact", "Kontakt"], ["deadline", "Bewerbungsfrist"], ["coverUrl", "Öffentliche Titelbildadresse (HTTPS)"]] as const)
    if (["intro", "conditions"].includes(key)) area(fields, title, string(key), value => save({ [key]: value }));
    else input(fields, title, string(key), value => save({ [key]: value }));
  const roleArea = el("section", d); el("h3", roleArea, "Rollen und Probetexte auswählen");
  const currentRoles = () => {
    const used = scriptIndex(editor.state.doc).roles;
    const result = new Map(Object.entries(project.roles ?? {}).map(([id, role]) => [id, { ...role, id, takes: 0 }]));
    for (const role of used) result.set(role.id, { ...project.roles?.[role.id], ...role });
    return [...result.values()].sort((a, b) => a.name.localeCompare(b.name, "de"));
  };
  const roles = currentRoles();
  let selected = Array.isArray(config().roleIds) ? ids("roleIds") : roles.filter(role => !project.final?.[role.id]).map(role => role.id);
  function samples(roleId: string) {
    const index = scriptIndex(editor.state.doc);
    return index.takes.filter(take => index.blocks[take.block].node.attrs.role === roleId).map(take => {
      const lines: string[] = [];
      for (let i = take.block + 1; i < index.blocks.length && ![0, 2].includes(index.blocks[i].node.attrs.kind); i++) {
        const block = index.blocks[i];
        if (block.node.attrs.kind === 3) lines.push(block.text);
        if (block.node.attrs.kind === 4 && block.text.trim()) lines.push("(" + block.text.replace(/^\(+|\)+$/g, "") + ")");
      }
      return { id: index.blocks[take.block].node.attrs.id as string, text: `Take ${take.number}\n` + lines.join("\n") };
    });
  }
  for (const role of roles) {
    const row = el("div", roleArea); row.className = "casting-role-choice";
    check(row, `Castingrolle: ${role.name}`, selected.includes(role.id), value => {
      selected = value ? [...new Set([...selected, role.id])] : selected.filter(id => id !== role.id); save({ roleIds: selected });
    });
    el("span", row, `${role.takes} ${role.takes === 1 ? "Take" : "Takes"} · ${project.final?.[role.id] ? "besetzt" : "offen"}`).className = "secondary";
    const details = el("details", row); el("summary", details, `Probetakes für ${role.name}`);
    let rendered = false;
    details.ontoggle = guardDialogAction(d, () => {
      if (!details.open || rendered) return; rendered = true;
      const options = samples(role.id), controls = el("div", details), list = el("div", details); let offset = 0;
      const draw = () => {
        controls.replaceChildren(); list.replaceChildren();
        el("span", controls, options.length ? `${offset + 1}–${Math.min(offset + 20, options.length)} von ${options.length}` : "Keine Dialogtakes für diese Rolle.");
        if (offset) button(controls, "Zurück", () => { offset -= 20; draw(); });
        if (offset + 20 < options.length) button(controls, "Weitere Takes", () => { offset += 20; draw(); });
        for (const sample of options.slice(offset, offset + 20)) check(list, sample.text.length > 180 ? sample.text.slice(0, 180) + " … (Ausgabe vollständig)" : sample.text, ids("takeIds").includes(sample.id), value => {
          const picked = ids("takeIds"); save({ takeIds: value ? [...new Set([...picked, sample.id])] : picked.filter(id => id !== sample.id) });
        });
      }; draw();
    });
  }
  if (!roles.length) el("p", roleArea, "Noch keine Rollen vorhanden. Rollen im Skript oder unter Rollen & Besetzung anlegen.");
  const controls = el("div", d); controls.className = "casting-call-controls";
  const format = choose(controls, "Ausgabeformat", [["bbcode", "BBCode · Forum"], ["html", "HTML"], ["text", "Klartext"]], "bbcode", () => load());
  let shownFormat: CastingFormat = "bbcode", loaded = false;
  const output = area(d, "Bearbeitbarer Castingtext", "", value => save({ drafts: { ...config().drafts, [shownFormat]: value } })); output.rows = 18;
  const status = el("p", d); status.role = "status";
  const load = () => {
    if (loaded && output.value !== config().drafts?.[shownFormat] && (output.value || typeof config().drafts?.[shownFormat] === "string")) save({ drafts: { ...config().drafts, [shownFormat]: output.value } });
    shownFormat = format.value as CastingFormat; loaded = true;
    const draft = config().drafts?.[shownFormat]; output.value = typeof draft === "string" ? draft : "";
  };
  button(controls, "Castingtext erzeugen", () => {
    if (output.value && !confirm("Den vorhandenen Text dieser Ausgabe neu erzeugen? Eigene Änderungen werden ersetzt.")) return;
    if (!scope.valid()) return;
    const data: CastingCall = { name: scope.owner.name, roles: [] };
    for (const key of ["intro", "genre", "duration", "production", "editing", "conditions", "contact", "deadline", "coverUrl"] as const) data[key] = string(key);
    const picked = new Set(ids("takeIds"));
    data.roles = currentRoles().filter(role => selected.includes(role.id)).map(role => ({ name: role.name, takes: role.takes, age: role.age, voice: role.voice, description: role.description, assigned: !!project.final?.[role.id], samples: picked.size ? samples(role.id).filter(sample => picked.has(sample.id)).map(sample => sample.text) : [] }));
    if (!data.roles.length) { status.textContent = "Bitte mindestens eine Rolle auswählen."; return; }
    try {
      output.value = formatCastingCall(data, format.value as CastingFormat);
      save({ roleIds: selected, drafts: { ...config().drafts, [format.value]: output.value } }); status.textContent = "Castingtext erzeugt. Vor dem Weitergeben prüfen und bei Bedarf bearbeiten.";
    } catch (error) { status.textContent = error instanceof Error ? error.message : String(error); }
  });
  button(controls, "Kopieren", () => {
    const text = output.value; if (!text) { status.textContent = "Zuerst einen Castingtext erzeugen oder eingeben."; return; }
    void navigator.clipboard.writeText(text).then(() => { if (scope.valid()) status.textContent = "Castingtext kopiert."; }, () => { if (scope.valid()) status.textContent = "Kopieren nicht verfügbar. Text markieren oder exportieren."; });
  });
  button(controls, "Exportieren …", () => {
    const text = output.value, html = format.value === "html";
    if (!text) { status.textContent = "Zuerst einen Castingtext erzeugen oder eingeben."; return; }
    save({ drafts: { ...config().drafts, [format.value]: text } });
    void Promise.resolve(download(text, outputFilename(scope.owner.name, html ? "html" : "txt", `Casting ${format.value === "bbcode" ? "BBCode" : html ? "HTML" : "Klartext"}`), html ? "text/html;charset=utf-8" : "text/plain;charset=utf-8")).catch(error => { if (scope.valid()) status.textContent = "Export fehlgeschlagen: " + String(error); });
  });
  load();
}
