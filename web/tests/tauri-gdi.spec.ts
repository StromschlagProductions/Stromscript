import { test, expect } from "@playwright/test";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { launchReal } from "./helpers/native-app";
import { workshopFixture } from "./helpers/workshop-fixture";

test("editable current application with confirmed Qt GDI paint", async ({}, info) => {
  test.skip(!process.env.STROM_TAURI_EXE, "Real Windows integration only");
  const root = mkdtempSync(join(process.env.RUNNER_TEMP ?? tmpdir(), "strom-gdi-"));
  const launched = Date.now(), app = await launchReal(root, 9355);
  const observations: any[] = [];
  try {
    const page = app.page;
    await expect(page.locator("#status")).toHaveText("Lokal bereit");
    const startupMs = Date.now() - launched;
    console.log("B17_STARTUP", JSON.stringify({ startupMs }));
    try {
      const cdp = await page.context().newCDPSession(page);
      const { windowId } = await cdp.send("Browser.getWindowForTarget");
      await cdp.send("Browser.setWindowBounds", { windowId, bounds: { width: 1640, height: 1060, windowState: "normal" } });
      await cdp.detach();
    } catch {}
    await page.setViewportSize({ width: 1600, height: 1000 });
    await page.locator("#file").setInputFiles({ name: "GDI-SYNTHETISCH.stromscript", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(workshopFixture())) });
    await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
    await expect.poll(() => page.evaluate(() => (window as any).__STROM_GDI?.status)).toBe("ready");
    console.log("B17_INITIAL_GDI_READY", JSON.stringify({ sinceProcessLaunchMs: Date.now() - launched }));
    for (const zoom of [125, 150]) {
      await page.locator("#zoom").selectOption(String(zoom));
      await expect(page.locator("#paper")).toHaveAttribute("data-pagination", "ready");
      await page.evaluate(() => (window as any).__strom.editor.commands.focus("end"));
      await expect.poll(() => page.evaluate(() => (window as any).__STROM_GDI?.status)).toBe("ready");
      const text = await page.evaluate(() => (window as any).__strom.editor.state.doc.textContent);
      const samples: number[] = [];
      for (const character of " GDI Schreibprobe") {
        const before = await page.evaluate(() => (window as any).__STROM_GDI.renders);
        const begin = Date.now(); await page.keyboard.insertText(character);
        await expect.poll(() => page.evaluate(() => (window as any).__STROM_GDI.renders), { intervals: [1, 2, 5, 10] }).toBeGreaterThan(before);
        samples.push(Date.now() - begin);
      }
      await expect(page.locator(".tiptap")).toContainText("GDI Schreibprobe");
      await page.keyboard.press("Control+z");
      await expect.poll(() => page.evaluate(() => (window as any).__strom.editor.state.doc.textContent)).toBe(text);
      await page.keyboard.press("Control+y");
      await expect(page.locator(".tiptap")).toContainText("GDI Schreibprobe");
      const beforePaste = await page.evaluate(() => (window as any).__strom.editor.state.doc.textContent);
      await page.keyboard.press("Control+Shift+ArrowLeft"); await page.keyboard.press("Control+c");
      await page.keyboard.press("ArrowRight"); await page.keyboard.press("Control+v");
      await expect.poll(() => page.evaluate(() => (window as any).__strom.editor.state.doc.textContent)).toBe(beforePaste + "Schreibprobe");
      await page.keyboard.press("Control+z");
      await expect.poll(() => page.evaluate(() => (window as any).__strom.editor.state.doc.textContent)).toBe(beforePaste);
      const selection = await page.evaluate(() => { const e = (window as any).__strom.editor; e.commands.selectAll(); return e.state.selection.toJSON(); });
      expect(selection).toBeTruthy();
      await page.keyboard.press("ArrowRight");
      await page.evaluate(() => { const main = document.querySelector("main")!; main.scrollTop = 0; });
      await expect.poll(() => page.evaluate(() => (window as any).__STROM_GDI.status)).toBe("ready");
      const stats = await page.evaluate(() => ({ ...(window as any).__STROM_GDI }));
      expect(stats.engine).toContain("QWindowsFontEngine");
      expect(stats.runCount).toBeGreaterThan(0);
      await page.screenshot({ path: info.outputPath(`gdi-${zoom}.png`) });
      const result = { zoom, startupMs, inputToNativeImageMs: samples, stats }; observations.push(result);
      console.log("B17_INTEGRATION", JSON.stringify(result));
    }
    const previous = await page.evaluate(() => (window as any).__STROM_GDI.renders);
    const other = workshopFixture(); other.title = "ZWEITES SYNTHETISCHES PROJEKT";
    await page.locator("#file").setInputFiles({ name: "GDI-PROJEKT-B.stromscript", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(other)) });
    await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
    await expect.poll(() => page.evaluate(() => (window as any).__STROM_GDI.renders)).toBeGreaterThan(previous);
    await expect(page.locator("#document-tabs [aria-selected=true]")).toContainText("GDI-PROJEKT-B");
  } finally {
    console.log("B17_LAST_STATE", JSON.stringify(await app.page.evaluate(() => (window as any).__STROM_GDI).catch(() => null)));
    const shot = await app.page.screenshot({ path: info.outputPath("last-actual-app.png") }).catch(() => null);
    if (shot) console.log("B17_SYNTHETIC_SCREENSHOT_BASE64 " + shot.toString("base64"));
    mkdirSync(info.outputDir, { recursive: true }); writeFileSync(info.outputPath("integration.json"), JSON.stringify(observations, null, 2)); await app.stop(); }
});
