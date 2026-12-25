import { openFileSubmenu } from "./helpers/menus";
import { test, expect } from "@playwright/test";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { launchFake } from "./helpers/native-app";
import { ensureDocument } from "./helpers/document";
import { fakeGoogle, connect } from "./helpers/drive";

test("native authorization shares Drive protocol and file Save As preserves cloud binding and contents", async ({ browserName }) => {
  test.skip(browserName !== "chromium", "Native bridge replacement runs in Chromium; WebKit is covered by common Drive tests.");
  const folder = mkdtempSync(join(tmpdir(), "strom-native-drive-")), app = await launchFake(folder);
  const { page } = app;
  try {
    const google = await fakeGoogle(page);
    let gsi = 0;
    page.on("request", request => { if (request.url().startsWith("https://accounts.google.com/gsi/")) gsi++; });
    await expect(page.locator("#status")).toHaveText("Lokal bereit"); await ensureDocument(page);
    await page.evaluate(() => {
      const state = window as any, original = state.__TAURI__.core.invoke;
      state.nativeDriveCalls = [];
      state.__TAURI__.core.invoke = (command: string, args: any, options: any) => {
        state.nativeDriveCalls.push({ command, args: command.startsWith("native_drive_") ? args : undefined });
        if (command === "native_drive_authorize") return Promise.resolve({ authorizationId: args.requestId,
          access_token: "SYNTHETIC_ACCESS_TOKEN", expires_in: 3600, scope: "https://www.googleapis.com/auth/drive.file" });
        if (command === "native_drive_accept") return Promise.resolve({ warning: null });
        if (command === "native_drive_cancel" || command === "native_drive_disconnect") return Promise.resolve();
        return original(command, args, options);
      };
    });
    await page.locator(".tiptap").pressSequentially("NATIVE GEMEINSAME FASSUNG");
    await connect(page);
    expect(gsi).toBe(0);
    await page.locator(".tiptap").press("Control+s");
    const choose = page.getByRole("dialog", { name: "Speichern unter", exact: true });
    await choose.getByLabel("Projektname", { exact: true }).fill("NATIVES DRIVE PROJEKT");
    await choose.getByLabel("Geräteabgleich", { exact: true }).check();
    await choose.getByRole("button", { name: "Speichern", exact: true }).click();
    await expect(page.locator("#sync-status")).toContainText("Auf Drive gespeichert");
    await expect(page.locator("#native-target")).toBeHidden();
    expect(google.uploads).toBe(1);
    const current = [...google.files.values()].find(file => file.meta.appProperties?.ssRole === "current")!;
    expect(JSON.stringify(current.revision)).toContain("NATIVE GEMEINSAME FASSUNG");
    const previousCloud = JSON.stringify(current.revision);
    const file = join(folder, "Separate Datei.stromscript"); app.dialogs([file]);
    await page.keyboard.press("Control+Shift+s");
    await choose.getByLabel("Speicherziel", { exact: true }).selectOption("file");
    await choose.getByRole("button", { name: "Speichern", exact: true }).click();
    await expect(page.locator("#native-target")).toHaveAttribute("data-state", "saved");
    expect(readFileSync(file, "utf8")).toContain("NATIVE GEMEINSAME FASSUNG");
    expect(JSON.stringify(current.revision)).toBe(previousCloud);
    const result = await page.evaluate(async () => {
      const w = await import("/Stromscript/src/workspace.ts" as string);
      return { fileTarget: w.activeEntry().target, fileHasDrive: !!w.activeEntry().drive,
        cloud: Object.values(w.workspace.documents).filter((entry: any) => !!entry.drive).length,
        calls: (window as any).nativeDriveCalls.map((call: any) => call.command) };
    });
    expect(result.fileTarget).toBe("file"); expect(result.fileHasDrive).toBe(false); expect(result.cloud).toBe(1);
    expect(result.calls.filter((command: string) => command === "native_drive_authorize")).toHaveLength(1);
    expect(result.calls.filter((command: string) => command === "native_drive_accept")).toHaveLength(1);
    expect(result.calls.filter((command: string) => command === "native_write")).toHaveLength(1);
  } finally { await app.stop(); }
});

test("closing native login cancels opaque request and late candidate never activates account", async ({ browserName }) => {
  test.skip(browserName !== "chromium", "Native bridge replacement runs in Chromium.");
  const app = await launchFake(mkdtempSync(join(tmpdir(), "strom-native-auth-")));
  const { page } = app;
  try {
    await expect(page.locator("#status")).toHaveText("Lokal bereit");
    await page.evaluate(() => {
      const state = window as any, original = state.__TAURI__.core.invoke;
      state.__TAURI__.core.invoke = (command: string, args: any, options: any) => {
        if (command === "native_drive_authorize") {
          state.authRequest = args.requestId;
          return new Promise(resolve => state.releaseAuth = () => resolve({ authorizationId: args.requestId,
            access_token: "SYNTHETIC_LATE_TOKEN", expires_in: 3600, scope: "https://www.googleapis.com/auth/drive.file" }));
        }
        if (command === "native_drive_cancel") { state.cancelRequest = args.requestId; return Promise.resolve(); }
        if (command === "native_drive_disconnect") return Promise.resolve();
        return original(command, args, options);
      };
    });
    await page.getByText("Datei", { exact: true }).click(); await openFileSubmenu(page, "Google Drive"); await page.locator("#drive-connect").click();
    const dialog = page.getByRole("dialog", { name: "Google Drive verbinden", exact: true });
    await dialog.getByRole("button", { name: "Mit Google anmelden", exact: true }).click();
    await page.waitForFunction(() => !!(window as any).releaseAuth);
    await dialog.getByRole("button", { name: "Schließen", exact: true }).click();
    await page.waitForFunction(() => (window as any).cancelRequest === (window as any).authRequest);
    await page.evaluate(() => (window as any).releaseAuth());
    await expect(page.locator("#drive-account-status")).toContainText("Drive nicht verbunden");
    await expect(page.getByRole("dialog")).toHaveCount(0);
  } finally { await app.stop(); }
});

test("native setup is local, usable immediately and a closed setup cannot activate a late result", async ({ browserName }) => {
  test.skip(browserName !== "chromium", "Native bridge replacement runs in Chromium.");
  const app = await launchFake(mkdtempSync(join(tmpdir(), "strom-native-setup-")));
  const { page } = app;
  try {
    await expect(page.locator("#status")).toHaveText("Lokal bereit");
    await page.evaluate(() => {
      const state = window as any, original = state.__TAURI__.core.invoke;
      state.configured = false; state.setupCalls = [];
      state.__TAURI__.core.invoke = (command: string, args: any, options: any) => {
        state.setupCalls.push({ command, args });
        if (command === "native_drive_configuration") return Promise.resolve({ configured: state.configured, clientId: "SYNTH.apps.googleusercontent.com", warning: null });
        if (command === "native_drive_configure") return new Promise(resolve => {
          state.setupRequest = args.requestId;
          state.finishSetup = (configured: boolean | null) => {
            if (configured !== null) state.configured = configured;
            resolve(configured === null ? null : { configured, clientId: "SYNTH.apps.googleusercontent.com", warning: null });
          };
        });
        if (command === "native_drive_cancel") { state.cancelSetup = args.requestId; return Promise.resolve(); }
        if (command === "native_drive_disconnect") return Promise.resolve();
        return original(command, args, options);
      };
    });
    const open = async () => {
      await page.getByText("Datei", { exact: true }).click(); await openFileSubmenu(page, "Google Drive"); await page.locator("#drive-connect").click();
      return page.getByRole("dialog", { name: "Google Drive verbinden", exact: true });
    };
    let dialog = await open();
    await dialog.getByRole("button", { name: "Desktop-Anmeldung einrichten …", exact: true }).click();
    await page.waitForFunction(() => !!(window as any).finishSetup);
    await page.evaluate(() => (window as any).finishSetup(null));
    await expect(dialog.getByRole("button", { name: "Desktop-Anmeldung einrichten …", exact: true })).toBeEnabled();
    await dialog.getByRole("button", { name: "Desktop-Anmeldung einrichten …", exact: true }).click();
    await page.evaluate(() => (window as any).finishSetup(true));
    await expect(dialog.getByRole("button", { name: "Mit Google anmelden", exact: true })).toBeEnabled();
    await expect(page.locator("#drive-account-status")).toContainText("Drive nicht verbunden");
    await dialog.getByRole("button", { name: "Desktop-Konfiguration ändern …", exact: true }).click();
    await dialog.getByRole("button", { name: "Schließen", exact: true }).click();
    await page.waitForFunction(() => (window as any).cancelSetup === (window as any).setupRequest);
    const pending = await page.evaluate(async () => {
      const { operationWork } = await import("/Stromscript/src/operation-work.ts" as string);
      const state = window as any;
      state.waitedSetup = false; void operationWork.waitAll().then(() => state.waitedSetup = true);
      await Promise.resolve(); return state.waitedSetup;
    });
    expect(pending).toBe(false);
    await page.evaluate(() => (window as any).finishSetup(true));
    await page.waitForFunction(() => (window as any).waitedSetup);
    await expect(page.locator("#drive-account-status")).toContainText("Drive nicht verbunden");
    dialog = await open();
    await expect(dialog.getByRole("button", { name: "Mit Google anmelden", exact: true })).toBeEnabled();
    expect(await page.evaluate(() => (window as any).setupCalls.some((call: any) => call.command === "native_drive_authorize"))).toBe(false);
  } finally { await app.stop(); }
});

test("successful account acceptance preserves a session-only native configuration warning", async ({ browserName }) => {
  test.skip(browserName !== "chromium", "Native bridge replacement runs in Chromium.");
  const app = await launchFake(mkdtempSync(join(tmpdir(), "strom-native-config-warning-")));
  try {
    await expect(app.page.locator("#status")).toHaveText("Lokal bereit");
    const result = await app.page.evaluate(async () => {
      const state = window as any, original = state.__TAURI__.core.invoke;
      state.__TAURI__.core.invoke = (command: string, args: any, options: any) => {
        if (command === "native_drive_configuration") return Promise.resolve({ configured: true,
          clientId: "SYNTH.apps.googleusercontent.com", warning: "Desktop-Konfiguration nur für diese Sitzung aktiv." });
        if (command === "native_drive_authorize") return Promise.resolve({ authorizationId: args.requestId,
          access_token: "SYNTHETIC_ACCESS_TOKEN", expires_in: 3600, scope: "https://www.googleapis.com/auth/drive.file" });
        if (command === "native_drive_accept") return Promise.resolve({ warning: null });
        if (command === "native_drive_disconnect") return Promise.resolve();
        return original(command, args, options);
      };
      const { NativeAuthorization } = await import("/Stromscript/src/native-authorization.ts" as string);
      const { GoogleSession } = await import("/Stromscript/src/drive-client.ts" as string);
      const provider = new NativeAuthorization();
      const session = new GoogleSession(provider, async () => new Response(JSON.stringify({ user: {
        permissionId: "synthetic-account-a", displayName: "Synthetisches Testkonto" } }), { status: 200 }));
      await session.prepare(); await session.authorize();
      return { connected: !!session.token(), warning: session.warning };
    });
    expect(result.connected).toBe(true);
    expect(result.warning).toContain("Desktop-Konfiguration nur für diese Sitzung");
  } finally { await app.stop(); }
});

test("normal save adds device sharing to a legacy native file while keeping its file receipt independent", async ({ browserName }) => {
  test.skip(browserName !== "chromium", "Native bridge replacement");
  const folder = mkdtempSync(join(tmpdir(), "strom-native-combined-")), file = join(folder, "GEMEINSAM.stromscript");
  writeFileSync(file, JSON.stringify({ format: "stromscript", version: 1, blocks: [{ id: "99000000-0000-4000-8000-000000000001", kind: 3, runs: [["SYNTHETISCHE DATEI", false, false]] }] }));
  const originalBytes=readFileSync(file,"utf8");
  const app = await launchFake(folder), { page } = app;
  try {
    await fakeGoogle(page); await expect(page.locator("#status")).toHaveText("Lokal bereit"); await ensureDocument(page);
    await page.evaluate(() => {
      const state = window as any, original = state.__TAURI__.core.invoke;
      state.restoreCalls = [];
      state.__TAURI__.core.invoke = (command: string, args: any, options: any) => {
        if (command === "native_drive_authorize") { state.restoreCalls.push(args.silent); return Promise.resolve({ authorizationId: args.requestId, access_token: "SYNTHETIC_ACCESS_TOKEN", expires_in: 3600, scope: "https://www.googleapis.com/auth/drive.file" }); }
        if (command === "native_drive_accept") return Promise.resolve({ warning: null });
        if (command === "native_drive_cancel" || command === "native_drive_disconnect") return Promise.resolve();
        return original(command, args, options);
      };
    });
    app.dialogs([file]); await page.locator("#open").evaluate((el: HTMLButtonElement) => el.click());
    await page.locator('[data-action="native-open"]').click();
    await expect(page.locator("#native-target")).toHaveAttribute("data-state", "unsaved");
    expect(readFileSync(file,"utf8")).toBe(originalBytes);
    await connect(page); await page.locator(".tiptap").press("Control+s");
    const choice = page.getByRole("dialog", { name: "Speichern unter", exact: true });
    await expect(choice.getByLabel("Geräteabgleich")).toBeChecked();
    await choice.getByRole("button", { name: "Speichern", exact: true }).click();
    await expect(page.locator("#sync-status")).toContainText("Auf Drive gespeichert");
    await expect(page.locator("#native-target")).toHaveAttribute("data-state", "saved");
    const id = await page.evaluate(async () => (await import("/Stromscript/src/workspace.ts" as string)).activeEntry().drive.documentId);
    expect(JSON.parse(readFileSync(file, "utf8")).documentId).toBe(id);
    await page.locator(".tiptap").press("Control+End"); await page.keyboard.type(" WEITERE FASSUNG"); await page.keyboard.press("Control+s");
    await expect(page.locator("#native-target")).toHaveAttribute("data-state", "saved");
    await expect(page.locator("#sync-status")).toContainText("Auf Drive gespeichert");
    expect(readFileSync(file, "utf8")).toContain("WEITERE FASSUNG");
    await page.evaluate(() => {
      const now = Date.now(); Date.now = () => now + 4000000;
      window.dispatchEvent(new Event("online"));
    });
    await expect.poll(() => page.evaluate(() => (window as any).restoreCalls.includes(true))).toBe(true);
    await expect(page.getByRole("dialog", { name: "Google Drive verbinden", exact: true })).toHaveCount(0);
    await expect(page.locator("#drive-account-status")).toContainText("Drive verbunden");
  } finally { await app.stop(); }
});

test("silent account restoration discards a mismatched account before acceptance", async ({ page }) => {
  await page.goto("./"); await expect(page.locator("#status")).toHaveText("Lokal bereit"); await ensureDocument(page);
  const result = await page.evaluate(async () => {
    const { GoogleSession } = await import("/Stromscript/src/drive-client.ts" as string);
    let accepted = false, discarded = false, interactive: boolean | undefined;
    const provider = { prepare: async () => {}, authorize: async (_select: boolean, _signal: AbortSignal, show?: boolean) => { interactive = show; return { access_token: "SYNTHETIC", expires_in: 3600, scope: "https://www.googleapis.com/auth/drive.file" }; },
      accept: async () => { accepted = true; return undefined; }, discard: async () => { discarded = true; } };
    const session = new GoogleSession(provider, async () => new Response(JSON.stringify({ user: { permissionId: "OTHER_ACCOUNT" } }), { status: 200 }));
    const error = await session.authorize(false, false, "EXPECTED_ACCOUNT").then(() => "", (error: Error) => error.message);
    return { accepted, discarded, interactive, connected: !!session.token(), error };
  });
  expect(result).toMatchObject({ accepted: false, discarded: true, interactive: false, connected: false });
  expect(result.error).toContain("stimmt nicht überein");
});
