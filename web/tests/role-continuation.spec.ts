import { test, expect } from "./helpers/platform-test";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { spawnSync } from "node:child_process";
import ts from "typescript";

const id = (n: number) => `27000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

test("continued roles retain original heading format, page geometry and take identity in screen and exported PDF", async ({ page, nativeApp }, info) => {
  test.setTimeout(180000);
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.goto("./");
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
  const compiler = ts.transpileModule(readFileSync("src/gdi-layout.ts", "utf8"), {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
  }).outputText.replace("export class GdiLayout", "window.ContinuationGeometry = class GdiLayout");
  await page.evaluate(compiler);
  for (const name of ["RADIOSPRECHERIN", "RADIOSPRECHERIN AUS DEM NORDSTUDIO"]) {
    const fixture = { format: "stromscript", version: 2, blocks: [
      { id: id(1), kind: 0, runs: [["INT. SYNTHETISCHES STUDIO – TAG", false, false]] },
      { id: id(2), kind: 2, role: id(20), runs: [[name, false, false]] },
      { id: id(3), kind: 3, runs: [["Weitere Nachrichten über die Ermittlungen. ".repeat(220), false, false]] },
      { id: id(4), kind: 2, role: id(21), runs: [["ERZÄHLER", false, false]] },
      { id: id(5), kind: 3, runs: [["Die Durchsage endet.", false, false]] },
    ] };
    await page.locator("#file").setInputFiles({ name: "FORTSETZUNG.stromscript", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture)) });
    await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
    for (const profile of ["classic", "compact", "hybrid"]) for (const zoom of [125, 150]) {
      await page.locator("#profile").selectOption(profile);
      await page.locator("#zoom").selectOption(String(zoom));
      await expect(page.locator("#paper")).toHaveAttribute("data-pagination", "ready");
      await expect(page.locator(".page-continuation").first()).toBeAttached();
      if (nativeApp) await expect.poll(() => page.evaluate(() => (window as any).__STROM_GDI.status)).toBe("ready");
      const state = await page.evaluate(() => {
        const paper = document.querySelector<HTMLElement>("#paper")!, base = paper.getBoundingClientRect();
        const scale = new DOMMatrixReadOnly(getComputedStyle(paper).transform).a, step = 297 * 96 / 25.4 + 22;
        const original = document.querySelector<HTMLElement>('.tiptap p[data-kind="2"]')!, css = getComputedStyle(original);
        const compiler = new (window as any).ContinuationGeometry({ rangeReads: 0, layoutHits: 0, layoutMisses: 0, styleReads: 0 });
        const runs: any[] = [], headings: any[] = [];
        for (const el of document.querySelectorAll<HTMLElement>(".page-continuation")) {
          const box = el.getBoundingClientRect(), style = getComputedStyle(el);
          headings.push({ size: style.fontSize, weight: style.fontWeight, family: style.fontFamily.split(",")[0].trim(), color: style.color,
            deltaX: (box.left - original.getBoundingClientRect().left) / scale });
          const text = [...el.childNodes].filter(n => n.nodeType === Node.TEXT_NODE) as Text[];
          for (const line of compiler.read(el, text, box, scale, -Infinity, Infinity, true, true)) for (const ink of line.runs) {
            const y = (box.top - base.top) / scale + ink.y, page = Math.floor(y / step);
            runs.push({ ...ink, x: ((box.left - base.left) / scale + ink.x) * .75, y: (y - page * step) * .75, page });
          }
        }
        return { runs, pages: Number(paper.dataset.pages), headings,
          ordinary: { size: css.fontSize, weight: css.fontWeight, family: css.fontFamily.split(",")[0].trim(), color: css.color },
          takes: [...document.querySelectorAll('.tiptap p[data-kind="2"]')].map(el => el.getAttribute("data-take")) };
      });
      expect(state.runs.length).toBeGreaterThan(0);
      for (const heading of state.headings) {
        expect(heading).toMatchObject(state.ordinary);
        expect(Math.abs(heading.deltaX)).toBeLessThan(.05);
      }
      expect(state.takes).toEqual(["1", "2"]);
      const folder = info.outputPath(`${name.length}-${profile}-${zoom}`), metadata = folder + ".json", pdf = resolve(folder + ".pdf");
      writeFileSync(metadata, JSON.stringify(state));
      nativeApp?.dialogs([pdf]);
      const downloaded = nativeApp ? undefined : page.waitForEvent("download");
      await page.locator("#pdf").click();
      if (nativeApp) await expect.poll(() => existsSync(pdf)).toBe(true);
      else await (await downloaded!).saveAs(pdf);
      const result = spawnSync(process.env.PYTHON ?? "python", ["../ci/b17/continuation-pdf.py", metadata, pdf], { encoding: "utf8" });
      expect(result.status, result.stdout + result.stderr).toBe(0);
      if (name === "RADIOSPRECHERIN" && profile === "classic" && zoom === 150) {
        await page.locator(".page-continuation").first().scrollIntoViewIfNeeded();
        await page.screenshot({ path: info.outputPath("continued-role-screen.png") });
      }
    }
  }
});
