import { test, expect } from "@playwright/test";
import { ready } from "./helpers/drive";
import { writingFixture } from "./helpers/writing";

test("retained immutable fields are merged under the same CAS transaction; stale retries and partial failures never rewrite them", async ({ page }) => {
  await ready(page);
  const result = await page.evaluate(async () => {
    const c = await import("/Stromscript/src/workspace-commit.ts" as string);
    const { get } = await import("/Stromscript/node_modules/.vite/deps/idb-keyval.js" as string);
    const key = "SYNTHETIC-DELTA", manifest = { version: 5, order: ["A"], active: "A", documents: { A: { id: "A" } } };
    const doc = (text: string) => ({ format: "stromscript", version: 2, blocks: [{ id: text, kind: 1, runs: [[text, false, false]] }] });
    const original = { id: "A", document: doc("CURRENT A"), savedDocument: doc("SAVED A"), savedSignature: "SIGNATURE A",
      drive: { acknowledged: "ACK A", pending: { revision: { revisionId: "revision-a", document: doc("PENDING A") } } } };
    await c.commitWorkspacePatch(key, manifest, { A: original }, undefined, "a");
    const patch = { id: "A", document: doc("CURRENT B"), drive: { pending: { revision: { revisionId: "revision-b" } } } };
    const fields = { A: ["savedDocument", "savedSignature", "driveAcknowledged", "pendingDocument"] };
    await c.commitWorkspacePatch(key, manifest, { A: patch }, "a", "b", fields);
    const stored = await c.readEntry(key, "A");
    // A duplicate/lost-ACK intent cannot replace a confirmed record even if
    // accidentally supplied different data. A later commit cannot be rewound.
    await c.commitWorkspacePatch(key, manifest, { A: original }, "a", "b");
    const duplicate = await c.readEntry(key, "A");
    await c.commitWorkspacePatch(key, manifest, { A: { ...original, document: doc("CURRENT C") } }, "b", "c");
    const stale = await c.commitWorkspacePatch(key, manifest, { A: patch }, "a", "b", fields).then(() => false, () => true);
    const changed = await c.readEntry(key, "A");
    const extended = { ...manifest, documents: { ...manifest.documents, B: { id: "B" } } };
    const partial = await c.commitWorkspacePatch(key, extended, { A: { ...original, document: doc("MUST ROLLBACK") }, B: { id: "B" } }, "c", "bad", { B: ["savedDocument"] }).then(() => false, () => true);
    const contradiction = await c.commitWorkspacePatch(key, manifest, { A: original }, "c", "bad2", { A: ["savedDocument"] }).then(() => false, () => true);
    return { stored, duplicate, stale, changed, partial, contradiction,
      final: await c.readEntry(key, "A"), head: (await get(key)).commit, missing: await c.readEntry(key, "B") };
  });
  expect(result.stored.document.blocks[0].runs[0][0]).toBe("CURRENT B");
  expect(result.stored.savedDocument.blocks[0].runs[0][0]).toBe("SAVED A");
  expect(result.stored.savedSignature).toBe("SIGNATURE A");
  expect(result.stored.drive.acknowledged).toBe("ACK A");
  expect(result.stored.drive.pending.revision).toMatchObject({ revisionId: "revision-b", document: { blocks: [{ runs: [["PENDING A", false, false]] }] } });
  expect(result.duplicate).toEqual(result.stored);
  expect(result.stale).toBe(true); expect(result.partial).toBe(true); expect(result.contradiction).toBe(true);
  expect(result.changed).toEqual(result.final); expect(result.head).toBe("c"); expect(result.missing).toBeUndefined();
});

test("ordinary recovery sends the changed project once, not its unchanged saved, signature and pending-upload copies", async ({ page }, info) => {
  await ready(page);
  const doc = writingFixture(0);
  const seeded = await page.evaluate(async doc => {
    const w = await import("/Stromscript/src/workspace.ts" as string), s = await import("/Stromscript/src/sync-protocol.ts" as string), m = await import("/Stromscript/src/model.ts" as string);
    w.addDocument(doc, "SYNTHETIC DELTA"); m.setDocumentIdentity(m.newId()); w.capture();
    const e = w.activeEntry();
    w.confirmSaved(e, e.document, e.name);
    e.drive = { accountId: "SYNTHETIC", documentId: e.document.documentId, base: null,
      acknowledged: s.signature(e.document, e.name), pending: { revision: s.makeRevision(e.document.documentId, e.document, e.name, []) } };
    e.target = "drive"; await w.persistWorkspace(false);
    const state = window as any; state.deltaOwner = e.id; state.deltaBefore = e.document;
    const before = new TextEncoder().encode(JSON.stringify(e)).byteLength;
    const post = Worker.prototype.postMessage;
    Worker.prototype.postMessage = function(message: any, ...rest: any[]) {
      const record = message.records?.[e.id];
      if (record) state.deltaLast = { flags: message.retainedFields?.[e.id], bytes: new TextEncoder().encode(JSON.stringify(record)).byteLength,
        document: !!record.document, saved: "savedDocument" in record, signature: "savedSignature" in record,
        ack: "acknowledged" in record.drive, pending: "document" in record.drive.pending.revision };
      return (post as any).call(this, message, ...rest);
    };
    return before;
  }, doc);
  await page.locator(".tiptap").press("Control+End"); await page.keyboard.type(" NEUER TEXT");
  const result = await page.evaluate(async () => {
    const w = await import("/Stromscript/src/workspace.ts" as string), c = await import("/Stromscript/src/workspace-commit.ts" as string);
    await w.persistWorkspace(false);
    const state = window as any, stored = await c.readEntry("stromscript-workspace-04", state.deltaOwner);
    return { sent: state.deltaLast, text: JSON.stringify(stored.document.blocks),
      savedExact: JSON.stringify(stored.savedDocument) === JSON.stringify(state.deltaBefore),
      pendingExact: JSON.stringify(stored.drive.pending.revision.document) === JSON.stringify(state.deltaBefore),
      savedSignature: stored.savedSignature.length, acknowledged: stored.drive.acknowledged.length };
  });
  expect(result.sent).toMatchObject({ document: true, saved: false, signature: false, ack: false, pending: false });
  expect(result.sent.flags.sort()).toEqual(["driveAcknowledged", "pendingDocument", "savedDocument", "savedSignature"]);
  expect(result.sent.bytes).toBeLessThan(seeded / 2);
  expect(result.text).toContain("NEUER TEXT"); expect(result.savedExact).toBe(true); expect(result.pendingExact).toBe(true);
  expect(result.savedSignature).toBeGreaterThan(1024 * 1024); expect(result.acknowledged).toBeGreaterThan(1024 * 1024);
  const metric = { sourceCommit: process.env.STROM_DELTA_SOURCE ?? process.env.GITHUB_SHA ?? "local-working-tree-candidate",
    method: "UTF-8 JSON payload estimate, not the browser's opaque structured-clone byte format",
    jsonBytesBefore: seeded, jsonBytesAfter: result.sent.bytes, retained: result.sent.flags };
  console.log("RECOVERY_DELTA " + JSON.stringify(metric));
  await info.attach("recovery-delta", { body: JSON.stringify(metric), contentType: "application/json" });
});

test("transport reuse follows the record actually committed even when newer input prevents its UI acknowledgement", async ({ page }) => {
  await ready(page);
  await page.locator(".tiptap").pressSequentially("BASE");
  await page.evaluate(async () => {
    const w = await import("/Stromscript/src/workspace.ts" as string), state = window as any;
    w.capture(); const e = w.activeEntry();
    e.target = "file"; state.savedA = e.document;
    w.confirmSaved(e, e.document, e.name); await w.persistWorkspace(false);
    const post = Worker.prototype.postMessage;
    Worker.prototype.postMessage = function(message: any, ...rest: any[]) {
      if (message.records?.[e.id] && state.holdDelta) {
        state.holdDelta = false;
        state.releaseDelta = () => (post as any).call(this, message, ...rest);
        return;
      }
      return (post as any).call(this, message, ...rest);
    };
  });
  await page.locator(".tiptap").press("Control+End"); await page.keyboard.type(" B");
  await page.evaluate(async () => {
    const w = await import("/Stromscript/src/workspace.ts" as string), state = window as any;
    w.capture(); w.confirmSaved(w.activeEntry(), w.activeEntry().document, w.activeEntry().name);
    state.holdDelta = true; state.deltaSaving = w.persistWorkspace(false);
  });
  await page.waitForFunction(() => !!(window as any).releaseDelta);
  await page.keyboard.type(" C");
  const result = await page.evaluate(async () => {
    const w = await import("/Stromscript/src/workspace.ts" as string), c = await import("/Stromscript/src/workspace-commit.ts" as string), state = window as any;
    w.capture(); w.confirmSaved(w.activeEntry(), state.savedA, w.activeEntry().name);
    state.releaseDelta(); await state.deltaSaving; await w.persistWorkspace(false);
    const stored = await c.readEntry("stromscript-workspace-04", w.activeEntry().id);
    return { current: stored.document.blocks.map((block: any) => block.runs.map((run: any) => run[0]).join("")).join(""),
      saved: stored.savedDocument.blocks.map((block: any) => block.runs.map((run: any) => run[0]).join("")).join("") };
  });
  expect(result).toEqual({ current: "BASE B C", saved: "BASE" });
});
