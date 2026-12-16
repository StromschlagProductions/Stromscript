import { test, expect, type Page } from "@playwright/test";
import { ready } from "./helpers/drive";

async function prepare(page: Page) {
  await page.addInitScript(() => {
    const add = Worker.prototype.addEventListener;
    Worker.prototype.addEventListener = function(type: string, listener: any, options?: any) {
      const worker = this;
      if (type !== "message") return add.call(this, type, listener, options);
      return add.call(this, type, (event: Event) => {
        const test = window as any, data = (event as MessageEvent).data;
        if (data.id === test.closeBackupId) {
          test.releaseCloseBackup = (fail = false) => {
            test.closeBackupId = undefined;
            listener.call(worker, fail ? new MessageEvent("message", { data: { id: data.id, ok: false, message: "SYNTHETISCHER SICHERUNGSFEHLER" } }) : event);
          };
        } else listener.call(worker, event);
      }, options);
    };
  });
  await ready(page);
  await page.locator(".tiptap").pressSequentially("ORIGINAL A");
  await page.evaluate(async () => {
    const w = await import("/Stromscript/src/workspace.ts" as string);
    w.activeEntry().name = "A"; w.activeEntry().target = "local"; await w.persistWorkspace(false);
    w.activeEntry().target = "file"; w.activeEntry().file = { path: "SYNTHETISCH.stromscript" };
    (window as any).closeTarget = w.activeEntry().id;
  });
  expect(await page.evaluate(async () => {
    const w = await import("/Stromscript/src/workspace.ts" as string);
    return w.activeEntry().savedDocument.blocks[0].runs[0][0];
  })).toBe("ORIGINAL A");
  await page.keyboard.type(" ALT");
  await page.evaluate(() => {
    const post = Worker.prototype.postMessage;
    Worker.prototype.postMessage = function(message: any, ...rest: any[]) {
      if (message.operation === "backup-add") {
        Worker.prototype.postMessage = post; (window as any).closeBackupId = message.id;
      }
      return (post as any).call(this, message, ...rest);
    };
  });
}
async function startDiscard(page: Page) {
  await page.evaluate(async () => {
    const w = await import("/Stromscript/src/workspace.ts" as string);
    (window as any).closeResult = w.closeDocument((window as any).closeTarget);
  });
  await page.getByRole("dialog", { name: "Änderungen speichern" }).getByRole("button", { name: "Verwerfen", exact: true }).click();
  await page.waitForFunction(() => !!(window as any).releaseCloseBackup);
  await expect(page.locator("dialog[open]")).toHaveCount(0);
}

test("discard waiting for backup cannot discard newer typing", async ({ page }) => {
  await prepare(page); await startDiscard(page);
  await page.locator(".tiptap").press("Control+End"); await page.locator(".tiptap").pressSequentially(" NEU");
  await expect(page.locator(".tiptap")).toHaveText("ORIGINAL A ALT NEU");
  const result = await page.evaluate(async () => {
    (window as any).releaseCloseBackup(); return await (window as any).closeResult;
  });
  expect(result).toBe(false);
  await expect(page.locator(".tiptap")).toHaveText("ORIGINAL A ALT NEU");
  await expect(page.getByRole("tab", { selected: true })).toHaveCount(1);
});

test("discard of A after switching to B never installs A into B or changes B metadata", async ({ page }) => {
  await prepare(page);
  await page.evaluate(async () => {
    const w = await import("/Stromscript/src/workspace.ts" as string);
    const { newId } = await import("/Stromscript/src/model.ts" as string);
    w.addDocument({ format: "stromscript", version: 1, project: { description: "B-METADATEN" },
      blocks: [{ id: newId(), kind: 1, runs: [["DOKUMENT B", false, false]] }] }, "B");
    (window as any).otherTarget = w.activeEntry().id; await w.persistWorkspace(false);
    w.activate((window as any).closeTarget);
  });
  await startDiscard(page);
  await page.getByRole("tab", { name: /^B(?: •)?$/ }).click();
  await page.locator(".tiptap").press("Control+End"); await page.keyboard.type(" BNEU");
  const result = await page.evaluate(async () => {
    (window as any).releaseCloseBackup(); const closed = await (window as any).closeResult;
    const w = await import("/Stromscript/src/workspace.ts" as string); w.capture();
    const current = w.activeEntry();
    return { closed, active: current.id === (window as any).otherTarget,
      project: current.document.project?.description, text: current.document.blocks[0].runs[0][0] };
  });
  expect(result).toEqual({ closed: true, active: true, project: "B-METADATEN", text: "DOKUMENT B BNEU" });
  await expect(page.locator(".tiptap")).toHaveText("DOKUMENT B BNEU");
  await page.evaluate(async () => {
    const w = await import("/Stromscript/src/workspace.ts" as string); await w.reopenEntry((window as any).closeTarget);
  });
  await expect(page.locator(".tiptap")).toHaveText("ORIGINAL A");
});

test("failed discard backup and duplicate close requests leave a retryable open document", async ({ page }) => {
  await prepare(page);
  await page.evaluate(async () => {
    const w = await import("/Stromscript/src/workspace.ts" as string);
    (window as any).closeResult = w.closeDocument((window as any).closeTarget);
    (window as any).duplicateClose = await w.closeDocument((window as any).closeTarget);
  });
  expect(await page.evaluate(() => (window as any).duplicateClose)).toBe(false);
  await expect(page.getByRole("dialog", { name: "Änderungen speichern" })).toHaveCount(1);
  await page.getByRole("button", { name: "Verwerfen", exact: true }).click();
  await page.waitForFunction(() => !!(window as any).releaseCloseBackup);
  const result = await page.evaluate(async () => {
    (window as any).releaseCloseBackup(true); const closed = await (window as any).closeResult;
    const w = await import("/Stromscript/src/workspace.ts" as string); return { closed, closing: w.activeEntry().closing };
  });
  expect(result).toEqual({ closed: false, closing: false });
  await expect(page.locator(".tiptap")).toHaveText("ORIGINAL A ALT");
  await page.getByRole("dialog", { name: "Dokument nicht geschlossen" }).getByRole("button", { name: "Zurück" }).click();
  await page.evaluate(async () => {
    const w = await import("/Stromscript/src/workspace.ts" as string); (window as any).retryClose = w.closeDocument((window as any).closeTarget);
  });
  await expect(page.getByRole("dialog", { name: "Änderungen speichern" })).toBeVisible();
  await page.getByRole("button", { name: "Abbrechen", exact: true }).click();
  expect(await page.evaluate(() => (window as any).retryClose)).toBe(false);
});

test("failed close commit rolls back before queued recovery and preserves a newly opened document", async ({ page }) => {
  await prepare(page);
  await page.evaluate(async () => {
    const w = await import("/Stromscript/src/workspace.ts" as string);
    w.activeEntry().target = "local"; delete w.activeEntry().file; await w.persistWorkspace(false);
    const post = Worker.prototype.postMessage;
    Worker.prototype.postMessage = function(message: any, ...rest: any[]) {
      if (message.records && !message.snapshot.order.includes((window as any).closeTarget)) {
        Worker.prototype.postMessage = post;
        (window as any).rejectCloseCommit = () => this.dispatchEvent(new MessageEvent("message", {
          data: { id: message.id, ok: false, message: "SYNTHETISCHER SCHREIBFEHLER" },
        }));
        return;
      }
      return (post as any).call(this, message, ...rest);
    };
    (window as any).closeResult = w.closeDocument((window as any).closeTarget);
  });
  await page.waitForFunction(() => !!(window as any).rejectCloseCommit);
  await expect(page.getByRole("tab")).toHaveCount(0);
  await page.locator("#quick-new").click();
  await page.locator(".tiptap").pressSequentially("NEUES DOKUMENT B");
  const result = await page.evaluate(async () => {
    const w = await import("/Stromscript/src/workspace.ts" as string);
    const newer = w.activeEntry().id;
    (window as any).rejectCloseCommit(); const closed = await (window as any).closeResult;
    await w.persistWorkspace(false);
    return { closed, stillB: w.workspace.active === newer, count: w.workspace.order.length };
  });
  expect(result).toEqual({ closed: false, stillB: true, count: 2 });
  await page.getByRole("dialog", { name: "Dokument nicht geschlossen" }).getByRole("button", { name: "Zurück" }).click();
  await expect(page.locator(".tiptap")).toHaveText("NEUES DOKUMENT B");
  await page.reload();
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await expect(page.getByRole("tab")).toHaveCount(2);
  await expect(page.locator(".tiptap")).toHaveText("NEUES DOKUMENT B");
  await page.getByRole("tab", { name: /^A(?: •)?$/ }).click();
  await expect(page.locator(".tiptap")).toHaveText("ORIGINAL A ALT");
});
