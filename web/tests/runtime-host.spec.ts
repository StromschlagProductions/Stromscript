import { test, expect, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { ready } from "./helpers/drive";
import { analyze } from "../../shared/runtime-analysis/index.js";
import { locateCursor } from "../../shared/runtime-analysis/editor.js";
import { baselineCases } from "../../shared/runtime-analysis/fixtures/baseline-cases.js";
import { cursorIndex } from "../src/runtime-cursor";

const fixture = JSON.parse(readFileSync("../shared/runtime-analysis/fixtures/synthetic.json", "utf8"));

test("indexed cursor matches unchanged adapter including preamble, empty dialogue and parallel tails", () => {
  const cases = baselineCases().filter(c => c.name !== "long-5000-takes");
  const preamble = structuredClone(cases[0].document);
  preamble.blocks.shift();
  preamble.blocks.splice(3, 0, { id: "10000000-0000-4000-8000-000000000099", kind: 3, runs: [["[schnell]", false, false]] });
  cases.push({ name: "preamble-tempo-empty", document: preamble });
  for (const { document, options } of cases) {
    const timeline = analyze(document, options), locate = cursorIndex(document, timeline);
    for (const block of document.blocks) {
      const text = block.runs.map(r => r[0]).join("");
      for (let offset = 0; offset <= text.length; offset++) {
        if (offset > 0 && offset < text.length && /[\uD800-\uDBFF]/.test(text[offset - 1]) && /[\uDC00-\uDFFF]/.test(text[offset])) continue;
        const cursor = { blockId: block.id, offset };
        expect(locate(cursor)).toEqual(locateCursor(document, timeline, cursor));
      }
    }
  }
});

async function prepare(page: Page) {
  await page.addInitScript(() => {
    localStorage.setItem("stromscript-status-display", JSON.stringify(["runtimeTotal", "runtimeScene", "runtimeCursor"]));
    const NativeWorker = Worker;
    (window as any).runtimeMessages = [];
    (window as any).runtimeLive = 0;
    (window as any).Worker = class extends NativeWorker {
      private runtime: boolean;
      constructor(url: string | URL, options?: WorkerOptions) {
        super(url, options);
        this.runtime = String(url).includes("runtime-worker");
        if (this.runtime) (window as any).runtimeLive++;
      }
      postMessage(message: any, ...rest: any[]) {
        if (message.type === "runtime/analyze") (window as any).runtimeMessages.push(structuredClone(message));
        return (super.postMessage as any)(message, ...rest);
      }
      addEventListener(type: any, listener: any, options?: any) {
        if (type !== "message") return super.addEventListener(type, listener, options);
        return super.addEventListener(type, event => {
          const state = window as any;
          if (state.holdRuntime && (event as MessageEvent).data?.type === "runtime/result") {
            state.releaseRuntime = () => listener.call(this, event);
          } else listener.call(this, event);
        }, options);
      }
      terminate() { if (this.runtime) { (window as any).runtimeLive--; this.runtime = false; } super.terminate(); }
    };
  });
  await ready(page);
  await page.locator("#file").setInputFiles({ name: "SYNTHETISCHE-SPIELZEIT.stromscript", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture)) });
  await expect(page.locator("#navigator-statistics")).toContainText("Spielzeit ≈ 0:42");
  // Hörspieltempo: a finite ±3 % band; open upper limits remain only for scenes without spoken words.
  await expect(page.locator("#navigator-statistics")).toContainText("Spielzeit ≈ 0:42 (0:41–0:44)");
  await page.evaluate(async () => {
    (window as any).runtimeFixtureId = (await import("/Stromscript/src/workspace.ts" as string)).activeEntry().id;
  });
}

test("real worker is local, cursor and metadata reuse timeline, typing and Undo produce new revisions", async ({ page }) => {
  await prepare(page);
  const before = await page.evaluate(async () => {
    const m = await import("/Stromscript/src/main.ts" as string);
    const state = window as any; state.runtimeMessages = [];
    let position = 0; m.editor.state.doc.forEach((node: any, pos: number) => { if (!position && node.attrs.kind === 3) position = pos + 1; });
    m.editor.commands.setTextSelection(position); m.editor.view.focus();
    state.runtimeOriginal = m.editor.state.doc;
    return m.editor.state.doc.toJSON();
  });
  for (let i = 0; i < 8; i++) await page.keyboard.press("ArrowRight");
  await expect(page.locator("#navigator-statistics")).toContainText("Dialogposition ≈");
  await page.evaluate(async () => {
    const m = await import("/Stromscript/src/main.ts" as string);
    m.editor.view.dispatch(m.editor.state.tr.setDocAttribute("native", { ...m.editor.state.doc.attrs.native, sourceImport: { synthetic: "DO-NOT-TRANSFER" } }));
  });
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => (window as any).runtimeMessages.length)).toBe(0);
  await page.keyboard.type(" Zusatz");
  await expect.poll(() => page.evaluate(() => (window as any).runtimeMessages.length)).toBe(1);
  await expect(page.locator("#navigator-statistics")).not.toContainText("wird berechnet");
  const request = await page.evaluate(() => (window as any).runtimeMessages[0]);
  expect(request.document.project).toBeUndefined();
  expect(request.document.sourceImport).toBeUndefined();
  expect(JSON.stringify(request)).not.toContain("DO-NOT-TRANSFER");
  await page.keyboard.press("Control+z");
  await expect.poll(() => page.evaluate(() => (window as any).runtimeMessages.length)).toBe(2);
  const revisions = await page.evaluate(() => (window as any).runtimeMessages.map((m: any) => m.contentRevision));
  expect(revisions[1]).toBeGreaterThan(revisions[0]);
  const after = await page.evaluate(async () => (await import("/Stromscript/src/main.ts" as string)).editor.state.doc.toJSON());
  expect(after.content).toEqual(before.content);
});

test("late runtime result after tab switch cannot replace current summary and closed workers are released", async ({ page }) => {
  await prepare(page);
  await page.evaluate(() => { (window as any).holdRuntime = true; });
  await page.locator(".tiptap").pressSequentially(" ALTE ANALYSE");
  await page.waitForFunction(() => !!(window as any).releaseRuntime);
  await page.locator("#quick-new").click();
  await page.evaluate(() => { (window as any).holdRuntime = false; (window as any).releaseRuntime(); });
  await expect(page.locator("#navigator-statistics")).toContainText("Spielzeit ≈ 0:00");
  await page.evaluate(async () => {
    const w = await import("/Stromscript/src/workspace.ts" as string);
    w.activeEntry().target = "local"; await w.persistWorkspace(false);
    await w.closeDocument(w.activeEntry().id);
    w.activate((window as any).runtimeFixtureId);
  });
  await expect(page.locator("#navigator-statistics")).toContainText("Spielzeit ≈ 0:42");
  const count = await page.evaluate(() => (window as any).runtimeMessages.length);
  // The held A response was obsolete; the new A calculation must settle once.
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => (window as any).runtimeMessages.length)).toBe(count);
});

test("unchanged reactivation uses cached timeline and closing all documents releases workers", async ({ page }) => {
  await prepare(page);
  await page.locator("#quick-new").click();
  await expect(page.locator("#navigator-statistics")).toContainText("Spielzeit ≈ 0:00");
  const result = await page.evaluate(async () => {
    const w = await import("/Stromscript/src/workspace.ts" as string), state = window as any;
    const before = state.runtimeMessages.length;
    w.activate(state.runtimeFixtureId);
    const immediate = document.querySelector("#navigator-statistics")!.textContent;
    return { before, after: state.runtimeMessages.length, immediate };
  });
  expect(result.immediate).toContain("Spielzeit ≈ 0:42");
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => (window as any).runtimeMessages.length)).toBe(result.before);
  await page.evaluate(async () => {
    const w = await import("/Stromscript/src/workspace.ts" as string);
    for (const id of [...w.workspace.order]) {
      w.workspace.documents[id].target = "local"; await w.persistWorkspace(false);
      await w.closeDocument(id);
    }
  });
  await expect(page.locator("#navigator-statistics")).not.toContainText("Spielzeit");
  expect(await page.evaluate(() => (window as any).runtimeLive)).toBe(0);
});

test("analysis failure leaves input, Undo and durable author data usable", async ({ page }) => {
  await prepare(page);
  await page.evaluate(() => {
    const post = Worker.prototype.postMessage;
    Worker.prototype.postMessage = function(message: any, ...rest: any[]) {
      if (message.type === "runtime/analyze") throw Error("Synthetic worker failure");
      return (post as any).call(this, message, ...rest);
    };
  });
  await page.locator(".tiptap").press("Control+End"); await page.keyboard.type(" ERHALTEN");
  await expect(page.locator("#navigator-statistics")).toContainText("Spielzeit nicht verfügbar");
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  await expect(page.locator(".tiptap")).toContainText("ERHALTEN");
  await page.keyboard.press("Control+z");
  await expect(page.locator(".tiptap")).not.toContainText("ERHALTEN");
});
