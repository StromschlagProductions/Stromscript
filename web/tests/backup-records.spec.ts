import { test, expect } from "@playwright/test";
import { ready } from "./helpers/drive";

test("legacy backups migrate in the worker; lists stay small and selected recovery restores exact data", async ({ page }) => {
  await ready(page);
  const result = await page.evaluate(async () => {
    const w = await import("/Stromscript/src/workspace.ts" as string);
    const { get, set } = await import("/Stromscript/node_modules/.vite/deps/idb-keyval.js" as string);
    const { newId } = await import("/Stromscript/src/model.ts" as string);
    w.capture();
    const original = Array.from({ length: 24 }, (_, i) => ({ id: newId(), entryId: w.activeEntry().id,
      name: `SYNTHETISCH ${i}`, at: new Date(i * 1000).toISOString(), reason: "Migration", pinned: i === 0,
      document: { ...structuredClone(w.activeEntry().document), sourceImport: { xml: String(i).repeat(i === 0 ? 128 * 1024 : 64) } } }));
    await set("stromscript-backups-05", original);
    let bulkReadsOnMain = 0;
    const read = IDBObjectStore.prototype.get;
    IDBObjectStore.prototype.get = function(key) {
      if (key === "stromscript-backups-05") bulkReadsOnMain++;
      return read.call(this, key);
    };
    const migrated = await w.localBackups();
    await w.backupEntry(w.activeEntry(), "NEW");
    const pruned = await w.localBackups();
    const selected = await w.loadLocalBackup(original[0].id);
    IDBObjectStore.prototype.get = read;
    return { migrated, pruned, selected, bulkReadsOnMain,
      legacyIntact: JSON.stringify(await get("stromscript-backups-05")) === JSON.stringify(original) };
  });
  expect(result.migrated).toHaveLength(24);
  expect(result.migrated.every((header: any) => !("document" in header))).toBe(true);
  expect(result.pruned).toHaveLength(21);
  expect(result.pruned.some((header: any) => header.pinned)).toBe(true);
  expect((result.selected.document.sourceImport as any).xml).toBe("0".repeat(128 * 1024));
  expect(result.bulkReadsOnMain).toBe(0);
  expect(result.legacyIntact).toBe(true);
});

test("aborted backup migration leaves neither partial records nor migration marker", async ({ page }) => {
  await ready(page);
  const result = await page.evaluate(async () => {
    const { backupHeaders } = await import("/Stromscript/src/backup-records.ts" as string);
    const { get, set } = await import("/Stromscript/node_modules/.vite/deps/idb-keyval.js" as string);
    const backup = { id: "migration-probe", entryId: "probe", name: "SYNTHETISCH", at: new Date().toISOString(), reason: "Probe", pinned: true,
      document: { format: "stromscript", version: 1, blocks: [{ id: "99000000-0000-4000-8000-000000000001", kind: 1, runs: [] }] } };
    await set("stromscript-backups-05", [backup]);
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function(value: any, key?: IDBValidKey) {
      if (key === "stromscript-backups-i21") throw new DOMException("Synthetic quota fault", "QuotaExceededError");
      return put.call(this, value, key);
    };
    let failed = false;
    try { await backupHeaders(); } catch { failed = true; }
    IDBObjectStore.prototype.put = put;
    const partial = await get("stromscript-backups-i21:record:migration-probe"), marker = await get("stromscript-backups-i21");
    const resumed = await backupHeaders();
    return { failed, partial, marker, resumed, legacy: await get("stromscript-backups-05") };
  });
  expect(result.failed).toBe(true);
  expect(result.partial).toBeUndefined();
  expect(result.marker).toBeUndefined();
  expect(result.resumed).toHaveLength(1);
  expect(result.legacy).toHaveLength(1);
});

test("lost committed backup acknowledgement retries the same ID without duplicating a restore point", async ({ page }) => {
  await page.addInitScript(() => {
    const add = Worker.prototype.addEventListener;
    Worker.prototype.addEventListener = function(type: string, listener: any, options?: any) {
      const worker = this;
      if (type !== "message") return add.call(this, type, listener, options);
      return add.call(this, type, (event: Event) => {
        if ((event as MessageEvent).data.id === (window as any).loseBackupResponse) {
          (window as any).loseBackupResponse = undefined;
          worker.dispatchEvent(new Event("messageerror"));
        } else listener.call(worker, event);
      }, options);
    };
  });
  await ready(page);
  const result = await page.evaluate(async () => {
    const w = await import("/Stromscript/src/workspace.ts" as string);
    const post = Worker.prototype.postMessage;
    let requests = 0, first = true;
    Worker.prototype.postMessage = function(message: any, ...rest: any[]) {
      if (message.operation === "backup-add") {
        requests++;
        if (first) { (window as any).loseBackupResponse = message.id; first = false; }
      }
      return (post as any).call(this, message, ...rest);
    };
    w.capture();
    const saved = await w.backupEntry(w.activeEntry(), "LOST RESPONSE", true);
    const headers = await w.localBackups();
    const restored = await w.loadLocalBackup(saved.id);
    return { requests, matching: headers.filter((item: any) => item.id === saved.id).length,
      exact: JSON.stringify(restored.document) === JSON.stringify(saved.document) };
  });
  expect(result).toEqual({ requests: 2, matching: 1, exact: true });
});

test("queued large backup intents clone only one worker payload at a time and allow recovery to interleave", async ({ page }) => {
  await ready(page);
  const result = await page.evaluate(async () => {
    const w = await import("/Stromscript/src/workspace.ts" as string);
    const entry = w.activeEntry(), original = entry.document;
    const post = Worker.prototype.postMessage;
    let posts = 0, release: (() => void) | undefined;
    Worker.prototype.postMessage = function(message: any, ...rest: any[]) {
      if (message.operation === "backup-add" && ++posts === 1) { release = () => (post as any).call(this, message, ...rest); return; }
      return (post as any).call(this, message, ...rest);
    };
    const backups = [];
    for (let i = 0; i < 8; i++) {
      entry.document = { ...original, sourceImport: { xml: "x".repeat(1024 * 1024) },
        blocks: [{ ...original.blocks[0], runs: [[`SNAPSHOT ${i}`, false, false]] }] };
      backups.push(w.backupEntry(entry, "QUEUE", true));
    }
    entry.document = original;
    await new Promise(resolve => setTimeout(resolve, 0));
    const whileHeld = posts;
    await w.persistWorkspace(false); // Must not wait behind eight backup bodies.
    release!();
    const saved = await Promise.all(backups);
    const restored = await w.loadLocalBackup(saved[7].id);
    return { whileHeld, posts, selected: restored.document.blocks[0].runs[0][0], headers: (await w.localBackups()).filter((b: any) => b.reason === "QUEUE").length };
  });
  expect(result).toEqual({ whileHeld: 1, posts: 8, selected: "SNAPSHOT 7", headers: 8 });
});
