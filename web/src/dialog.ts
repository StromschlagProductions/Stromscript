import { presentDialog } from "./window-frame";
export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  parent: Element,
  value?: string,
) {
  const n = document.createElement(tag);
  if (value !== undefined) n.textContent = value;
  // Async builders still target the dialog; its content belongs in the shared
  // scroll body once chrome has been mounted. Embedded areas have no such body.
  (parent instanceof HTMLDialogElement ? parent.querySelector(':scope > .window-body') ?? parent : parent).append(n);
  return n;
}
export function button(parent: Element, label: string, action: () => void) {
  const b = el("button", parent, label);
  if (["Speichern", "Übernehmen", "Anwenden", "Rollen übernehmen", "Speicherort speichern"].includes(label)) b.classList.add("window-primary");
  b.onclick = guardDialogAction(parent, action);
  return b;
}
export function input(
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
  i.onchange = guardDialogAction(parent, () => change(i.value));
  return i;
}
export function area(
  parent: Element,
  label: string,
  value: string,
  change: (v: string) => void,
) {
  const l = el("label", parent, label),
    i = el("textarea", l);
  i.value = value;
  i.setAttribute("aria-label", label);
  i.onchange = guardDialogAction(parent, () => change(i.value));
  return i;
}
export function choose(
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
  s.onchange = guardDialogAction(parent, () => change(s.value));
  return s;
}
export function modal(title: string, host?: HTMLElement) {
  const d = el("dialog", host ?? document.body);
  d.className = "project-dialog";
  d.setAttribute("aria-label", title);
  if (!host) button(d, "Schließen", () => d.close());
  d.addEventListener("close", () => d.remove());
  el("h2", d, title);
  if (host) { d.classList.add("workspace-dialog"); d.show(); }
  else presentDialog(d);
  return d;
}
export function check(
  parent: Element,
  label: string,
  value: boolean,
  change: (v: boolean) => void,
) {
  const l = el("label", parent),
    i = el("input", l);
  i.type = "checkbox";
  i.checked = value;
  i.onchange = guardDialogAction(parent, () => change(i.checked));
  el("span", l, label);
}
import { guardDialogAction } from "./dialog-guards";
