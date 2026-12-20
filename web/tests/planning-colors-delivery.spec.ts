import { test, expect } from "@playwright/test";
import { planningFixture, planId } from "./helpers/planning-color-fixture";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

test("delivered minute labels and project presets work on their first offline use and survive reopen without changing relative plans", async ({ page, context }, info) => {
  test.skip(!process.env.STROM_PLANNING_BUILT && !process.env.STROM_PLANNING_PUBLIC, "Separate built/public acceptance");
  test.setTimeout(90000);
  await page.addInitScript(() => { localStorage.setItem("stromscript-workshop-open", "true"); localStorage.setItem("stromscript-status-display", "[]"); });
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.goto("./"); await expect(page.locator("#status")).toHaveText("Lokal bereit");
  const build = await (await page.request.get("./build-info.json", { headers: { "Cache-Control": "no-cache" } })).json();
  if (process.env.STROM_EXPECTED_COMMIT) expect(build.sourceCommit).toBe(process.env.STROM_EXPECTED_COMMIT);
  await page.evaluate(async () => {
    await Promise.race([ (async () => { await navigator.serviceWorker.ready; if (!navigator.serviceWorker.controller) await new Promise(resolve => navigator.serviceWorker.addEventListener("controllerchange", resolve, { once: true })); })(), new Promise((_resolve, reject) => setTimeout(() => reject(Error("No controlling service worker after 60s")), 60000)) ]);
  });
  const fixture: any = planningFixture(null, .5); fixture.project.layout = { colors: { 5: "#224466", 99: "#abcdef" } };
  await page.locator("#file").setInputFiles({ name: "SYNTHETISCHE-MINUTEN-FARB-LIEFERPROBE.stromscript", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture)) });
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  await context.setOffline(true);
  try {
    await page.reload(); await expect(page.locator("#status")).toHaveText("Lokal bereit");
    const openColors = async () => { await page.getByText("Ansicht", { exact: true }).click(); await page.locator("#format-colors").click(); };
    const closeColors = async () => page.getByRole("button", { name: "Schließen", exact: true }).click();
    await openColors(); await page.getByRole("radio", { name: "Standard", exact: true }).check();
    await page.getByRole("radio", { name: "Custom 2", exact: true }).check();
    await page.getByLabel("Atmo", { exact: true }).fill("#112233"); await page.getByLabel("Atmo", { exact: true }).dispatchEvent("change");
    await page.getByRole("radio", { name: "Monochrom", exact: true }).check();
    await expect(page.getByLabel("Atmo", { exact: true })).toHaveValue("#000000");
    await page.getByRole("radio", { name: "Custom 1", exact: true }).check(); await expect(page.getByLabel("Atmo", { exact: true })).toHaveValue("#224466");
    await page.getByRole("radio", { name: "Custom 2", exact: true }).check(); await expect(page.getByLabel("Atmo", { exact: true })).toHaveValue("#112233"); await closeColors();
    await page.locator("#side-tab-plan").click();
    await expect(page.locator(`.idea[data-idea-id="${planId(2)}"]`)).toHaveAttribute("data-meta", "Geplant bei ca. 1:00 min (nach aktueller Skriptschätzung)");
    const pdf = page.waitForEvent("download"); await page.locator("#pdf").click(); const deliveredPdf = await pdf; await deliveredPdf.saveAs(info.outputPath("offline-preset.pdf"));
    await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
    await page.reload(); await expect(page.locator("#status")).toHaveText("Lokal bereit");
    await openColors(); await expect(page.getByRole("radio", { name: "Custom 2", exact: true })).toBeChecked(); await expect(page.getByLabel("Atmo", { exact: true })).toHaveValue("#112233");
    if (process.env.STROM_PLANNING_SHOTS) { mkdirSync(process.env.STROM_PLANNING_SHOTS, { recursive: true }); await page.screenshot({ path: join(process.env.STROM_PLANNING_SHOTS, `${info.project.name}-delivered-presets.png`) }); }
    await closeColors(); await page.locator("#side-tab-plan").click();
    await expect(page.locator(`.idea[data-idea-id="${planId(2)}"]`)).toHaveAttribute("data-meta", "Geplant bei ca. 1:00 min (nach aktueller Skriptschätzung)");
    await page.getByText("Datei", { exact: true }).click(); const pending = page.waitForEvent("download"); await page.locator("#download-copy").click();
    const stream = await (await pending).createReadStream(), parts: Buffer[] = []; for await (const part of stream!) parts.push(part as Buffer); const saved = JSON.parse(Buffer.concat(parts).toString());
    expect(saved.project.ideas).toEqual(fixture.project.ideas); expect(saved.project.forgePlan).toBeUndefined();
    expect(saved.project.layout.colors[5]).toBe("#112233"); expect(saved.project.layout.formatColorPresets.custom1).toMatchObject({ ...fixture.project.layout.colors, 6: "#D00000", cast: "#0000CC" }); expect(saved.project.layout.formatColorPresets.custom2[5]).toBe("#112233");
    expect(saved.blocks).toEqual(fixture.blocks); expect(saved.project.roles).toEqual(fixture.project.roles);
    await info.attach("delivered-program", { body: JSON.stringify({ ...build, firstUseOffline: true, source: process.env.STROM_PLANNING_PUBLIC ? "public HTTPS" : "built package" }), contentType: "application/json" });
  } finally { await context.setOffline(false); }
});
