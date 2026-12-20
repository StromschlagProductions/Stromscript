import { activeEntry } from "./workspace";
import type { Channel } from "./role-solo";

// Presentation only: bound to an Entry incarnation, never to project data.
const documents = new WeakMap<object, { selected: Set<Channel> }>();
const empty = { selected: new Set<Channel>() };
export type OverviewSize = "small" | "large";
const sizeKey = "stromscript-overview-size";
let size: OverviewSize = "small";
try { if (localStorage.getItem(sizeKey) === "large") size = "large"; } catch { /* Device preference only. */ }
export const overviewSize = () => size;
export function setOverviewSize(value: OverviewSize) {
  size = value;
  try { localStorage.setItem(sizeKey, value); } catch { /* The current session still works. */ }
  window.dispatchEvent(new Event("strom-overview-size"));
}
let active = false;
export const overviewActive = () => active;
export function overviewState() {
  const owner = activeEntry();
  if (!owner) return empty;
  let state = documents.get(owner);
  if (!state) { state = { selected: new Set() }; documents.set(owner, state); }
  return state;
}
export function setOverview(value: boolean) {
  active = value;
  document.body.classList.toggle("page-overview", value);
  window.dispatchEvent(new Event("strom-overview"));
}
export function toggleHighlight(channel: Channel) {
  const selected = overviewState().selected;
  if (!selected.delete(channel)) selected.add(channel);
  window.dispatchEvent(new Event("strom-overview-highlights"));
}
