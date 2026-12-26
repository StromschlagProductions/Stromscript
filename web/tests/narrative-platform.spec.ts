import {showForge} from './helpers/forge-ui';
import { test, expect } from "./helpers/platform-test";
import { readFileSync, writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

// The same UI contract runs in Chromium/WebKit and the built Windows/WebView2 app.
// No Vite-only module imports, fake native transport or manuscript hooks.
test("combined Timeline and models in the real platform preserve writing and project identity", async ({ page, nativeApp }) => {
  const folder = mkdtempSync(join(process.env.RUNNER_TEMP ?? tmpdir(), "strom-narrative-"));
  const fixture = readFileSync("../shared/fixtures/studio-v1.json", "utf8");
  const file = join(folder, "SYNTHETISCHE-MODELLPROBE.stromscript"); writeFileSync(file, fixture);
  await page.addInitScript(() => { localStorage.setItem("stromscript-workshop-open", "true"); localStorage.setItem("stromscript-status-display", "[]"); });
  await page.goto("./"); await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await page.setViewportSize({ width: 1600, height: 1000 });
  async function load(name: string) {
    await page.locator("#file").setInputFiles({ name: `${name}.stromscript`, mimeType: "application/json", buffer: Buffer.from(fixture) });
    await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  }
  const open = async () => { await showForge(page,true); await expect(page.locator(".scene-timeline")).toHaveAttribute("data-state", "ready"); };
  await load("MODELL-PLATTFORM");
  await page.locator(".tiptap p[data-kind='3']").first().click(); await page.keyboard.press("End"); await page.keyboard.type(" MODELLPRUEFUNG");
  await page.keyboard.press("Shift+ArrowLeft"); await page.keyboard.press("Shift+ArrowLeft");
  // The browser reports a keyboard selection asynchronously; the author's
  // selection is the one the editor has taken over before the area changes.
  await expect.poll(() => page.locator(".tiptap").evaluate((el: any) => { const { from, to } = el.editor.state.selection; return to - from; })).toBe(2);
  const selection = await page.evaluate(() => getSelection()?.toString());
  const manuscript = await page.locator(".tiptap").innerText();
  await open();
  for (const [model, count] of [["save-cat", 3], ["hero", 12], ["three-act", 3], ["circle", 8], ["custom", 5]] as const) {
    await page.getByLabel("Erzählmodell", { exact: true }).selectOption(model); await expect(page.locator(".narrative-phase")).toHaveCount(count);
  }
  await page.getByLabel("Erzählmodell", { exact: true }).selectOption("three-act");
  await page.getByLabel("Modell-Zeitbasis").selectOption("target"); await page.getByLabel("Zielspielzeit in Minuten").fill("1"); await page.getByLabel("Zielspielzeit in Minuten").press("Tab");
  const end = Number(await page.locator(".timeline-plot").getAttribute("data-axis-end"));
  const widths = await page.locator(".narrative-phase").evaluateAll(els => els.map(el => parseFloat((el as HTMLElement).style.width)));
  expect(widths).toEqual([15, 30, 15].map(n => expect.closeTo(n / end * 100, 4)));
  await page.getByText("Modelloptionen und Details", { exact: true }).click();
  await page.getByLabel("Schema einblenden").uncheck(); await expect(page.locator(".narrative-bands")).toBeHidden(); await page.getByLabel("Schema einblenden").check();
  await page.locator(".narrative-marker").first().focus(); await page.keyboard.press("Enter"); await expect(page.locator(".narrative-detail")).toContainText("Erster Übergang");
  if (process.env.STROM_NARRATIVE_SHOTS) { mkdirSync(process.env.STROM_NARRATIVE_SHOTS, { recursive: true }); await page.screenshot({ path: join(process.env.STROM_NARRATIVE_SHOTS, nativeApp ? "Modelle-Windows.png" : "Modelle-Plattform.png") }); }
  await page.locator("#workshop-section-0").click(); expect(await page.locator(".tiptap").innerText()).toBe(manuscript);
  expect(await page.evaluate(() => getSelection()?.toString())).toBe(selection);
  await page.keyboard.press("Control+z"); await expect(page.locator(".tiptap")).not.toContainText("MODELLPRUEFUNG");
  await page.keyboard.press("Control+Shift+z"); await expect(page.locator(".tiptap")).toContainText("MODELLPRUEFUNG");
  await load("ANDERES-PLATTFORMPROJEKT"); await open(); await expect(page.getByLabel("Erzählmodell", { exact: true })).toHaveValue("none");
  await page.getByRole("tab", { name: /MODELL-PLATTFORM/ }).click(); await expect(page.getByLabel("Erzählmodell", { exact: true })).toHaveValue("three-act");
  await page.getByLabel("Modell-Zeitbasis").selectOption("none"); await expect(page.locator(".narrative-bands")).toBeHidden();
  await page.getByText("Modelloptionen und Details", { exact: true }).click();
  await page.getByText("Phasen, Orientierungspunkte und Herkunft", { exact: true }).click(); await expect(page.locator(".narrative-controls")).toContainText("Syd Field");
  await page.locator("#workshop-section-0").click();
});
