import { test, expect, type Page } from "@playwright/test";
import { ready } from "./helpers/drive";

const role = "11000000-0000-4000-8000-000000000001";
const person = "11000000-0000-4000-8000-000000000002";
const fixture = { format: "stromscript", version: 2, future: { retained: true },
  project: { roles: { [role]: { name: "ALPHA", description: "SYNTHETISCH" } },
    people: { [person]: { alias: "SYNTHETISCH" } }, final: { [role]: person } },
  blocks: [
    { id: "11000000-0000-4000-8000-000000000003", kind: 0, runs: [["INT. SYNTHETISCH - TAG", false, false]] },
    { id: "11000000-0000-4000-8000-000000000004", kind: 2, role, runs: [["ALPHA", false, false]] },
    { id: "11000000-0000-4000-8000-000000000005", kind: 3, runs: [["Ausgangstext.", false, false]] },
  ] };
async function load(page: Page) {
  await ready(page);
  await page.locator("#file").setInputFiles({ name: "SYNTHETISCH.stromscript", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture)) });
  await expect(page.locator('.tiptap p[data-kind="3"]')).toHaveText("Ausgangstext.");
  await expect(page.locator("#paper")).toHaveAttribute("data-pagination", "ready");
}

test("session rename, tab switch and undo/redo retain project identity; projection is pure", async ({ page }) => {
  await load(page);
  const result = await page.evaluate(async () => {
    const { editor } = await import("/Stromscript/src/main.ts" as string);
    const { renameRole } = await import("/Stromscript/src/session.ts" as string);
    const w = await import("/Stromscript/src/workspace.ts" as string);
    const m = await import("/Stromscript/src/model.ts" as string);
    const original = w.activeEntry().id;
    renameRole(editor, "11000000-0000-4000-8000-000000000001", "BETA");
    w.capture();
    const renamed = structuredClone(w.activeEntry().document);
    w.addDocument(); w.activate(original); editor.commands.undo(); w.capture();
    const undone = structuredClone(w.activeEntry().document);
    editor.commands.redo(); w.capture();
    const before = JSON.stringify(editor.state.doc.toJSON());
    const a = m.fromEditor(editor.getJSON()), b = m.fromEditor(editor.getJSON());
    return { renamed, undone, redone: w.activeEntry().document,
      pure: before === JSON.stringify(editor.state.doc.toJSON()) && JSON.stringify(a) === JSON.stringify(b) };
  });
  expect(result.pure).toBe(true);
  expect(result.renamed.blocks[1]).toMatchObject({ role, runs: [["BETA", false, false]] });
  expect(result.undone).toEqual({...fixture,stromscriptNameCase:{schema:"stromscript/name-case",version:1,state:"complete"}});
  expect(result.redone.project.final[role]).toBe(person);
  expect(result.redone.project.roles[role].name).toBe("BETA");
});

test("clipboard intent expires on tab switch and cannot paste into another document", async ({ page }) => {
  await load(page);
  await page.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: {
      readText: () => new Promise(resolve => { (window as any).releaseClipboard = () => resolve("FALSCHES ZIEL"); }),
    } });
  });
  await page.keyboard.press("Control+Alt+v");
  await page.waitForFunction(() => !!(window as any).releaseClipboard);
  await page.evaluate(async () => {
    const w = await import("/Stromscript/src/workspace.ts" as string);
    w.addDocument(); (window as any).releaseClipboard();
  });
  await expect(page.getByRole("alert")).toContainText("Zwischenablage abgebrochen");
  await expect(page.locator(".tiptap")).not.toContainText("FALSCHES ZIEL");
});

for (const action of ["type", "close"] as const)
test(`takeover backup expires when its target is changed or closed: ${action}`, async ({ page }) => {
  await page.addInitScript(() => {
    const add = Worker.prototype.addEventListener;
    Worker.prototype.addEventListener = function(type: string, listener: any, options?: any) {
      const worker = this;
      if (type !== "message") return add.call(this, type, listener, options);
      return add.call(this, type, (event: Event) => {
        if ((event as MessageEvent).data.id === (window as any).heldBackupId) {
          (window as any).releaseBackup = () => {
            (window as any).heldBackupId = undefined;
            listener.call(worker, event);
          };
        } else listener.call(worker, event);
      }, options);
    };
  });
  await load(page);
  if (action === "close") await page.evaluate(async () => {
    const w = await import("/Stromscript/src/workspace.ts" as string);
    w.activeEntry().target = "local"; await w.persistWorkspace(false);
  });
  await page.evaluate(async () => {
    const w = await import("/Stromscript/src/workspace.ts" as string); w.capture();
    const post = Worker.prototype.postMessage;
    Worker.prototype.postMessage = function(message: any, ...rest: any[]) {
      if (message.operation === "backup-add") {
        Worker.prototype.postMessage = post;
        (window as any).heldBackupId = message.id;
      }
      return (post as any).call(this, message, ...rest);
    };
    const document = structuredClone(w.activeEntry().document);
    document.blocks[2].runs = [["REMOTE", false, false]];
    (window as any).takeover = w.replaceEntryDocument(w.activeEntry(), { document, name: "REMOTE" }).then(() => "replaced", () => "rejected");
  });
  await page.waitForFunction(() => !!(window as any).releaseBackup);
  if (action === "type") {
    await page.locator('.tiptap p[data-kind="3"]').click();
    await page.keyboard.press("End"); await page.keyboard.type(" LOKALE EINGABE");
  } else await page.evaluate(async () => {
    const w = await import("/Stromscript/src/workspace.ts" as string);
    await w.closeDocument(w.activeEntry().id);
  });
  const status = await page.evaluate(async () => { (window as any).releaseBackup(); return await (window as any).takeover; });
  expect(status).toBe("rejected");
  if (action === "type") await expect(page.locator(".tiptap")).toContainText("Ausgangstext. LOKALE EINGABE");
  else {
    await page.evaluate(async () => {
      const w = await import("/Stromscript/src/workspace.ts" as string);
      await w.reopenEntry(w.recentEntries().find((e: any) => e.name === "SYNTHETISCH").id);
    });
    await expect(page.locator(".tiptap")).toContainText("Ausgangstext.");
  }
  await expect(page.locator(".tiptap")).not.toContainText("REMOTE");
});

test("native save acknowledges its sent snapshot while newer typing remains unsaved", async ({ page }) => {
  await page.addInitScript(() => {
    (window as any).__TAURI__ = { core: { invoke: async (command: string, args: any, options: any) => {
      if (command === "native_info") return { version: "SYNTHETIC", keepBackups: 10 };
      if (command === "native_choose_save") return { path: "C:\\SYNTHETISCH\\review.stromscript", grant: "88000000-0000-4000-8000-000000000001", version: "missing" };
      if (command === "native_write") {
        (window as any).writtenText = new TextDecoder().decode(args);
        return new Promise(resolve => { (window as any).releaseWrite = () => resolve({ path: "C:\\SYNTHETISCH\\review.stromscript", bytes: args.length, backup: null, version: "sha256:" + "a".repeat(64), commit: options.headers["x-commit"] }); });
      }
      throw Error("Unexpected synthetic command");
    } }, window: { getCurrentWindow: () => ({ onCloseRequested: async () => {}, destroy: async () => {} }) } };
  });
  await load(page);
  await page.evaluate(async () => {
    const { editor } = await import("/Stromscript/src/main.ts" as string);
    const { nativeSave } = await import("/Stromscript/src/native-files.ts" as string);
    (window as any).saving = nativeSave(editor);
  });
  await page.waitForFunction(() => !!(window as any).releaseWrite);
  await page.locator('.tiptap p[data-kind="3"]').click();
  await page.keyboard.press("End"); await page.keyboard.type(" NEUER TEXT");
  const result = await page.evaluate(async () => {
    (window as any).releaseWrite(); await (window as any).saving;
    const w = await import("/Stromscript/src/workspace.ts" as string); w.capture();
    return { sent: JSON.parse((window as any).writtenText), saved: w.activeEntry().savedDocument,
      current: w.activeEntry().document, unsaved: w.hasUnsaved() };
  });
  expect(result.sent.blocks[2].runs[0][0]).toBe("Ausgangstext.");
  expect(result.saved.blocks).toEqual(result.sent.blocks);
  expect(result.current.blocks[2].runs[0][0]).toBe("Ausgangstext. NEUER TEXT");
  expect(result.unsaved).toBe(true);
});
