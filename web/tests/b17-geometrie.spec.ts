import { ensureDocument } from "./helpers/document";
import { test, expect } from "@playwright/test";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { launchReal } from "./helpers/native-app";
import { lines } from "./helpers/sharpness";

// B17: Ändert der CSS-zoom im Tauri-Fenster Seitenumbrüche, Rahmenhöhe oder Absatzpositionen gegenüber
// dem bisherigen transform? Die Ausgangslage wird durch Gegenregeln wiederhergestellt und im selben
// Fenster verglichen. Nur synthetischer Text.
test.skip(!process.env.STROM_TAURI_EXE, "Nur mit echter Tauri-Anwendung");
const BASIS =
  "body.native-shell #paper{transform:scale(var(--view-zoom)) !important;zoom:1 !important;will-change:auto !important}";
const zooms = ["100", "125", "150", "200"];

async function snap(page: any) {
  return page.evaluate(() => {
    const r = (e: Element | null) => {
      if (!e) return null;
      const b = e.getBoundingClientRect();
      return [b.left, b.top, b.width, b.height].map((v) => +v.toFixed(1));
    };
    const main = document.querySelector("main")!;
    return {
      frameStyleHeight: document.querySelector<HTMLElement>("#script-frame")?.style.height ?? "",
      frame: r(document.querySelector("#script-frame")),
      paper: r(document.querySelector("#paper")),
      surfaces: document.querySelectorAll(".page-surface").length,
      surfaceRects: [...document.querySelectorAll(".page-surface")].slice(0, 6).map((e) => r(e)),
      scrollHeight: main.scrollHeight,
      paras: [...document.querySelectorAll(".tiptap p")].slice(0, 40).map((e) => r(e)),
    };
  });
}

test("B17 Geometrie: zoom gegen transform", async () => {
  const root = mkdtempSync(join(process.env.RUNNER_TEMP ?? tmpdir(), "strom-b17g-"));
  const app = await launchReal(join(root, "a"), 9480, "--force-device-scale-factor=1.5");
  try {
    const page = app.page;
    await expect(page.locator("#status")).toHaveText(/Lokal/, { timeout: 60000 });
    try {
      const cdp = await page.context().newCDPSession(page);
      const { windowId } = await cdp.send("Browser.getWindowForTarget" as any);
      await cdp.send("Browser.setWindowBounds" as any, { windowId, bounds: { left: 0, top: 0, width: 1920, height: 1080, windowState: "normal" } });
    } catch {}
    await ensureDocument(page);
    await page.locator(".tiptap").click();
    await page.keyboard.press("Control+a");
    for (let i = 0; i < 14; i++)
      for (const l of lines) {
        await page.keyboard.insertText(l);
        await page.keyboard.press("Enter");
      }
    await page.waitForTimeout(1500);
    const report: string[] = [];
    for (const z of zooms) {
      await page.evaluate((zz) => {
        document.documentElement.style.setProperty("--view-zoom", String(Number(zz) / 100));
      }, z);
      await page.waitForTimeout(1200);
      const neu = await snap(page);
      const st = await page.addStyleTag({ content: BASIS });
      await page.waitForTimeout(1200);
      const alt = await snap(page);
      await st.evaluate((e: HTMLElement) => e.remove());
      await page.waitForTimeout(600);
      let maxd = 0;
      const cmp = (a: number[] | null, b: number[] | null) => {
        if (!a || !b) return 0;
        return Math.max(...a.map((v, i) => Math.abs(v - b[i])));
      };
      maxd = Math.max(cmp(neu.frame, alt.frame), cmp(neu.paper, alt.paper), cmp(neu.surfaceRects[0], alt.surfaceRects[0]));
      let pmax = 0;
      neu.paras.forEach((p: any, i: number) => (pmax = Math.max(pmax, cmp(p, alt.paras[i]))));
      report.push(
        `B17G zoom=${z} seiten neu=${neu.surfaces} alt=${alt.surfaces} rahmenhoehe neu=${neu.frameStyleHeight} alt=${alt.frameStyleHeight} scrollHeight neu=${neu.scrollHeight} alt=${alt.scrollHeight} maxAbwRahmenPapier=${maxd.toFixed(1)} maxAbwAbsaetze=${pmax.toFixed(1)}`,
      );
    }
    console.log(report.join("\n"));
  } finally {
    await app.stop();
  }
});
