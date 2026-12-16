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
    await expect.poll(() => page.evaluate(() => (window as any).__STROM_GDI?.status)).toBe("ready");
    const startupMs = Date.now() - launched;
    await page.locator("#file").setInputFiles({ name: "GDI-SYNTHETISCH.stromscript", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(workshopFixture())) });
    await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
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
      const selection = await page.evaluate(() => { const e = (window as any).__strom.editor; e.commands.selectAll(); return e.state.selection.toJSON(); });
      expect(selection).toBeTruthy();
      await page.keyboard.press("ArrowRight");
      await page.evaluate(() => { const main = document.querySelector("main")!; main.scrollTop = 0; });
      await expect.poll(() => page.evaluate(() => (window as any).__STROM_GDI.status)).toBe("ready");
      const stats = await page.evaluate(() => ({ ...(window as any).__STROM_GDI }));
      expect(stats.engine).toContain("QWindowsFontEngine");
      expect(stats.runCount).toBeGreaterThan(0);
      await page.screenshot({ path: info.outputPath(`gdi-${zoom}.png`) });
      observations.push({ zoom, startupMs, inputToNativeImageMs: samples, stats });
    }
  } finally { mkdirSync(info.outputDir, { recursive: true }); writeFileSync(info.outputPath("integration.json"), JSON.stringify(observations, null, 2)); await app.stop(); }
});
