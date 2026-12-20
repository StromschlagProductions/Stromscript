import { test, expect } from "./helpers/platform-test";
import { openFileSubmenu } from "./helpers/menus";
import { readFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import type { Page } from "@playwright/test";

async function start(page: Page) {
  await page.addInitScript(() => localStorage.setItem("stromscript-workshop-open", "true"));
  await page.goto("./"); await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await page.locator("#file").setInputFiles({ name: "MENÜPROBE.stromscript", mimeType: "application/json", buffer: readFileSync("../shared/fixtures/studio-v1.json") });
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  await page.locator("#profile").selectOption("classic"); await page.locator("#zoom").selectOption("150");
  await page.locator(".tiptap").press("Control+Home");
  await expect(page.locator("body")).not.toHaveClass(/workshop-moving/);
  await page.evaluate(() => document.fonts.ready);
}
const snapshot = (page: Page) => page.locator(".tiptap").evaluate(el => {
  const editor = (el as any).editor;
  return { document: editor.getJSON(), selection: editor.state.selection.toJSON() };
});

test("one export path keeps actual PDF/Fountain commands, project identity and cursor", async ({ page, nativeApp }, info) => {
  await start(page); const before = await snapshot(page);
  const file = page.locator("nav > details").first();
  await page.getByText("Datei", { exact: true }).click();
  await expect(file.locator("#menu-pdf")).toHaveCount(1);
  await expect(file.locator("#fountain-export")).toHaveCount(1);
  await expect(file.locator(":scope > .menu-items > #menu-pdf, :scope > .menu-items > #fountain-export")).toHaveCount(0);
  await expect(file.locator("#file-export-menu button")).toHaveCount(2);
  for (const [command, extension] of [["menu-pdf", "pdf"], ["fountain-export", "fountain"]]) {
    await openFileSubmenu(page, "Exportieren");
    // A real click following hover must keep the menu open (also touch activation).
    await page.locator("#file-export-menu > summary").click();
    await expect(page.locator("#file-export-menu > .submenu-items")).toBeVisible();
    let bytes: Buffer;
    if (nativeApp) {
      const target = info.outputPath(`MENÜPROBE.${extension}`); nativeApp.dialogs([target]);
      await page.locator("#" + command).click();
      await expect.poll(() => { try { return readFileSync(target).length; } catch { return 0; } }).toBeGreaterThan(20);
      bytes = readFileSync(target);
    } else {
      const download = page.waitForEvent("download"); await page.locator("#" + command).click();
      const result = await download; expect(result.suggestedFilename()).toBe(`MENÜPROBE.${extension}`);
      const chunks: Buffer[] = []; for await (const chunk of (await result.createReadStream())!) chunks.push(chunk);
      bytes = Buffer.concat(chunks);
    }
    if (extension === "pdf") expect(bytes.subarray(0, 5).toString()).toBe("%PDF-");
    else expect(bytes.toString()).toContain("LEUCHTTURM");
    await expect(page.locator("nav details[open]")).toHaveCount(0);
    expect(await snapshot(page)).toEqual(before);
  }
});

test("grouped file menu and submenus stay reachable by pointer and keyboard at narrow widths and UI scales", async ({ page, nativeApp }, info) => {
  await start(page); const before = await snapshot(page);
  const platform = nativeApp ? "Windows" : info.project.name;
  const shot = async (label: string) => {
    if (!process.env.STROM_MENU_SHOTS) return;
    // Let the existing sidebar/viewport transition finish before a design proof.
    await page.waitForTimeout(700);
    mkdirSync(process.env.STROM_MENU_SHOTS, { recursive: true });
    await page.screenshot({ path: join(process.env.STROM_MENU_SHOTS, `${label}-${platform}.png`) });
  };
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.getByText("Datei", { exact: true }).click(); await shot("Datei");
  for (const title of ["Exportieren", "Google Drive"] as const) {
    await openFileSubmenu(page, title); await shot(title);
    await page.keyboard.press("Escape"); await page.keyboard.press("Escape");
  }
  for (const [width, height] of [[900, 700], [420, 650]]) for (const scale of [100, 150, 200]) {
    await page.setViewportSize({ width, height });
    await page.getByText("Ansicht", { exact: true }).click(); await page.locator("#ui-scale-settings").click();
    await page.locator("#ui-scale").fill(String(scale)); await page.locator("#ui-scale").press("Tab"); await page.locator("#ui-scale-close").click();
    for (const title of ["Exportieren", "Google Drive"] as const) {
      await openFileSubmenu(page, title);
      const owner = page.locator(title === "Exportieren" ? "#file-export-menu" : "#file-drive-menu");
      const panel = owner.locator(":scope > .submenu-items"), bounds = (await panel.boundingBox())!;
      expect(bounds.x).toBeGreaterThanOrEqual(7); expect(bounds.y).toBeGreaterThanOrEqual(7);
      expect(bounds.x + bounds.width).toBeLessThanOrEqual(width - 7); expect(bounds.y + bounds.height).toBeLessThanOrEqual(height - 7);
      expect(await panel.evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
      await page.keyboard.press("Home"); await expect(panel.locator("button").first()).toBeFocused();
      await page.keyboard.press("End"); await expect(panel.locator("button").last()).toBeFocused();
      await page.keyboard.press("Escape"); await expect(owner.locator(":scope > summary")).toBeFocused();
      await expect(panel).not.toBeVisible(); await page.keyboard.press("Escape");
    }
    await page.getByText("Datei", { exact: true }).click();
    if (width === 420 && scale === 100) await shot("Datei-schmal");
    await page.mouse.click(width - 8, height - 8);
    await expect(page.locator("nav details[open]")).toHaveCount(0);
  }
  expect(await snapshot(page)).toEqual(before);
});

for (const action of ["discard", "save"] as const) test(`B25 ${action}: tab titles and their own close buttons keep a flat surface and active accent`, async ({ page, nativeApp }, info) => {
  await page.addInitScript(() => localStorage.setItem("stromscript-workshop-open", "true"));
  await page.goto("./"); await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await page.setViewportSize({ width: 1600, height: 1000 });
  for (const [i, name] of ["ALPHA", "BETA", "GAMMA"].entries()) {
    const doc = JSON.parse(readFileSync("../shared/fixtures/studio-v1.json", "utf8"));
    doc.documentId = `25000000-0000-4000-8000-${String(i + 1).padStart(12, "0")}`;
    await page.locator("#file").setInputFiles({ name: name + ".stromscript", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(doc)) });
    await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  }
  const tab = (name: string) => page.getByRole("tab", { name: new RegExp(`^${name}(?: •)?$`) });
  const group = (name: string) => page.locator(".document-tab").filter({ has: tab(name) });
  const shots = process.env.STROM_TAB_SHOTS;
  const shot = async (label: string) => {
    if (!shots || action !== "discard") return;
    mkdirSync(shots, { recursive: true });
    await page.screenshot({ path: join(shots, `${label}-${nativeApp ? "Windows" : info.project.name}.png`) });
  };
  const colors = async (active: string) => {
    // Resolve and read in the same main-thread callback. WebKit can detach a
    // locator's previously resolved array when the key action rebuilds tabs.
    const rows = await page.evaluate(() => [...document.querySelectorAll(".document-tab")].map(group => {
      const buttons = [...group.querySelectorAll("button")];
      return buttons.map(button => { const s = getComputedStyle(button); return { connected: button.isConnected, title: button.textContent, selected: button.getAttribute("aria-selected"), color: s.color, background: s.backgroundColor, image: s.backgroundImage, weight: s.fontWeight }; });
    }));
    const tokens = await page.evaluate(() => { const s = getComputedStyle(document.documentElement); return [s.getPropertyValue("--shell-gold"), s.getPropertyValue("--shell-secondary")].map(hex => { const n = parseInt(hex.trim().slice(1), 16); return `rgb(${n >> 16}, ${(n >> 8) & 255}, ${n & 255})`; }); });
    expect(rows.length).toBeGreaterThan(0);
    for (const [title, close] of rows) {
      const selected = title.title?.replace(/ •$/, "") === active;
      expect(title.connected).toBe(true); expect(close.connected).toBe(true);
      expect(title.selected).toBe(String(selected));
      expect(title.color).toBe(tokens[selected ? 0 : 1]); expect(close.color).toBe(title.color);
      if (selected) expect(Number(title.weight)).toBeGreaterThanOrEqual(700);
      for (const button of [title, close]) { expect(button.image).toBe("none"); expect(button.background).toBe("rgba(0, 0, 0, 0)"); }
    }
  };
  await page.evaluate(() => document.fonts.ready);
  const gammaId = await page.locator(".tiptap").evaluate(el => (el as any).editor.state.doc.attrs.native.documentId);
  await shot("01-drei-Tabs"); await colors("GAMMA");
  await tab("GAMMA").hover(); await page.mouse.down(); await colors("GAMMA"); await page.mouse.up();
  await group("GAMMA").getByRole("button").last().hover(); await colors("GAMMA");
  await tab("ALPHA").hover(); await colors("GAMMA");
  await tab("ALPHA").focus(); await page.keyboard.press("Enter"); await colors("ALPHA");
  const before = await snapshot(page);
  await group("GAMMA").dragTo(group("ALPHA"));
  await expect(page.getByRole("tab")).toHaveText([/^GAMMA(?: •)?$/, /^ALPHA(?: •)?$/, /^BETA(?: •)?$/]); await colors("ALPHA");
  await page.evaluate(() => {
    const w = window as any, identity = () => (document.querySelector(".tiptap") as any).editor.state.doc.attrs.native.documentId;
    w.tabActiveId = identity(); w.tabActivations = []; window.addEventListener("strom-document-changed", () => w.tabActivations.push(identity()));
  });
  await group("GAMMA").getByRole("button").last().click();
  await page.getByRole("dialog", { name: "Änderungen speichern", exact: true }).getByRole("button", { name: "Abbrechen", exact: true }).click();
  await colors("ALPHA"); expect(await snapshot(page)).toEqual(before);
  if (nativeApp && action === "save") nativeApp.dialogs([info.outputPath("GAMMA.stromscript")]);
  await group("GAMMA").getByRole("button").last().click();
  await page.getByRole("dialog", { name: "Änderungen speichern", exact: true }).getByRole("button", { name: action === "save" ? "Speichern" : "Verwerfen", exact: true }).click();
  if (action === "save") {
    const save = page.getByRole("dialog", { name: "Speichern unter", exact: true });
    await save.getByLabel("Geräteabgleich").uncheck();
    await save.getByRole("button", { name: "Speichern", exact: true }).click();
  }
  await expect(tab("GAMMA")).toHaveCount(0); await colors("ALPHA");
  if (nativeApp && action === "save") expect(JSON.parse(readFileSync(info.outputPath("GAMMA.stromscript"), "utf8")).documentId).toBe(gammaId);
  expect(await page.evaluate(() => (window as any).tabActivations.every((id: string) => id === (window as any).tabActiveId))).toBe(true);
  expect(await snapshot(page)).toEqual(before);
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  await page.reload(); await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await expect(page.getByRole("tab")).toHaveText([/^ALPHA(?: •)?$/, /^BETA(?: •)?$/]); await colors("ALPHA");
  await page.setViewportSize({ width: 600, height: 760 });
  await expect(page.locator("#workshop-toggle")).toHaveAttribute("aria-expanded", "false");
  await expect.poll(() => page.locator("#workshop").evaluate(el => el.getBoundingClientRect().right)).toBeLessThanOrEqual(1);
  await tab("ALPHA").focus(); await page.keyboard.press("Tab");
  const close = group("ALPHA").getByRole("button").last(); await expect(close).toBeFocused();
  expect(await close.evaluate(el => getComputedStyle(el).outlineStyle)).not.toBe("none");
  await colors("ALPHA"); await shot("02-schmal-Fokus-X");
  await close.click();
  await page.getByRole("dialog", { name: "Änderungen speichern", exact: true }).getByRole("button", { name: "Verwerfen", exact: true }).click();
  await expect(tab("ALPHA")).toHaveCount(0); await colors("BETA");
});

// Isolated public diagnosis; no production app or original assertions changed.
test.beforeEach(async({page})=>{
 page.on('console',message=>{if(message.type()==='error')console.log('PUBLIC_FONT_CONSOLE',message.text());});
 page.on('pageerror',error=>console.log('PUBLIC_FONT_PAGE_ERROR',String(error)));
 page.on('requestfailed',request=>console.log('PUBLIC_FONT_REQUEST_FAILED',JSON.stringify({url:request.url(),failure:request.failure()})));
 page.on('response',response=>{if(response.status()>=400)console.log('PUBLIC_FONT_HTTP_ERROR',JSON.stringify({url:response.url(),status:response.status()}));});
});
test.afterEach(async({page},info)=>{
 console.log('PUBLIC_FONT_RESULT',JSON.stringify({title:info.title,status:info.status,state:await page.evaluate(()=>({status:document.querySelector('#status')?.textContent,fonts:[...document.fonts].map(face=>({family:face.family,weight:face.weight,style:face.style,status:face.status})),source:document.querySelector('script[type=module]')?.getAttribute('src')})).catch(error=>({error:String(error)}))}));
});
