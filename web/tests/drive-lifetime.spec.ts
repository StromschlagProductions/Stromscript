import { openFileSubmenu } from "./helpers/menus";
import { test, expect } from "@playwright/test";
import { fakeGoogle, ready, connect, manager, manualSync } from "./helpers/drive";

test("late account A failure cannot disconnect verified B even when fetch ignores abort", async ({ page }) => {
  await ready(page);
  const result = await page.evaluate(async () => {
    const { GoogleSession } = await import("/Stromscript/src/drive-client.ts" as string);
    let count = 0, release!: (response: Response) => void, start!: () => void;
    const started = new Promise<void>(resolve => start = resolve);
    const provider = { prepare: async () => {}, authorize: async () => ({
      access_token: `synthetic-${++count}`, expires_in: 3600, scope: "https://www.googleapis.com/auth/drive.file",
    }) };
    const fetcher = async (_url: string, init: RequestInit) => {
      if ((init.headers as any).Authorization === "Bearer synthetic-1") {
        start(); return new Promise<Response>(resolve => release = resolve);
      }
      return Response.json({ user: { permissionId: "B", displayName: "B" } });
    };
    const session = new GoogleSession(provider, fetcher);
    const old = session.authorize().catch((error: any) => error.kind);
    await started;
    const account = await session.authorize(true);
    const generation = session.generation;
    release(Response.json({}, { status: 401 }));
    return { old: await old, account: account.permissionId, generationUnchanged: session.generation === generation, token: session.token() };
  });
  expect(result).toEqual({ old: "superseded", account: "B", generationUnchanged: true, token: "synthetic-2" });
});

test("account candidate clears old token and cancellation rejects late success", async ({ page }) => {
  await ready(page);
  const result = await page.evaluate(async () => {
    const { GoogleSession } = await import("/Stromscript/src/drive-client.ts" as string);
    let count = 0, release!: (value: any) => void;
    const candidate = { access_token: "synthetic-candidate", expires_in: 3600, scope: "https://www.googleapis.com/auth/drive.file" };
    const session = new GoogleSession({ prepare: async () => {}, authorize: () => ++count === 1
      ? Promise.resolve(candidate) : new Promise(resolve => release = resolve) },
      async () => Response.json({ user: { permissionId: "A", displayName: "A" } }));
    await session.authorize();
    const work = session.authorize(true).catch((error: any) => error.kind);
    const during = session.token();
    session.disconnect(); release(candidate);
    return { during, result: await work, after: session.token() };
  });
  expect(result).toEqual({ during: "", result: "superseded", after: "" });
});

test("closing login before account verification prevents late connection and storage dialog", async ({ page }) => {
  await fakeGoogle(page); await ready(page);
  let release!: () => void;
  const gate = new Promise<void>(resolve => release = resolve);
  let held = false;
  await page.route("https://www.googleapis.com/drive/v3/about?**", async route => {
    held = true; await gate;
    await route.fulfill({ contentType: "application/json", body: JSON.stringify({ user: { permissionId: "late-A", displayName: "A" } }) }).catch(() => {});
  });
  await page.getByText("Datei", { exact: true }).click(); await openFileSubmenu(page, "Google Drive"); await page.locator("#drive-connect").click();
  const dialog = page.getByRole("dialog", { name: "Google Drive verbinden", exact: true });
  await dialog.getByRole("button", { name: "Mit Google anmelden", exact: true }).click();
  await expect.poll(() => held).toBe(true);
  await dialog.getByRole("button", { name: "Schließen", exact: true }).click();
  release(); await page.waitForTimeout(100);
  await expect(page.locator("#drive-account-status")).toContainText("Drive nicht verbunden");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  expect(await page.evaluate(async () => {
    const d = await import("/Stromscript/src/drive-workspace.ts" as string); return d.isDriveConnected();
  })).toBe(false);
});

test("closing during held Drive upload cancels local continuation and keeps durable retry identity", async ({ page }) => {
  const google = await fakeGoogle(page); await ready(page); await connect(page);
  const d = await manager(page);
  await d.getByRole("button", { name: "Aktuelles lokales Dokument nach Drive übernehmen", exact: true }).click();
  await expect(page.locator("#sync-status")).toContainText("Auf Drive gespeichert");
  await d.getByRole("button", { name: "Schließen", exact: true }).click();
  await page.locator(".tiptap").pressSequentially(" NUR ALTE ABSICHT");
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  google.holdNextUpload(); await manualSync(page); await expect.poll(() => google.held).toBe(true);
  const pending = await page.evaluate(async () => {
    const w = await import("/Stromscript/src/workspace.ts" as string);
    const e = w.activeEntry();
    (window as any).closingDriveEntry = e;
    (window as any).driveClose = w.closeDocument(e.id);
    return { fileId: e.drive.pending.fileId, revisionId: e.drive.pending.revision.revisionId };
  });
  await page.getByRole("dialog", { name: "Änderungen speichern" }).getByRole("button", { name: "Verwerfen", exact: true }).click();
  expect(await page.evaluate(() => (window as any).driveClose)).toBe(true);
  // The remote server may already have accepted an aborted write. Its result
  // must not acknowledge or revive the closed local document.
  google.releaseUpload(); await page.waitForTimeout(100);
  const result = await page.evaluate(async () => {
    const w = await import("/Stromscript/src/workspace.ts" as string), e = (window as any).closingDriveEntry;
    return { open: w.workspace.order.includes(e.id), loaded: !!w.workspace.documents[e.id],
      fileId: e.drive.pending?.fileId, revisionId: e.drive.pending?.revision.revisionId, discarded: e.discarded };
  });
  expect(result).toEqual({ ...pending, open: false, loaded: false, discarded: true });
  await manualSync(page);
  expect(google.currentWrites).toBe(0);
});

test("disconnect while first binding waits for backup cannot create a stale document association", async ({ page }) => {
  await page.addInitScript(() => {
    const add = Worker.prototype.addEventListener;
    Worker.prototype.addEventListener = function(type: string, listener: any, options?: any) {
      if (type !== "message") return add.call(this, type, listener, options);
      const worker = this;
      return add.call(this, type, (event: Event) => {
        const data = (event as MessageEvent).data, state = window as any;
        if (data.id === state.heldBindingBackup) state.releaseBindingBackup = () => listener.call(worker, event);
        else listener.call(worker, event);
      }, options);
    };
  });
  await fakeGoogle(page); await ready(page); await connect(page);
  await page.evaluate(async () => {
    const post = Worker.prototype.postMessage;
    Worker.prototype.postMessage = function(message: any, ...rest: any[]) {
      if (message.operation === "backup-add") {
        Worker.prototype.postMessage = post; (window as any).heldBindingBackup = message.id;
      }
      return (post as any).call(this, message, ...rest);
    };
    const w = await import("/Stromscript/src/workspace.ts" as string), d = await import("/Stromscript/src/drive-workspace.ts" as string);
    (window as any).bindingOwner = w.activeEntry();
    (window as any).bindingSave = d.saveToDrive().then(() => "saved", (error: any) => error.kind);
  });
  await page.waitForFunction(() => !!(window as any).releaseBindingBackup);
  await page.getByText("Datei", { exact: true }).click(); await openFileSubmenu(page, "Google Drive"); await page.locator("#drive-connect").click();
  const d = page.getByRole("dialog", { name: "Google Drive verbinden", exact: true });
  await d.getByRole("button", { name: "Verbindung trennen", exact: true }).click();
  await d.getByRole("button", { name: "Schließen", exact: true }).click();
  const result = await page.evaluate(async () => {
    (window as any).releaseBindingBackup();
    const outcome = await (window as any).bindingSave;
    return { outcome, drive: (window as any).bindingOwner.drive };
  });
  expect(result).toEqual({ outcome: "superseded", drive: undefined });
});
