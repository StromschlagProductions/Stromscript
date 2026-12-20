import { activeEntry } from "./workspace";
import type { Channel } from "./role-solo";

// Presentation only: bound to an Entry incarnation, never to project data.
const documents = new WeakMap<object, { selected: Set<Channel>; size: "small" | "large" }>();
const empty = { selected: new Set<Channel>(), size: "small" as "small" | "large" };
let active = false;
export const overviewActive = () => active;
export function overviewState() {
  const owner = activeEntry();
  if (!owner) return empty;
  let state = documents.get(owner);
  if (!state) { state = { selected: new Set(), size: "small" }; documents.set(owner, state); }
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
