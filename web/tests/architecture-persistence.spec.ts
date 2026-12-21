import { ensureDocument } from "./helpers/document";
import { test, expect } from "@playwright/test";

test("split recovery rejects stale writers atomically and retries idempotently", async ({ page }) => {
  await page.goto("./");
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await ensureDocument(page);
  const result = await page.evaluate(async () => {
    const { commitWorkspacePatch, readEntry, readWorkspace } = await import("/Stromscript/src/workspace-commit.ts" as string);
    const doc = { id: "fixture", name: "original", document: { format: "stromscript", version: 1, blocks: [{ id: "88000000-0000-4000-8000-000000000001", kind: 0, runs: [] }] }, view: {} };
    const root = { active: "fixture", order: ["fixture"], documents: { fixture: { id: "fixture", name: "original", view: {} } } };
    await commitWorkspacePatch("split-cas-fixture", root, { fixture: doc }, undefined, "commit-a");
    let conflict = false;
    try { await commitWorkspacePatch("split-cas-fixture", { ...root, order: [] }, { fixture: { ...doc, name: "must not survive" } }, undefined, "commit-b"); }
    catch { conflict = true; }
    await commitWorkspacePatch("split-cas-fixture", root, { fixture: { ...doc, name: "must not replace same intent" } }, undefined, "commit-a");
    return { conflict, head: await readWorkspace("split-cas-fixture"), record: await readEntry("split-cas-fixture", "fixture") };
  });
  expect(result.conflict).toBe(true);
  expect(result.head.commit).toBe("commit-a");
  expect(result.head.order).toEqual(["fixture"]);
  expect(result.record.name).toBe("original");
});

test("closed large projects leave active memory and recovery payload; reopening restores exact content", async ({ page }) => {
  test.setTimeout(60000);
  await page.goto("./");
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await ensureDocument(page);
  const result = await page.evaluate(async () => {
    const w = await import("/Stromscript/src/workspace.ts" as string);
    const { newId } = await import("/Stromscript/src/model.ts" as string);
    const records: { id: string; bytes: number }[][] = [];
    const post = Worker.prototype.postMessage;
    Worker.prototype.postMessage = function (message: any, ...rest: any[]) {
      if (message.records) records.push(Object.entries<any>(message.records).map(([id, entry]) => ({ id, bytes: entry.document?.sourceImport?.xml.length ?? 0 })));
      return (post as any).call(this, message, ...rest);
    };
    const ids: string[] = [];
    for (let i = 0; i < 8; i++) {
      w.addDocument({ format: "stromscript", version: 1, blocks: [{ id: newId(), kind: 1, runs: [[`SYNTHETISCH ${i}`, false, false]] }], sourceImport: { xml: String(i).repeat(1024 * 1024) } }, `Large ${i}`);
      const entry = w.activeEntry(); ids.push(entry.id); entry.target = "local";
      await w.persistWorkspace(false);
      await w.closeDocument(entry.id);
    }
    const loadedAfterClose = Object.keys(w.workspace.documents);
    records.length = 0;
    const { editor } = await import("/Stromscript/src/main.ts" as string);
    editor.commands.insertContent("Final small edit");
    await w.persistWorkspace(false);
    const smallRecovery = records.flat();
    await w.reopenEntry(ids[3]);
    return { loadedAfterClose, smallRecovery, ids, reopened: w.activeEntry().document,
      recent: w.recentEntries().filter((e: any) => ids.includes(e.id)).length };
  });
  expect(result.loadedAfterClose).toHaveLength(1);
  expect(result.loadedAfterClose.every(id => !result.ids.includes(id))).toBe(true);
  expect(result.smallRecovery.every(record => record.bytes === 0)).toBe(true);
  expect(result.reopened.blocks[0].runs[0][0]).toBe("SYNTHETISCH 3");
  expect((result.reopened.sourceImport as any).xml).toBe("3".repeat(1024 * 1024));
  expect(result.recent).toBe(8);
});

test("continuous real typing produces recovery before the writer pauses", async ({ page }) => {
  test.setTimeout(30000);
  await page.goto("./");
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await ensureDocument(page);
  await page.evaluate(() => {
    (window as any).recoveries = [];
    const post = Worker.prototype.postMessage;
    Worker.prototype.postMessage = function(message: any, ...rest: any[]) {
      if (message.records) (window as any).recoveries.push({ at: performance.now(), text: Object.values<any>(message.records).map(e => e.document?.blocks.map((b: any) => b.runs.map((r: any) => r[0]).join("")).join("\n")).join("\n") });
      return (post as any).call(this, message, ...rest);
    };
  });
  // Every interval is shorter than idle autosave. Recovery must occur while
  // later keys arrive, rather than only when typing ends.
  const start = await page.evaluate(() => performance.now());
  await page.locator(".tiptap").pressSequentially("SYNTHETISCH fortlaufend schreiben ohne eine Pause", { delay: 150 });
  const during = await page.evaluate(() => (window as any).recoveries);
  expect(during.length).toBeGreaterThan(0);
  expect(during[0].at - start).toBeLessThan(6000);
  expect(during[0].text.length).toBeGreaterThan(10);
  expect(during[0].text).not.toContain("EINE PAUSE");
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  await page.reload();
  await expect(page.locator(".tiptap")).toContainText("SYNTHETISCH FORTLAUFEND SCHREIBEN OHNE EINE PAUSE");
});

test("held recovery coalesces typing and cannot be overwritten by an older queued command", async ({ page }) => {
  await page.goto("./");
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await ensureDocument(page);
  const result = await page.evaluate(async () => {
    const w = await import("/Stromscript/src/workspace.ts" as string);
    const { editor } = await import("/Stromscript/src/main.ts" as string);
    const { readWorkspace } = await import("/Stromscript/src/workspace-commit.ts" as string);
    const post = Worker.prototype.postMessage;
    let release: (() => void) | undefined, sent = 0;
    Worker.prototype.postMessage = function(message: any, ...rest: any[]) {
      sent++;
      if (sent === 1) { release = () => (post as any).call(this, message, ...rest); return; }
      return (post as any).call(this, message, ...rest);
    };
    editor.commands.insertContent("A");
    const promises = [w.persistWorkspace(false, true)];
    editor.commands.insertContent("B");
    promises.push(w.persistWorkspace(false, true));
    promises.push(w.persistWorkspace(false));
    // This text arrives AFTER the explicit barrier was queued. An automatic
    // latest-state recovery followed by that barrier must retain C on disk.
    editor.commands.insertContent("C");
    for (let i = 0; i < 20; i++) promises.push(w.persistWorkspace(false, true));
    const whileHeld = sent;
    release!();
    await Promise.all(promises);
    const saved = await readWorkspace("stromscript-workspace-04");
    return { whileHeld, sent, text: saved.documents[saved.active].document.blocks[0].runs.map((r: any) => r[0]).join("") };
  });
  expect(result.whileHeld).toBe(1);
  expect(result.sent).toBeLessThanOrEqual(3);
  expect(result.text).toBe("ABC");
});

test("a lost recovery acknowledgement retries the original content and mutable envelope, then saves newer edits separately", async ({ page }) => {
  await page.addInitScript(() => {
    const add = Worker.prototype.addEventListener;
    Worker.prototype.addEventListener = function(type: string, listener: any, options?: any) {
      const worker = this;
      if (type !== "message") return add.call(this, type, listener, options);
      return add.call(this, type, (event: Event) => {
        if ((event as MessageEvent).data.id === (window as any).loseRecoveryResponse) {
          (window as any).loseRecoveryResponse = undefined;
          (window as any).editAfterRecoveryCommit();
          worker.dispatchEvent(new Event("messageerror"));
        } else listener.call(worker, event);
      }, options);
    };
  });
  await page.goto("./");
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await ensureDocument(page);
  const result = await page.evaluate(async () => {
    const w = await import("/Stromscript/src/workspace.ts" as string);
    const { editor } = await import("/Stromscript/src/main.ts" as string);
    const { readWorkspace } = await import("/Stromscript/src/workspace-commit.ts" as string);
    const { makeRevision } = await import("/Stromscript/src/sync-protocol.ts" as string);
    const { newId } = await import("/Stromscript/src/model.ts" as string);
    const entry = w.activeEntry();
    editor.commands.insertContent("ALT"); w.capture();
    entry.name = "Alter Name"; entry.view.profile = "classic";
    entry.file = { path: "SYNTHETISCH-alt.stromscript" }; entry.target = "file";
    entry.drive = { accountId: "synthetic-account", documentId: newId(), base: null, acknowledged: "",
      pending: { revision: makeRevision(newId(), entry.document, entry.name, []), fileId: "alte-datei" } };
    const sent: any[] = [];
    const post = Worker.prototype.postMessage;
    Worker.prototype.postMessage = function(message: any, ...rest: any[]) {
      if (message.records?.[entry.id]) {
        sent.push(structuredClone(message.records[entry.id]));
        if (sent.length === 1) (window as any).loseRecoveryResponse = message.id;
      }
      return (post as any).call(this, message, ...rest);
    };
    (window as any).editAfterRecoveryCommit = () => {
      editor.commands.insertContent("NEU"); w.capture();
      entry.name = "Neuer Name"; entry.view.profile = "compact";
      entry.file!.path = "SYNTHETISCH-neu.stromscript";
      entry.drive!.pending!.fileId = "neue-datei";
      entry.drive!.pending!.revision.selection = { blockId: entry.document.blocks[0].id, offset: 1 };
    };
    await w.persistWorkspace(false);
    const pending = entry.localPending;
    const old = await readWorkspace("stromscript-workspace-04");
    const first = old.documents[entry.id];
    await w.persistWorkspace(false);
    const latest = await readWorkspace("stromscript-workspace-04");
    return { retryIdentical: JSON.stringify(sent[0]) === JSON.stringify(sent[1]), pending,
      oldName: first.name, oldFile: first.file.path, oldView: first.view.profile,
      oldPending: first.drive.pending.fileId, oldSelection: first.drive.pending.revision.selection,
      oldText: first.document.blocks[0].runs.map((r: any) => r[0]).join(""),
      latestName: latest.documents[entry.id].name,
      latestText: latest.documents[entry.id].document.blocks[0].runs.map((r: any) => r[0]).join("") };
  });
  expect(result).toEqual({ retryIdentical: true, pending: true, oldName: "Alter Name",
    oldFile: "SYNTHETISCH-alt.stromscript", oldView: "classic", oldPending: "alte-datei",
    oldSelection: undefined, oldText: "ALT", latestName: "Neuer Name", latestText: "ALTNEU" });
});

test("two lost committed acknowledgements are verified by the exact durable intent without loosening CAS", async ({ page }) => {
  await page.addInitScript(() => {
    const add = Worker.prototype.addEventListener;
    Worker.prototype.addEventListener = function(type: string, listener: any, options?: any) {
      const worker = this;
      if (type !== "message") return add.call(this, type, listener, options);
      return add.call(this, type, (event: Event) => {
        const test = window as any;
        if (test.loseRecoveryAcks > 0 && test.lostRecoveryIds?.includes((event as MessageEvent).data.id)) {
          test.loseRecoveryAcks--; worker.dispatchEvent(new Event("messageerror"));
        } else listener.call(worker, event);
      }, options);
    };
  });
  await page.goto("./"); await expect(page.locator("#status")).toHaveText("Lokal bereit"); await ensureDocument(page);
  const result = await page.evaluate(async () => {
    const w = await import("/Stromscript/src/workspace.ts" as string);
    const { editor } = await import("/Stromscript/src/main.ts" as string);
    const test = window as any;
    w.activeEntry().target = "local";
    editor.commands.insertContent("ZWEI VERLORENE QUITTUNGEN");
    test.loseRecoveryAcks = 2; test.lostRecoveryIds = [];
    const commits: string[] = [], post = Worker.prototype.postMessage;
    Worker.prototype.postMessage = function(message: any, ...rest: any[]) {
      if (message.records && test.loseRecoveryAcks > 0) { test.lostRecoveryIds.push(message.id); commits.push(message.commit); }
      return (post as any).call(this, message, ...rest);
    };
    await w.persistWorkspace(false);
    return { attempts: commits.length, identical: commits.every(commit => commit === commits[0]), pending: w.activeEntry().localPending, dirty: w.hasUnsaved() };
  });
  expect(result).toEqual({ attempts: 2, identical: true, pending: false, dirty: false });
  await page.reload();
  await expect(page.locator(".tiptap")).toHaveText("ZWEI VERLORENE QUITTUNGEN");
});
