import { test, expect } from "@playwright/test";
import { ready } from "./helpers/drive";

test("explicit output requests keep their snapshots, bound queued work and release workers on failure and page lifetime", async ({ page }) => {
  await ready(page);
  const result = await page.evaluate(async () => {
    const state = window as any, RealWorker = Worker;
    state.outputWorkers = [];
    state.Worker = function(url: URL, options: WorkerOptions) {
      if (!String(url).includes("output-worker")) return new RealWorker(url, options);
      let delivered!:()=>void;const sentReady=new Promise<void>(resolve=>delivered=resolve);
      const worker = { onmessage: null as any,sentReady, terminate() { (this as any).terminated = true; }, postMessage(message: any) { (this as any).sent = message;delivered(); } };
      state.outputWorkers.push(worker); return worker;
    };
    const h = await import("/Stromscript/src/output-host.ts" as string);
    const request = (text: string) => ({ document: { format: "stromscript", version: 2,
      blocks: [{ id: text, kind: 1, runs: [[text, false, false]] }], speakers: { role: "SYNTH" },
      sourceImport: { xml: "SYNTHETIC PRIVATE SOURCE" },
      project: { people: { hidden: { alias: "PRIVATE SYNTH ALIAS" } }, roleExtensions: ["OFF"],
        layout: { sceneStartNewPage: true, colors: { 1: "#123456" } } } },
      profile: "classic", options: { cast: true, colors: { 1: "#123456" } }, font: new Uint8Array([1, 2, 3]).buffer });
    const a = request("A"), b = request("B");
    const first = h.generateOutput(a).catch((error: Error) => error.message), second = h.generateOutput(b);
    b.document.blocks[0].runs[0][0] = "MUTATED"; b.options.colors[1] = "#ffffff"; new Uint8Array(b.font)[0] = 9;
    const third = await h.generateOutput(request("C")).catch((error: Error) => error.message);
    const wa = state.outputWorkers[0];await wa.sentReady;
    const snapshotA = wa.sent.request;
    wa.onmessage({ data: { id: wa.sent.id, ok: false, message: "SYNTHETIC OUTPUT FAILURE" } });
    const firstError = await first, wb = state.outputWorkers[1];await wb.sentReady;
    const snapshotB = wb.sent.request;
    wb.onmessage({ data: { id: wb.sent.id, ok: true, bytes: new Uint8Array([37, 80, 68, 70]), pageCount: 2, scriptPageCount: 2 } });
    const pdf = await second;
    const outstanding = h.generateOutput(request("D")).catch((error: Error) => error instanceof h.OutputCancelled);
    const wc = state.outputWorkers[2];await wc.sentReady;
    window.dispatchEvent(new PageTransitionEvent("pagehide", { persisted: true }));
    const cancelled = await outstanding, suspended = await h.generateOutput(request("E")).catch((error: Error) => error instanceof h.OutputCancelled);
    window.dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true }));
    const resumed = h.generateOutput(request("F")), wd = state.outputWorkers[3];await wd.sentReady;
    // A reply from the cancelled incarnation must not finish the new request.
    wc.onmessage({ data: { id: wc.sent.id, ok: true, bytes: new Uint8Array([0]), pageCount: 1, scriptPageCount: 1 } });
    wd.onmessage({ data: { id: wd.sent.id, ok: true, bytes: new Uint8Array([37, 80, 68, 70]), pageCount: 3, scriptPageCount: 3 } });
    return { snapshotA, snapshotB, fontB: [...new Uint8Array(snapshotB.font)], third, firstError,
      pages: pdf.pageCount, cancelled, suspended, resumed: (await resumed).pageCount,
      allTerminated: state.outputWorkers.every((worker: any) => worker.terminated) };
  });
  expect(result.snapshotA.document.sourceImport).toBeUndefined();
  expect(result.snapshotA.document.project.people).toBeUndefined();
  expect(result.snapshotB.document.blocks[0].runs[0][0]).toBe("B");
  expect(result.snapshotB.options.colors[1]).toBe("#123456");
  expect(result.fontB).toEqual([1, 2, 3]);
  expect(result.third).toContain("bereits zwei Ausgaben");
  expect(result.firstError).toBe("SYNTHETIC OUTPUT FAILURE");
  expect(result).toMatchObject({ pages: 2, cancelled: true, suspended: true, resumed: 3, allTerminated: true });
});

test("native close barriers include the entire output delivery and reject excess explicit tasks visibly", async ({ page }) => {
  await ready(page);
  const result = await page.evaluate(async () => {
    const h = await import("/Stromscript/src/output-host.ts" as string), { operationWork } = await import("/Stromscript/src/operation-work.ts" as string);
    let a!: () => void, b!: () => void, called = false, closed = false;
    const first = h.outputTask(() => new Promise(resolve => a = () => resolve("A")));
    const second = h.outputTask(() => new Promise(resolve => b = () => resolve("B")));
    const excess = await h.outputTask(async () => { called = true; }).catch((error: Error) => error.message);
    const closing = operationWork.waitAll().then(() => { closed = true; });
    const secondStartedEarly = !!b;
    a(); await first; await Promise.resolve();
    const afterFirst = closed;
    b(); await second; await closing;
    return { excess, called, afterFirst, secondStartedEarly, closed, retry: await h.outputTask(async () => "C") };
  });
  expect(result).toEqual({ excess: "Es laufen bereits zwei Ausgaben. Bitte deren Abschluss abwarten.", called: false, afterFirst: false, secondStartedEarly: false, closed: true, retry: "C" });
});

test("queued exports retain the document, profile and project filename chosen at the click even after another tab becomes active", async ({ page }) => {
  const names: string[] = []; page.on("download", file => names.push(file.suggestedFilename()));
  await ready(page);
  await page.evaluate(async () => {
    const state = window as any, RealWorker = Worker;
    state.outputWorkers = [];
    state.Worker = function(url: URL, options: WorkerOptions) {
      if (!String(url).includes("output-worker")) return new RealWorker(url, options);
      const worker = { terminate() {}, postMessage(message: any) { (this as any).sent = message; } };
      state.outputWorkers.push(worker); return worker;
    };
    const w = await import("/Stromscript/src/workspace.ts" as string), m = await import("/Stromscript/src/model.ts" as string);
    const add = (name: string, profile: string) => w.addDocument({ format: "stromscript", version: 2,
      project: { layout: { profile } }, blocks: [{ id: m.newId(), kind: 1, runs: [[name, false, false]] }] }, name);
    add("DOKUMENT A", "classic"); document.querySelector<HTMLButtonElement>("#pdf")!.click();
    add("DOKUMENT B", "compact"); document.querySelector<HTMLButtonElement>("#pdf")!.click();
    add("DOKUMENT C", "classic");
  });
  await page.waitForFunction(() => (window as any).outputWorkers[0]?.sent);
  const first = await page.evaluate(() => {
    const worker = (window as any).outputWorkers[0], request = worker.sent.request;
    worker.onmessage({ data: { id: worker.sent.id, ok: true, bytes: new Uint8Array([37, 80, 68, 70]), pageCount: 1, scriptPageCount: 1 } });
    return { text: request.document.blocks[0].runs[0][0], profile: request.profile };
  });
  await page.waitForFunction(() => (window as any).outputWorkers[1]?.sent);
  const second = await page.evaluate(async () => {
    const worker = (window as any).outputWorkers[1], request = worker.sent.request;
    worker.onmessage({ data: { id: worker.sent.id, ok: true, bytes: new Uint8Array([37, 80, 68, 70]), pageCount: 1, scriptPageCount: 1 } });
    await (await import("/Stromscript/src/operation-work.ts" as string)).operationWork.waitAll();
    return { text: request.document.blocks[0].runs[0][0], profile: request.profile };
  });
  expect(first).toEqual({ text: "DOKUMENT A", profile: "classic" });
  expect(second).toEqual({ text: "DOKUMENT B", profile: "compact" });
  await expect.poll(() => names).toEqual(["DOKUMENT A.pdf", "DOKUMENT B.pdf"]);
  await expect(page.locator(".tiptap")).toHaveText("DOKUMENT C");
});
