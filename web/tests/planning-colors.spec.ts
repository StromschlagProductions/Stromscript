import { test, expect, type Page } from "@playwright/test";
import { planningFixture, planId } from "./helpers/planning-color-fixture";
import { spawnSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

async function open(page: Page, fixture: any) {
  await page.addInitScript(() => { localStorage.setItem("stromscript-workshop-open", "true"); localStorage.setItem("stromscript-status-display", "[]"); });
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.goto("./"); await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await page.locator("#file").setInputFiles({ name: "SYNTHETISCHE-PLAN-FARBPROBE.stromscript", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture)) });
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
}
const document = (page: Page) => page.evaluate(async () => { const { editor } = await import("/Stromscript/src/main.ts" as string); const { fromEditor } = await import("/Stromscript/src/model.ts" as string); return fromEditor(editor.getJSON()); });
async function colors(page: Page) {
  await page.getByText("Ansicht", { exact: true }).click(); await page.locator("#format-colors").click();
  await expect(page.getByRole("dialog")).toContainText("Formatfarben");
}
const radio = (page: Page, name: string) => page.getByRole("radio", { name, exact: true });
async function capture(page: Page, path: string, fullPage = false) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(document.getAnimations().filter(animation => animation.effect?.getTiming().iterations !== Infinity).map(animation => animation.finished.catch(() => {})));
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
  await page.screenshot({ path, fullPage });
}


test("target and estimate minute labels keep saved fractions and thought text; no basis stays relative", async ({ page }, info) => {
  await open(page, planningFixture());
  const original = await document(page);
  await page.locator("#side-tab-plan").click();
  const idea = page.locator(`.idea[data-idea-id="${planId(2)}"]`);
  await expect(idea).toHaveAttribute("data-meta", /Geplant bei ca\. 17:00 min \(Planungszielzeit\)/);
  if (process.env.STROM_PLANNING_SHOTS) { mkdirSync(process.env.STROM_PLANNING_SHOTS, { recursive: true }); await capture(page, join(process.env.STROM_PLANNING_SHOTS, `${info.project.name}-minutes-target.png`)); }
  expect(await document(page)).toEqual(original);
  const estimated = planningFixture(null, .5);
  await page.locator("#file").setInputFiles({ name: "SKRIPTSCHAETZUNG.stromscript", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(estimated)) });
  await expect(idea).toHaveAttribute("data-meta", /Geplant bei ca\. 1:00 min \(nach aktueller Skriptschätzung\)/);
  if (process.env.STROM_PLANNING_SHOTS) await capture(page, join(process.env.STROM_PLANNING_SHOTS, `${info.project.name}-minutes-estimate.png`));
  expect((await document(page)).project.ideas).toEqual(estimated.project.ideas);
  const empty = { ...estimated, blocks: [estimated.blocks[0]], project: { ...estimated.project, ideas: [{ ...estimated.project.ideas[0], plan: { at: .34 } }] } };
  await page.locator("#file").setInputFiles({ name: "RELATIVE-PLANUNG.stromscript", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(empty)) });
  await expect(idea).toHaveAttribute("data-meta", "Geplant bei 34 %");
  if (process.env.STROM_PLANNING_SHOTS) await capture(page, join(process.env.STROM_PLANNING_SHOTS, `${info.project.name}-relative-without-time.png`));
  expect((await document(page)).project.ideas[0].plan.at).toBe(.34);
});

test("point dragging announces minutes before and after drop and target changes never turn fractions into fixed times", async ({ page }, info) => {
  await open(page, planningFixture());
  await page.locator("#workshop-section-6").click();
  if (await page.locator("#forge-view-timeline").getAttribute("aria-pressed") !== "true") await page.locator("#forge-view-timeline").click();
  // A planned point exists before the async script analysis is ready. Its
  // loading status still changes chart geometry; begin this drag on ready UI.
  await expect(page.locator(".forge .scene-timeline")).toHaveAttribute("data-state", "ready");
  const point = page.locator(`.plan-point[data-idea-id="${planId(2)}"]`);
  await expect(point).toHaveAttribute("title", /17:00 min/);
  // Native hover waits for the actual point's stable, hittable geometry.
  // Separate early bounding boxes can straddle cold-load runtime/layout changes.
  await point.hover({ position: { x: 5, y: 5 } }); await page.mouse.down();
  const plot = await page.locator(".forge .timeline-plot").first().boundingBox();
  await page.mouse.move(plot!.x + plot!.width * .5, plot!.y + 5, { steps: 8 });
  await expect(page.locator(".plan-message")).toHaveText(/Geplant bei ca\. 25:\d\d min.*Vorschau/);
  await page.mouse.up();
  await expect(page.locator(".plan-message")).toHaveText(/Geplant bei ca\. 25:\d\d min \(Planungszielzeit\)$/);
  await expect.poll(async () => (await document(page)).project.ideas[0].plan.at).toBeCloseTo(.5, 2);
  const before = (await document(page)).project.ideas;
  const target = page.locator(".plan-controls input"); await target.fill("60"); await target.press("Tab");
  await expect(point).toHaveAttribute("title", /30:\d\d min/);
  expect((await document(page)).project.ideas).toEqual(before);
  await point.click(); await expect(page.locator(".plan-detail-where")).toContainText("Planungszielzeit");
  if (process.env.STROM_PLANNING_SHOTS) { mkdirSync(process.env.STROM_PLANNING_SHOTS, { recursive: true }); await capture(page, join(process.env.STROM_PLANNING_SHOTS, `${info.project.name}-minutes-drag-and-detail.png`)); }
});

test("four project presets migrate old colors without loss, keep independent custom sets and survive restart", async ({ page }) => {
  const fixture: any = planningFixture(); fixture.project.layout = { colors: { 5: "#123456", 4: "#345678", 99: "#abcdef" }, retained: "unbekannt" };
  await open(page, fixture); const original = await document(page);
  await expect(page.locator("header nav > details").filter({ has: page.locator("#format-colors") }).locator(":scope > summary")).toHaveText("Ansicht");
  await colors(page);
  await expect(page.getByRole("radio")).toHaveCount(4);
  await expect(radio(page, "Custom 1")).toBeChecked();
  expect(await document(page)).toEqual(original);
  await expect(radio(page, "Monochrom")).toHaveAttribute("title", "Alle Skriptelemente schwarz darstellen.");
  await radio(page, "Standard").check();
  expect((await document(page)).project.layout.formatColorPresets.custom1).toMatchObject({ ...fixture.project.layout.colors, 6: "#D00000", cast: "#0000CC" });
  await radio(page, "Custom 2").check(); await page.getByLabel("Atmo", { exact: true }).fill("#ff8800"); await page.getByLabel("Atmo", { exact: true }).dispatchEvent("change");
  await radio(page, "Custom 1").check(); await expect(page.getByLabel("Atmo", { exact: true })).toHaveValue("#123456");
  await radio(page, "Monochrom").check(); await expect(page.getByLabel("Atmo", { exact: true })).toHaveValue("#000000");
  await radio(page, "Custom 2").check(); await expect(page.getByLabel("Atmo", { exact: true })).toHaveValue("#ff8800");
  await page.getByRole("button", { name: "Schließen", exact: true }).click(); await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  await page.reload(); await expect(page.locator("#status")).toHaveText("Lokal bereit"); await colors(page);
  await expect(radio(page, "Custom 2")).toBeChecked(); await expect(page.getByLabel("Atmo", { exact: true })).toHaveValue("#ff8800");
  const saved = await document(page); expect(saved.project.layout.retained).toBe("unbekannt"); expect(saved.blocks).toEqual(original.blocks); expect(saved.project.roles).toEqual(original.project.roles);
  await page.getByRole("button", { name: "Schließen", exact: true }).click();
  await page.locator("#file").setInputFiles({ name: "ANDERES-PROJEKT.stromscript", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(planningFixture())) });
  await colors(page); await expect(radio(page, "Standard")).toBeChecked(); await radio(page, "Custom 2").check(); await expect(page.getByLabel("Atmo", { exact: true })).toHaveValue("#008000");
});

test("preset colors follow the existing PDF and print path and preserve independent role highlights", async ({ page }, info) => {
  const fixture = planningFixture();
  for (const kind of [1, 8, 9]) fixture.blocks.push({ id: planId(900 + kind), kind, runs: [[`SYNTHETISCHES ALTFORMAT ${kind}`, false, false]] });
  await open(page, fixture);
  for (const [preset, expected] of [["Monochrom", 0], ["Custom 1", 0x123456]] as const) {
    await colors(page); await radio(page, preset).check();
    if (preset === "Custom 1") { await page.getByLabel("Atmo", { exact: true }).fill("#123456"); await page.getByLabel("Atmo", { exact: true }).dispatchEvent("change"); }
    await page.getByRole("button", { name: "Schließen", exact: true }).click();
    await page.emulateMedia({ media: "print" }); await expect(page.locator(".tiptap p[data-kind='5']").first()).toHaveCSS("color", preset === "Monochrom" ? "rgb(0, 0, 0)" : "rgb(18, 52, 86)"); await page.emulateMedia({ media: "screen" });
    const pending = page.waitForEvent("download"); await page.locator("#pdf").click(); const path = info.outputPath(`${preset}.pdf`); await (await pending).saveAs(path);
    const result = spawnSync(process.env.PYTHON ?? "python", ["-c", "import fitz,json,sys; print(json.dumps([s['color'] for p in fitz.open(sys.argv[1]) for b in p.get_text('dict')['blocks'] if 'lines' in b for l in b['lines'] for s in l['spans'] if 'SYNTHETISCHER WIND' in s['text']]))", path], { encoding: "utf8" });
    expect(result.status, result.stderr).toBe(0); expect(JSON.parse(result.stdout)).toEqual([expected, expected]);
    if (preset === "Monochrom") {
      await expect(page.locator(".scene-cast").first()).toHaveCSS("color", "rgb(0, 0, 0)");
      for (const kind of [1, 8, 9]) await expect(page.locator(`.tiptap p[data-kind='${kind}']`)).toHaveCSS("color", "rgb(0, 0, 0)");
      const all = spawnSync(process.env.PYTHON ?? "python", ["-c", "import fitz,json,sys; print(json.dumps(sorted(set(s['color'] for p in fitz.open(sys.argv[1]) for b in p.get_text('dict')['blocks'] if 'lines' in b for l in b['lines'] for s in l['spans'] if s['text'].strip()))))", path], { encoding: "utf8" });
      expect(all.status, all.stderr).toBe(0); expect(JSON.parse(all.stdout)).toEqual([0]);
    }
  }
  await colors(page); await radio(page, "Standard").check(); await page.getByRole("button", { name: "Schließen", exact: true }).click();
  await expect(page.locator(".tiptap p[data-kind='9']")).toHaveCSS("color", "rgb(102, 102, 102)");
  await colors(page); await radio(page, "Monochrom").check(); await page.getByRole("button", { name: "Schließen", exact: true }).click();
  await page.locator("#casting").click(); await page.locator("#page-overview-toggle").click();
  await expect(page.locator("#page-overview")).toHaveAttribute("data-ready", "true"); await page.getByRole("checkbox", { name: "Hervorheben MARA", exact: true }).check();
  await expect(page.locator(".overview-sheet svg rect").first()).toHaveAttribute("fill", "#aa55bb");
});

test("color presets remain keyboard accessible at 125/150 percent and a retired project dialog cannot recolor another document", async ({ page }, info) => {
  await open(page, planningFixture());
  for (const [scale, width, height] of [[125, 1600, 1000], [150, 768, 1024], [125, 420, 780]]) {
    await page.setViewportSize({ width, height });
    await page.getByText("Ansicht", { exact: true }).click(); await page.locator("#ui-scale-settings").click();
    await page.locator("#ui-scale").fill(String(scale)); await page.locator("#ui-scale").press("Tab"); await page.locator("#ui-scale-close").click();
    await colors(page);
    for (const preset of ["Standard", "Monochrom", "Custom 1", "Custom 2"]) {
      const option = radio(page, preset); await option.focus(); await page.keyboard.press("Space"); await expect(option).toBeChecked();
      const dialog = page.getByRole("dialog"), box = await dialog.boundingBox();
      expect(box!.x).toBeGreaterThanOrEqual(0); expect(box!.x + box!.width).toBeLessThanOrEqual(width + 1);
      expect(await dialog.evaluate(element => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
      if (process.env.STROM_PLANNING_SHOTS) {
        mkdirSync(process.env.STROM_PLANNING_SHOTS, { recursive: true });
        await capture(page, join(process.env.STROM_PLANNING_SHOTS, `${info.project.name}-${scale}-${width}-${preset}.png`), true);
      }
    }
    await page.getByRole("button", { name: "Schließen", exact: true }).click();
  }
  await colors(page);
  await page.evaluate(() => (window as any).retiredPreset = document.querySelector('input[value="monochrome"]'));
  await page.locator("#file").setInputFiles({ name: "NEUER-FARBBESITZER.stromscript", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(planningFixture())) });
  await expect(page.getByRole("dialog")).toHaveCount(0);
  const before = await document(page);
  await page.evaluate(() => { (window as any).retiredPreset.checked = false; (window as any).retiredPreset.click(); });
  expect(await document(page)).toEqual(before);
});
