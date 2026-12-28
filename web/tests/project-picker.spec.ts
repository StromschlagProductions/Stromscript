import { test, expect } from "@playwright/test";
import { ready, fakeGoogle, connect } from "./helpers/drive";

test("common opener searches and sorts 60 local projects, activates the existing tab and rejects retired rows", async ({ page }) => {
  await ready(page);
  await page.evaluate(async () => {
    const w = await import("/Stromscript/src/workspace.ts" as string), m = await import("/Stromscript/src/model.ts" as string);
    for (let n = 0; n < 60; n++) w.addDocument({ format: "stromscript", version: 1, blocks: [{ id: m.newId(), kind: 3, runs: [["SYNTHETISCH " + n, false, false]] }] }, "Projekt " + String(n).padStart(3, "0"));
    await w.persistWorkspace(false);
  });
  await page.locator("#open").evaluate((el: HTMLButtonElement) => el.click());
  const d = page.getByRole("dialog", { name: "Öffnen", exact: true });
  await expect(d.getByRole("table", { name: "Projekte" })).toBeVisible();
  await expect(d.locator("tbody tr")).toHaveCount(61);
  expect(await d.locator(".project-picker-list").evaluate(el => el.scrollHeight > el.clientHeight)).toBe(true);
  await d.getByLabel("Sortierung").selectOption("recent");
  await d.getByLabel("Projekte suchen").fill("Projekt 007"); await expect(d.locator("tbody tr")).toHaveCount(1);
  await d.getByRole("button", { name: "Projekt 007", exact: true }).evaluate(el => (window as any).retiredProjectRow = el);
  await d.getByRole("button", { name: "Projekt 007", exact: true }).click();
  await expect(d).toHaveCount(0); await expect(page.locator(".tiptap")).toHaveText("SYNTHETISCH 7");
  await page.getByRole("tab", { name: /^Projekt 059/ }).click();
  await page.evaluate(() => (window as any).retiredProjectRow.click());
  await expect(page.locator(".tiptap")).toHaveText("SYNTHETISCH 59");
  await expect(page.getByRole("tab")).toHaveCount(61);
  await page.getByText('Datei',{exact:true}).click();await page.locator('#recent-projects').hover();await page.locator('#recent-projects').click();const clear=page.getByRole('button',{name:'Liste leeren',exact:true});await expect(clear).toBeVisible();await clear.focus();await page.keyboard.press('Enter');await page.keyboard.press('Escape');await page.keyboard.press('Escape');await page.reload();await expect(page.locator('#status')).toHaveText('Lokal bereit');await page.locator('#open').evaluate((b:HTMLButtonElement)=>b.click());await expect(page.getByRole('dialog',{name:'Öffnen',exact:true}).locator('tbody tr')).toHaveCount(61);
});

test("Drive and local catalogue share bound identity without merging same-name projects", async ({ page }) => {
  await fakeGoogle(page); await ready(page); await connect(page);
  await page.evaluate(async () => {
    const w = await import("/Stromscript/src/workspace.ts" as string), m = await import("/Stromscript/src/model.ts" as string), drive = await import("/Stromscript/src/drive-workspace.ts" as string);
    const add = () => w.addDocument({ format: "stromscript", version: 1, blocks: [{ id: m.newId(), kind: 3, runs: [["SYNTHETISCH", false, false]] }] }, "GLEICHER NAME");
    add(); await drive.saveToDrive(); add(); await drive.saveToDrive(); add();
  });
  await page.locator("#open").evaluate((el: HTMLButtonElement) => el.click());
  const d = page.getByRole("dialog", { name: "Öffnen", exact: true });
  await expect(d.getByRole("status")).toContainText("Projektliste geladen");
  await d.getByLabel("Projekte suchen").fill("GLEICHER NAME");
  await expect(d.locator("tbody tr")).toHaveCount(3);
  expect(await d.locator("tbody tr").filter({ hasText: "Google Drive" }).count()).toBe(2);
  await d.locator("tbody tr").filter({ hasText: "Google Drive" }).first().getByRole("button").click();
  await expect(d).toHaveCount(0); await expect(page.getByRole("tab")).toHaveCount(4);
});

test('I60 hides stable Drive/local aliases and reveals them without any remote deletion or script change',async({page})=>{
 await fakeGoogle(page);await ready(page);await connect(page);
 await page.evaluate(async()=>{const w=await import('/Stromscript/src/workspace.ts' as string),m=await import('/Stromscript/src/model.ts' as string),drive=await import('/Stromscript/src/drive-workspace.ts' as string);for(let n=0;n<3;n++){w.addDocument({format:'stromscript',version:2,blocks:[{id:m.newId(),kind:3,runs:[['SYNTHETISCH '+n,false,false]]}]},'GLEICHER NAME');if(n<2)await drive.saveToDrive();}await w.persistWorkspace(false);});
 const before=await page.locator('.tiptap').evaluate((el:any)=>el.editor.getJSON());let deletes=0;page.on('request',r=>{if(r.method()==='DELETE'&&r.url().includes('googleapis.com'))deletes++;});await page.locator('#open').evaluate((b:HTMLButtonElement)=>b.click());const d=page.getByRole('dialog',{name:'Öffnen',exact:true});await expect(d.getByRole('status')).toContainText('Projektliste geladen');await d.getByLabel('Projekte suchen').fill('GLEICHER NAME');await expect(d.locator('tbody tr')).toHaveCount(3);const remote=d.locator('tbody tr').filter({hasText:'Google Drive'}).first();const hiddenId=await remote.getAttribute('data-project-key');await remote.getByRole('checkbox').check();await d.getByRole('button',{name:'Aus Liste entfernen',exact:true}).click();await expect(d.locator('tbody tr')).toHaveCount(2);await d.getByRole('button',{name:'Liste aktualisieren',exact:true}).click();await expect(d.getByRole('status')).toContainText('Projektliste geladen');await expect(d.locator('tbody tr')).toHaveCount(2);expect(await d.locator('tbody tr').evaluateAll(rows=>rows.map(r=>(r as HTMLElement).dataset.projectKey))).not.toContain(hiddenId);await d.getByRole('checkbox',{name:'Ausgeblendete anzeigen',exact:true}).check();await expect(d.locator('tbody tr')).toHaveCount(3);await d.locator('tr[data-hidden=true]').getByRole('checkbox').check();await d.getByRole('button',{name:'Einblenden',exact:true}).click();await d.getByRole('checkbox',{name:'Ausgeblendete anzeigen',exact:true}).uncheck();await expect(d.locator('tbody tr')).toHaveCount(3);expect(deletes).toBe(0);await d.getByRole('button',{name:'Schließen',exact:true}).click();expect(await page.locator('.tiptap').evaluate((el:any)=>el.editor.getJSON())).toEqual(before);
});
