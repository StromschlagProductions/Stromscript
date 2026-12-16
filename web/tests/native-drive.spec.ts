import { test, expect } from "@playwright/test";
import { mkdtempSync, readFileSync } from "node:fs";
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
    await choose.getByLabel("Speicherziel", { exact: true }).selectOption("drive");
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
    await page.getByText("Datei", { exact: true }).click(); await page.locator("#drive-connect").click();
    const dialog = page.getByRole("dialog", { name: "Google Drive verbinden", exact: true });
    await dialog.getByRole("button", { name: "Mit Google anmelden", exact: true }).click();
    await page.waitForFunction(() => !!(window as any).releaseAuth);
    await dialog.getByRole("button", { name: "Schließen", exact: true }).click();
    await page.waitForFunction(() => (window as any).cancelRequest === (window as any).authRequest);
    await page.evaluate(() => (window as any).releaseAuth());
    await expect(page.locator("#drive-account-status")).toContainText("Nicht verbunden");
    await expect(page.getByRole("dialog")).toHaveCount(0);
  } finally { await app.stop(); }
});
