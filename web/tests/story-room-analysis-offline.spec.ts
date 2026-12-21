import {showForge} from './helpers/forge-ui';
import { test, expect } from "@playwright/test";
import { storyAnalysisFixture, storyId, storyRoles } from "./helpers/story-room-fixture";

test("built offline package first opens figures, category occupancy and scene jump without any online assistance", async ({ page, context },info) => {
  test.skip(!process.env.STROM_PACKAGED, "Requires the separately built package");
  await page.addInitScript(() => { localStorage.setItem("stromscript-workshop-open", "true"); localStorage.setItem("stromscript-status-display", "[]"); });
  await page.goto("./"); await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller) await new Promise(resolve => navigator.serviceWorker.addEventListener("controllerchange", resolve, { once: true }));
  });
  await page.locator("#file").setInputFiles({ name: "OFFLINE-ANALYSE.stromscript", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(storyAnalysisFixture())) });
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  await context.setOffline(true);
  try {
    await page.reload(); await expect(page.locator("#status")).toHaveText("Lokal bereit");
    await showForge(page,true); await expect(page.locator(".scene-timeline")).toHaveAttribute("data-state", "ready");
    const portraits=page.getByRole('figure',{name:'GEORGE und STEVEN'});
    await expect(portraits.locator('figcaption span')).toHaveText(['GEORGE','STEVEN']);
    await expect.poll(()=>portraits.locator('img').evaluate((img:HTMLImageElement)=>img.complete&&img.naturalWidth===1672&&img.naturalHeight===941)).toBe(true);
    await page.screenshot({path:info.outputPath('Story-Room-portraits-offline.png')});
    await page.locator(".timeline-figures > summary").click(); await page.getByRole("checkbox", { name: "LOTTE", exact: true }).check();
    const markers = page.locator(`.timeline-figure-row[data-role-id='${storyRoles.lotte}'] .timeline-figure-marker`); await expect(markers).toHaveCount(2);
    await markers.first().click(); await page.locator(".timeline-time-analysis > summary").click();
    await page.getByLabel("Bereich der Spielzeitanalyse").selectOption("scene");
    await expect(page.locator(".timeline-category[data-category='speech']")).toContainText("0 Min. 12 Sek.");
    await expect(page.locator(".timeline-category[data-category='atmosphere']")).toContainText("0 Min. 12 Sek.");
    await page.getByRole("button", { name: "Im Skript öffnen", exact: true }).click();
    await expect(page.locator(".tiptap")).toBeFocused();
    expect(await page.evaluate(() => (document.querySelector(".tiptap") as any).editor.state.selection.$head.parent.attrs.id)).toBe(storyId(10));
    await page.keyboard.type("OFFLINE WEITER "); await page.keyboard.press("Control+z"); await expect(page.locator(".tiptap")).not.toContainText("OFFLINE WEITER");
    await page.keyboard.press("Control+Shift+z"); await expect(page.locator(".tiptap")).toContainText("OFFLINE WEITER");
    await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
    await page.reload(); await expect(page.locator("#status")).toHaveText("Lokal bereit"); await expect(page.locator(".tiptap")).toContainText("OFFLINE WEITER");
  } finally { await context.setOffline(false); }
});
