import { test } from "@playwright/test";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { launchReal } from "./helpers/native-app";
import { captureWorkshop } from "./helpers/workshop-capture";
import { captureComparison } from "./helpers/ui-comparison";

test("real Windows UI: same synthetic fixture, recent submenu and management dialog", async () => {
  test.skip(!process.env.STROM_TAURI_EXE || !process.env.STROM_UI_SHOTS, "Explicit Windows comparison only");
  const root = mkdtempSync(join(process.env.RUNNER_TEMP ?? tmpdir(), "strom-ui-"));
  const app = await launchReal(root, 9349);
  try {
    try {
    const cdp = await app.page.context().newCDPSession(app.page);
    const { windowId } = await cdp.send("Browser.getWindowForTarget");
    await cdp.send("Browser.setWindowBounds", { windowId, bounds: { width: 1640, height: 1060, windowState: "normal" } });
    } catch {
      console.log("Windows frame resizing unavailable; exact 1600x1000 content viewport is still set by Playwright.");
    }
    const capture = process.env.STROM_WORKSHOP_SHOTS ? captureWorkshop : captureComparison;
    await capture(app.page, { root, dialogs: (paths) => app.dialogs(paths) });
  } finally { await app.stop(); }
});
