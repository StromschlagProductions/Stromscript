import { createHash } from "node:crypto";
import { canonical } from "../src/sync-protocol";
import { test, expect, type Page } from "@playwright/test";
import { ensureDocument } from "./helpers/document";

async function heldNative(page: Page, large = false) {
  await page.addInitScript(() => {
    const w = window as any;
    w.__TAURI__ = { core: { invoke: async (command: string, args: any, options: any) => {
      if (command === "native_info") return { version: "SYNTHETIC", keepBackups: 10 };
      if (command === "native_choose_save") return { path: "SYNTHETISCH.stromscript", grant: "88000000-0000-4000-8000-000000000001", version: "missing" };
      if (command === "native_write") {
        w.sentNative = JSON.parse(new TextDecoder().decode(args));
        return new Promise(resolve => { w.releaseNative = () => resolve({ path: "SYNTHETISCH.stromscript", bytes: args.length,
          backup: null, version: "sha256:" + "a".repeat(64), commit: options.headers["x-commit"] }); });
      }
      throw Error("Unexpected synthetic native command " + command);
    } }, window: { getCurrentWindow: () => ({ onCloseRequested: async (handler: any) => { w.nativeClose = handler; },
      destroy: async () => { w.nativeDestroyed = true; } }) } };
  });
  await page.goto("./");
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await ensureDocument(page);
  await page.locator(".tiptap").pressSequentially("SYNTHETISCHER TEXT");
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  if (large) await page.evaluate(async () => {
    const { editor } = await import("/Stromscript/src/main.ts" as string);
    editor.view.dispatch(editor.state.tr.setDocAttribute("native", { ...editor.state.doc.attrs.native, sourceImport: { xml: "SYNTH".repeat(210000) } }));
  });
  await page.evaluate(async () => {
    const { editor } = await import("/Stromscript/src/main.ts" as string);
    const { nativeSave } = await import("/Stromscript/src/native-files.ts" as string);
    (window as any).nativeSaving = nativeSave(editor);
  });
  await page.waitForFunction(() => !!(window as any).releaseNative);
}

test("closing a tab waits for its in-flight file snapshot and retains the confirmed target on reopening", async ({ page }) => {
  await heldNative(page);
  await page.evaluate(async () => {
    const w = await import("/Stromscript/src/workspace.ts" as string);
    const test = window as any;
    test.targetEntry = w.activeEntry().id;
    test.tabClosing = w.closeDocument(test.targetEntry).then((result: boolean) => { test.tabClosed = result; });
  });
  expect(await page.evaluate(() => (window as any).tabClosed)).toBeUndefined();
  await expect(page.getByRole("tab", { selected: true })).toHaveCount(1);
  await expect(page.getByRole("dialog", { name: "Änderungen speichern" })).toHaveCount(0);
  const result = await page.evaluate(async () => {
    const test = window as any;
    test.releaseNative(); await test.nativeSaving; await test.tabClosing;
    const w = await import("/Stromscript/src/workspace.ts" as string);
    const closed = w.workspace.order.length === 0;
    await w.reopenEntry(test.targetEntry);
    return { closed, tabClosed: test.tabClosed, file: w.activeEntry().file, written: test.sentNative,
      text: w.activeEntry().document.blocks.map((b: any) => b.runs.map((r: any) => r[0]).join("")).join("") };
  });
  expect(result.closed).toBe(true); expect(result.tabClosed).toBe(true);
  expect(result.file).toEqual({ path: "SYNTHETISCH.stromscript", grant: "88000000-0000-4000-8000-000000000001", version: "sha256:" + "a".repeat(64), snapshotHash: "sha256:" + createHash("sha256").update(canonical({ document: result.written, name: "SYNTHETISCH" })).digest("hex") });
  expect(result.text).toBe("SYNTHETISCHER TEXT");
});

test("window close waits for the file operation, asks about newer text and commits recovery before destroying", async ({ page }) => {
  await heldNative(page);
  await page.evaluate(async () => {
    const test = window as any;
    const { editor } = await import("/Stromscript/src/main.ts" as string);
    editor.commands.insertContent(" NEUER TEXT");
    const post = Worker.prototype.postMessage;
    let held = false;
    Worker.prototype.postMessage = function(message: any, ...rest: any[]) {
      if (message.records && !held) {
        held = true; test.releaseRecovery = () => (post as any).call(this, message, ...rest); return;
      }
      return (post as any).call(this, message, ...rest);
    };
    test.nativeClosing = test.nativeClose({ preventDefault: () => { test.closePrevented = true; } });
  });
  expect(await page.evaluate(() => (window as any).closePrevented)).toBe(true);
  expect(await page.evaluate(() => (window as any).nativeDestroyed)).toBeUndefined();
  await page.evaluate(() => (window as any).releaseNative());
  // nativeSave itself first waits for recovery; release this confirmation.
  await page.waitForFunction(() => !!(window as any).releaseRecovery);
  expect(await page.evaluate(() => (window as any).nativeDestroyed)).toBeUndefined();
  await page.evaluate(() => (window as any).releaseRecovery());
  await expect(page.locator('[data-action="close-discard"]')).toBeVisible();
  await page.locator('[data-action="close-discard"]').click();
  const result = await page.evaluate(async () => {
    await (window as any).nativeClosing;
    const { readWorkspace } = await import("/Stromscript/src/workspace-commit.ts" as string);
    const stored = await readWorkspace("stromscript-workspace-04");
    return { destroyed: (window as any).nativeDestroyed,
      recovery: stored.documents[stored.active].document.blocks.map((b: any) => b.runs.map((r: any) => r[0]).join("")).join(""),
      sent: (window as any).sentNative.blocks.map((b: any) => b.runs.map((r: any) => r[0]).join("")).join("") };
  });
  expect(result).toEqual({ destroyed: true, recovery: "SYNTHETISCHER TEXT NEUER TEXT", sent: "SYNTHETISCHER TEXT" });
});

test("new typing during final window recovery prevents destruction and remains recoverable", async ({ page }) => {
  await heldNative(page);
  await page.evaluate(async () => { const state = window as any; state.releaseNative(); await state.nativeSaving; });
  await page.evaluate(() => {
    const state = window as any, post = Worker.prototype.postMessage;
    Worker.prototype.postMessage = function(message: any, ...rest: any[]) {
      if (message.records) {
        Worker.prototype.postMessage = post;
        state.releaseFinalRecovery = () => (post as any).call(this, message, ...rest);
        return;
      }
      return (post as any).call(this, message, ...rest);
    };
    state.nativeClosing = state.nativeClose({ preventDefault() {} });
  });
  await page.waitForFunction(() => !!(window as any).releaseFinalRecovery);
  await page.locator(".tiptap").press("Control+End"); await page.keyboard.type(" ALLERNEUESTER TEXT");
  await page.evaluate(async () => { const state = window as any; state.releaseFinalRecovery(); await state.nativeClosing; });
  expect(await page.evaluate(() => !!(window as any).nativeDestroyed)).toBe(false);
  await expect(page.getByRole("dialog", { name: "Beenden abgebrochen", exact: true })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#native-target")).toHaveAttribute("data-state", "unsaved");
  const result = await page.evaluate(async () => {
    const w = await import("/Stromscript/src/workspace.ts" as string);
    await w.persistWorkspace(false);
    const { readWorkspace } = await import("/Stromscript/src/workspace-commit.ts" as string);
    const stored = await readWorkspace("stromscript-workspace-04");
    return { closing: !!w.activeEntry().closing, text: JSON.stringify(stored.documents[stored.active].document) };
  });
  expect(result.closing).toBe(false); expect(result.text).toContain("ALLERNEUESTER TEXT");
});

test("an author form opened during final recovery cannot be silently destroyed with uncommitted text", async ({ page }) => {
  await heldNative(page);
  await page.evaluate(async () => { const state = window as any; state.releaseNative(); await state.nativeSaving; });
  await page.evaluate(() => {
    const state = window as any, post = Worker.prototype.postMessage;
    Worker.prototype.postMessage = function(message: any, ...rest: any[]) {
      if (message.records) {
        Worker.prototype.postMessage = post;
        state.releaseFinalRecovery = () => (post as any).call(this, message, ...rest);
        return;
      }
      return (post as any).call(this, message, ...rest);
    };
    state.nativeClosing = state.nativeClose({ preventDefault() {} });
  });
  await page.waitForFunction(() => !!(window as any).releaseFinalRecovery);
  await page.locator("#cover-editor-open").evaluate((b:HTMLButtonElement)=>b.click());
  await expect(page.locator(".cover-visual-page")).toBeVisible();
  await page.getByLabel("Titelblatttext", { exact: true }).fill("NEUER TITEL WÄHREND FENSTERSICHERUNG");
  await page.evaluate(async () => { const state = window as any; state.releaseFinalRecovery(); await state.nativeClosing; });
  expect(await page.evaluate(() => !!(window as any).nativeDestroyed)).toBe(false);
  await expect(page.getByRole("dialog", { name: "Beenden abgebrochen", exact: true })).toBeVisible();
  const saved = await page.evaluate(async () => {
    const w = await import("/Stromscript/src/workspace.ts" as string); await w.persistWorkspace(false);
    const { readWorkspace } = await import("/Stromscript/src/workspace-commit.ts" as string);
    const stored = await readWorkspace("stromscript-workspace-04");
    return JSON.stringify(stored.documents[stored.active].document.project.cover);
  });
  expect(saved).toContain("NEUER TITEL WÄHREND FENSTERSICHERUNG");
});

test("window close waits across PDF generation, native export choice and the final file write", async ({ page }) => {
  await heldNative(page);
  await page.evaluate(async () => {
    const state = window as any; state.releaseNative(); await state.nativeSaving;
    const RealWorker = Worker, invoke = state.__TAURI__.core.invoke;
    state.Worker = function(url: URL, options: WorkerOptions) {
      if (!String(url).includes("output-worker")) return new RealWorker(url, options);
      return { postMessage(message: any) {
        state.releasePDF = () => (this as any).onmessage({ data: { id: message.id, ok: true,
          bytes: new Uint8Array([37, 80, 68, 70]), pageCount: 1, scriptPageCount: 1 } });
      }, terminate() { state.pdfWorkerTerminated = true; } };
    };
    state.__TAURI__.core.invoke = (command: string, args: any, options: any) => {
      if (command === "native_choose_save" && args.kind === "pdf") return Promise.resolve({
        path: "SYNTHETISCH.pdf", grant: "88000000-0000-4000-8000-000000000002", version: "missing" });
      if (command === "native_write_export") return new Promise(resolve => { state.releasePDFWrite = () => resolve({}); });
      return invoke(command, args, options);
    };
    document.querySelector<HTMLButtonElement>("#pdf")!.click();
    state.nativeClosing = state.nativeClose({ preventDefault() {} });
  });
  await page.waitForFunction(() => !!(window as any).releasePDF);
  expect(await page.evaluate(() => !!(window as any).nativeDestroyed)).toBe(false);
  await page.evaluate(() => (window as any).releasePDF());
  await page.waitForFunction(() => !!(window as any).releasePDFWrite);
  expect(await page.evaluate(() => !!(window as any).pdfWorkerTerminated)).toBe(true);
  expect(await page.evaluate(() => !!(window as any).nativeDestroyed)).toBe(false);
  await page.evaluate(async () => { const state = window as any; state.releasePDFWrite(); await state.nativeClosing; });
  expect(await page.evaluate(() => !!(window as any).nativeDestroyed)).toBe(true);
});

test("native file receipt stays bounded with a megabyte of private import metadata", async ({ page }) => {
  await heldNative(page, true);
  const receipt = await page.evaluate(async () => {
    const state = window as any; state.releaseNative(); await state.nativeSaving;
    const w = await import("/Stromscript/src/workspace.ts" as string);
    return { file: w.activeEntry().file, unconfirmed: w.hasUnsaved(), sentBytes: JSON.stringify(state.sentNative).length };
  });
  expect(receipt.sentBytes).toBeGreaterThan(1000000);
  expect(JSON.stringify(receipt.file).length).toBeLessThan(400);
  expect(receipt.file.snapshotHash).toMatch(/^sha256:[a-f0-9]{64}$/);
  expect(receipt.file.savedSignature).toBeUndefined(); expect(receipt.unconfirmed).toBe(false);
});
