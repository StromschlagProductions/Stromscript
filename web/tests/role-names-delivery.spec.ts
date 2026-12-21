import { test, expect, type Page } from "@playwright/test";
import { roleNamesFixture, roleId } from "./helpers/role-names-fixture";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

async function exported(page: Page) {
  await page.getByText("Datei", { exact: true }).click(); const pending = page.waitForEvent("download"); await page.locator("#download-copy").click();
  const stream = await (await pending).createReadStream(), parts: Buffer[] = []; for await (const part of stream!) parts.push(part as Buffer); return JSON.parse(Buffer.concat(parts).toString());
}
test("delivered role-list import, literal names, safe batch return and sound spacing work on first offline use and survive reopen", async ({ page, context }, info) => {
  test.skip(!process.env.STROM_ROLES_BUILT && !process.env.STROM_ROLES_PUBLIC, "Separate built/public acceptance");
  test.setTimeout(90000);
  await page.addInitScript(() => { localStorage.setItem("stromscript-workshop-open", "true"); localStorage.setItem("stromscript-status-display", "[]"); });
  await page.setViewportSize({ width: 1600, height: 1000 }); await page.goto("./"); await expect(page.locator("#status")).toHaveText("Lokal bereit");
  const build = await (await page.request.get("./build-info.json", { headers: { "Cache-Control": "no-cache" } })).json();
  expect(build.sourceCommit).toBe(process.env.STROM_EXPECTED_COMMIT);
  await expect(page.locator('script[type="module"][src]')).toHaveAttribute("src", build.entry);
  // waitForFunction treats an async function's Promise as truthy before its
  // boolean resolves. Poll the controller synchronously, then assert registration.
  await page.waitForFunction(() => navigator.serviceWorker.controller?.state === "activated", null, { timeout: 60000 });
  expect(await page.evaluate(async () => (await navigator.serviceWorker.getRegistration())?.active?.state)).toBe("activated");
  const fixture = roleNamesFixture();
  await page.locator("#file").setInputFiles({ name: "SYNTHETISCHE-ROLLEN-KLANG-LIEFERPROBE.stromscript", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture)) });
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  const readiness = await page.evaluate(async () => {
    const registration = await navigator.serviceWorker.getRegistration(), cachesInfo = [];
    for (const name of await caches.keys()) { const cache = await caches.open(name), html = await cache.match('/Stromscript/'); cachesInfo.push({ name, files: (await cache.keys()).length, html: html?.status }); }
    return { active: registration?.active?.state, controller: navigator.serviceWorker.controller?.state, caches: cachesInfo };
  });
  expect(readiness.active).toBe("activated"); expect(readiness.controller).toBe("activated");
  expect(readiness.caches.some(cache => cache.html === 200 && cache.files > 0)).toBe(true);
  console.log("ROLE_DELIVERY_READINESS", JSON.stringify(readiness));
  await info.attach("offline-readiness", { body: JSON.stringify(readiness), contentType: "application/json" });
  await context.setOffline(true);
  try {
    await page.reload(); await expect(page.locator("#status")).toHaveText("Lokal bereit");
    const sound = page.locator(`.tiptap p[id="${roleId(103)}"]`), sfx = page.locator(`.tiptap p[id="${roleId(104)}"]`), music = page.locator(`.tiptap p[id="${roleId(105)}"]`);
    await expect.poll(() => sound.evaluate(e => (e as HTMLElement).innerText)).toContain("BARLO bellt neben Barlometer");
    await expect(sfx).toHaveCSS("margin-top", "0px"); await expect(music).toHaveCSS("margin-top", "0px");
    await page.locator("#workshop-section-1").click(); await page.getByRole("button", { name: "Rollenliste einfügen …", exact: true }).click();
    const dialog = page.getByRole("dialog", { name: "Rollenliste einfügen …", exact: true });
    await dialog.getByLabel("Rollenliste", { exact: true }).fill("Zoe\nKarl von Berg\nDarius\nZOE\nMARA");
    await expect(dialog.getByRole("status")).toContainText("2 neu · 1 vorhanden · 1 wiederholt · 1 mehrdeutig");
    await dialog.getByRole("button", { name: "2 Rollen übernehmen", exact: true }).click(); await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
    const first = await exported(page), added = Object.entries(first.project.roles).filter(([, value]: any) => ["ZOE", "KARL VON BERG"].includes(value.name)); expect(added).toHaveLength(2);
    await page.getByRole("button", { name: "Listenübernahme rückgängig", exact: true }).click();
    const returned = await exported(page); for (const [id] of added) expect(returned.project.roles[id]).toBeUndefined();
    await page.locator("#workshop-section-0").click(); await music.click(); await page.keyboard.press("Control+z");
    const restored = await exported(page); for (const [id, role] of added) expect(restored.project.roles[id]).toEqual(role);
    await music.click(); await page.keyboard.press("End"); await page.keyboard.type(" Zoe und Karl von Berg.");
    await expect.poll(() => music.evaluate(e => (e as HTMLElement).innerText)).toContain("ZOE und KARL VON BERG.");
    const download = page.waitForEvent("download"); await page.locator("#pdf").click(); await (await download).saveAs(info.outputPath("offline-role-names-spacing.pdf"));
    await page.locator("#page-overview-toggle").click(); await expect(page.locator("#page-overview")).toHaveAttribute("data-ready", "true", { timeout: 60000 }); await expect(page.locator('.overview-sheet[data-rendered="true"]').first()).toBeVisible();
    await page.locator("#page-overview-toggle").click();
    await expect(page.locator("#status")).toHaveText("Lokal gespeichert"); await page.reload(); await expect(page.locator("#status")).toHaveText("Lokal bereit");
    await expect.poll(() => music.evaluate(e => (e as HTMLElement).innerText)).toContain("ZOE und KARL VON BERG."); await expect(sfx).toHaveCSS("margin-top", "0px");
    const saved = await exported(page); for (const [id, role] of added) expect(saved.project.roles[id]).toEqual({...role,name:role.name.toLocaleUpperCase("de")});
    for (const [id, role] of Object.entries(fixture.project.roles)) expect(saved.project.roles[id]).toEqual({...role,name:role.name.toLocaleUpperCase("de")});
    expect(saved.blocks.map((block: any) => block.id)).toEqual(fixture.blocks.map(block => block.id));
    expect(saved.blocks[5].runs.map((run: any) => run[0]).join("")).toContain("Zoe und Karl von Berg.");
    expect(saved.blocks[3]).toEqual(fixture.blocks[3]); expect(saved.project.ideaConsultation).toEqual(fixture.project.ideaConsultation); expect(saved.project.ideas).toEqual(fixture.project.ideas); expect(saved.speakers).toEqual(fixture.speakers);
    if (process.env.STROM_ROLE_SHOTS) { mkdirSync(process.env.STROM_ROLE_SHOTS, { recursive: true }); await page.screenshot({ path: join(process.env.STROM_ROLE_SHOTS, `${info.project.name}-roles-spacing-delivered.png`) }); }
    await info.attach("delivered-program", { body: JSON.stringify({ ...build, firstUseOffline: true, source: process.env.STROM_ROLES_PUBLIC ? "public HTTPS" : "built package", roleIds: added.map(([id]) => id), relativeIdeasPreserved: true, authorCasePreserved: true, adjacentSoundMargins: 0 }), contentType: "application/json" });
  } finally { await context.setOffline(false); }
});
