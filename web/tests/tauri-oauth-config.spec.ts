import { openFileSubmenu } from "./helpers/menus";
import { test, expect } from "@playwright/test";
import { mkdtempSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { launchReal, mode, type NativeApp } from "./helpers/native-app";
const configuration = JSON.parse(readFileSync("../shared/drive-v1.json", "utf8"));

test("Windows local OAuth setup rejects wrong files, preserves source and reloads protected configuration without environment setup", async () => {
  test.skip(mode() !== "real", "Requires the built Windows app and actual DPAPI; fake storage is not evidence.");
  const folder = mkdtempSync(join(tmpdir(), "strom-oauth-config-"));
  let app: NativeApp = await launchReal(folder);
  const source = join(folder, "client_secret_SYNTHETIC.json");
  const protectedPath = join(folder, "native-data", "desktop-client-v1.dpapi");
  const open = async () => {
    await expect(app.page.locator("#status")).toHaveText("Lokal bereit");
    await app.page.getByText("Datei", { exact: true }).click();
    await openFileSubmenu(app.page, "Google Drive"); await app.page.locator("#drive-connect").click();
    return app.page.getByRole("dialog", { name: "Google Drive verbinden", exact: true });
  };
  try {
    let dialog = await open();
    const setup = dialog.getByRole("button", { name: "Desktop-Anmeldung einrichten …", exact: true });
    await expect(setup).toBeEnabled();
    await expect(dialog.locator(".desktop-oauth-setup")).toContainText(configuration.desktopClientId);
    app.dialogs([null]); await setup.click(); await expect(setup).toBeEnabled();
    expect(existsSync(protectedPath)).toBe(false);
    const wrong = JSON.stringify({ web: { client_id: configuration.desktopClientId, client_secret: "SYNTHETIC_NOT_RENDERED" } });
    writeFileSync(source, wrong); app.dialogs([source]); await setup.click();
    await expect(dialog.getByRole("alert")).toContainText("installed");
    expect(readFileSync(source, "utf8")).toBe(wrong);
    expect(existsSync(protectedPath)).toBe(false);
    const right = JSON.stringify({ installed: { client_id: configuration.desktopClientId,
      client_secret: "SYNTHETIC_NOT_RENDERED", auth_uri: "https://accounts.google.com/o/oauth2/auth", token_uri: "https://oauth2.googleapis.com/token" } });
    writeFileSync(source, right); app.dialogs([source]); await setup.click();
    await expect(dialog.getByRole("button", { name: "Mit Google anmelden", exact: true })).toBeEnabled();
    await expect(dialog.getByRole("alert")).toHaveCount(0);
    expect(readFileSync(source, "utf8")).toBe(right);
    expect(readFileSync(protectedPath).includes(Buffer.from("SYNTHETIC_NOT_RENDERED"))).toBe(false);
    expect(await app.page.locator("body").textContent()).not.toContain("SYNTHETIC_NOT_RENDERED");
    await expect(app.page.locator("#drive-account-status")).toContainText("Drive nicht verbunden");
    await dialog.getByRole("button", { name: "Schließen", exact: true }).click();
    await app.closeWindow();
    expect(await app.exited()).toBe(true);
    await app.stop();
    // A different CDP port prevents a dying previous WebView from falsely
    // satisfying the reload check.
    app = await launchReal(folder, 9334);
    dialog = await open();
    await expect(dialog.getByRole("button", { name: "Mit Google anmelden", exact: true })).toBeEnabled();
    await expect(dialog.getByRole("button", { name: "Desktop-Konfiguration ändern …", exact: true })).toBeVisible();
    await expect(dialog.getByRole("button", { name: "Desktop-Anmeldung einrichten …", exact: true })).toHaveCount(0);
    await expect(app.page.locator("#drive-account-status")).toContainText("Drive nicht verbunden");
  } finally { await app.stop(); }
});
