import type { Document } from "./model";
import {projectNarrative,projectNarrativeId} from './narrative-timeline/library';

export const authorLayoutKeys = ["profile", "customLayouts", "font", "colors", "takePosition", "cast", "castAlignment"] as const;
/** Compatibility is applied once when loading an old workspace, never by a
 * serializer or Undo. Existing author fields always win over the old cache. */
export function restoreLegacyView(document: Document, view: Record<string, unknown>) {
  const layout = document.project?.layout ?? {};
  const missing = Object.fromEntries(authorLayoutKeys.filter(key => !(key in layout) && view[key] !== undefined).map(key => [key, view[key]]));
  const restored = Object.keys(missing).length ? { ...document, version: 2 as const,
    project: { ...document.project, layout: { ...structuredClone(missing), ...layout } } } : document;
  return { document: restored, view: deviceView(view) };
}
/** Unknown device fields survive; the known author fields have one source. */
export function deviceView(view: Record<string, unknown>) {
  return Object.fromEntries(Object.entries(view).filter(([key]) => !(authorLayoutKeys as readonly string[]).includes(key)));
}
export function viewProjection(document: Document, view: Record<string, unknown>):Record<string,any> {
  const layout = document.project?.layout ?? {};
  const narrative=projectNarrative(document.project?.forgePlan);
  return { ...deviceView(view),...(narrative!==undefined?{narrativeTimeline:narrative,narrativeLibraryId:projectNarrativeId(document.project?.forgePlan)}:{}), ...Object.fromEntries(authorLayoutKeys.filter(key => key in layout).map(key => [key, layout[key]])) };
}
