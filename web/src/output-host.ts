import { documentVocabulary } from "./acoustic-role-names";
import { outputFontMetricRounding } from "./font-metrics";
import { outputOriginalFonts, captureOutputFonts } from "./original-fonts";
import type { Document } from "./model";
import type { output, Profile } from "./output";
import { operationWork } from "./operation-work";

export interface OutputRequest {
  document: Document;
  profile: Profile;
  font?: ArrayBuffer;
  highlight?: string;
  options?: Parameters<typeof output>[4];
}
export interface OutputResult { bytes: Uint8Array; pageCount: number; scriptPageCount: number; overview?: import("./output").OverviewPlan }
export class OutputCancelled extends Error {
  constructor() { super("Ausgabe abgebrochen."); }
}
type Job = { id: number; request: OutputRequest; resolve: (value: OutputResult) => void; reject: (error: Error) => void };
const pending: Job[] = [];
const owner = {};
let active: Job | undefined, worker: Worker | undefined, timer: ReturnType<typeof setTimeout> | undefined;
let sequence = 0, suspended = false, tasks = 0, epoch = 0;
let commandTail: Promise<unknown> = Promise.resolve();
const busy = () => Error("Es laufen bereits zwei Ausgaben. Bitte deren Abschluss abwarten.");
function stopWorker() { clearTimeout(timer); timer = undefined; worker?.terminate(); worker = undefined; }
function finish(job: Job, error?: Error, result?: OutputResult) {
  if (active !== job) return;
  stopWorker(); active = undefined;
  if (error) job.reject(error); else job.resolve(result!);
  start();
}
function start() {
  if (active || suspended || !pending.length) return;
  const job = active = pending.shift()!;
  try {
    const current = worker = new Worker(new URL("./output-worker.ts", import.meta.url), { type: "module" });
    current.onmessage = event => {
      if (active !== job || event.data?.id !== job.id) return;
      const { ok, bytes, pageCount, scriptPageCount, overview, message } = event.data;
      if (ok && bytes instanceof Uint8Array && Number.isInteger(pageCount) && Number.isInteger(scriptPageCount))
        finish(job, undefined, { bytes, pageCount, scriptPageCount, overview });
      else finish(job, Error(typeof message === "string" ? message : "Ungültiges PDF-Ergebnis."));
    };
    current.onerror = event => { event.preventDefault(); finish(job, Error("Die PDF-Erzeugung ist fehlgeschlagen. Das Dokument bleibt erhalten.")); };
    current.onmessageerror = () => finish(job, Error("Das PDF-Ergebnis konnte nicht übertragen werden."));
    timer = setTimeout(() => finish(job, Error("Die PDF-Erzeugung hat zu lange gedauert. Bitte erneut versuchen.")), 120000);
    const deliver=()=>{if(active===job&&worker===current)current.postMessage({id:job.id,request:job.request});};
    // The document/options/font bytes are already frozen. Resolve only the
    // device engine policy and frozen original resources before delivery.
    void Promise.all([
      outputFontMetricRounding(),
      job.request.document.project?.cover?.enabled&&job.request.document.project.cover.items.some(i=>i.type==='text'&&i.font&&i.font!=='Courier Prime')
        ?outputOriginalFonts(job.request.document,job.request.options?.originalFonts):Promise.resolve(job.request.options?.originalFonts),
    ]).then(([fontMetricRounding,originalFonts])=>{
      if(active!==job||worker!==current)return;
      job.request.options={...job.request.options,fontMetricRounding,originalFonts};deliver();
    }).catch(error=>finish(job,error));
  } catch (error) { finish(job, error instanceof Error ? error : Error("PDF-Worker nicht verfügbar.")); }
}
/** Freeze the explicit output intent before queuing. Import sources and unrelated
 * project state are not consumed by the PDF generator. No live editor is retained. */
export function generateOutput(request: OutputRequest): Promise<OutputResult> {
  if (suspended) return Promise.reject(new OutputCancelled());
  if (pending.length + (active ? 1 : 0) >= 2) return Promise.reject(busy());
  let frozen: OutputRequest;
  try {
    frozen = captureOutputRequest(request);
  } catch (error) { return Promise.reject(error); }
  return new Promise((resolve, reject) => {
    pending.push({ id: ++sequence, request: frozen, resolve, reject }); start();
  });
}
/** Both explicit exports and read-only previews transfer only output data.
 * Large retained import sources and private management records stay out. */
export function captureOutputRequest(request: OutputRequest): OutputRequest {
  const doc = request.document;
  return structuredClone({ ...request, options: { ...request.options,
    originalFonts: request.options?.originalFonts ?? captureOutputFonts(doc),
    acousticRoleNames: documentVocabulary(doc) },
    document: { format: doc.format, version: doc.version, blocks: doc.blocks, speakers: doc.speakers,
      project: doc.project ? { cover: doc.project.cover, roleExtensions: doc.project.roleExtensions,
        layout: { sceneStartNewPage: doc.project.layout?.sceneStartNewPage, castAlignment: doc.project.layout?.castAlignment } } : undefined } });
}
/** Covers generation AND delivery (including the native file chooser/write).
 * Window close waits for the entire accepted command, with no gap between phases.
 * One active command and one accepted command; delivery is serialized too.
 * Callers capture their input before entering this lane. Explicit requests are
 * never silently coalesced or replaced by another document. */
export function outputTask<T>(action: () => Promise<T>): Promise<T> {
  if (suspended) return Promise.reject(new OutputCancelled());
  if (tasks >= 2) return Promise.reject(busy());
  tasks++;
  const ticket = epoch;
  const result = commandTail.catch(() => {}).then(() => {
    if (suspended || ticket !== epoch) throw new OutputCancelled();
    return action();
  });
  commandTail = result.then(() => {}, () => {});
  return operationWork.track(owner, result.finally(() => { tasks--; }));
}
export function disposeOutput() {
  suspended = true; epoch++; stopWorker();
  active?.reject(new OutputCancelled()); active = undefined;
  for (const job of pending.splice(0)) job.reject(new OutputCancelled());
}
window.addEventListener("pagehide", disposeOutput);
window.addEventListener("pageshow", () => { suspended = false; });
