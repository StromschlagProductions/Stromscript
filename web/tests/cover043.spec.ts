import { ensureDocument } from "./helpers/document";
import { test, expect, type Page } from "@playwright/test";
import { readFileSync, mkdirSync } from "node:fs";
const fixture = JSON.parse(
  readFileSync("../shared/fixtures/cover-043.json", "utf8"),
);
const graphic = fixture.project.cover.items.find(
  (i: any) => i.name === "Covergrafik",
);
const title = fixture.project.cover.items.find((i: any) => i.name === "Titel");
async function open(page: Page) {
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.goto("./");
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await ensureDocument(page);
  await page.locator("#file").setInputFiles({
    name: "Synthetisches-Titelblatt.stromscript",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(fixture)),
  });
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  await page.locator("#cover-editor-open").evaluate((b:HTMLButtonElement)=>b.click());
  await expect(page.locator(".cover-visual-page")).toBeVisible();
}
async function save(page: Page) {
  await page
    .locator(".cover-editor")
    .getByRole("button", { name: "Schließen", exact: true })
    .click();
  await page.getByText("Datei", { exact: true }).click();
  const p = page.waitForEvent("download");
  await page.locator("#download-copy").click();
  const s = await (await p).createReadStream();
  const chunks = [];
  for await (const c of s!) chunks.push(c);
  return JSON.parse(Buffer.concat(chunks).toString());
}
const node = (page: Page, id: string) =>
  page.locator(`.cover-object[data-cover-id="${id}"]`);
const geometry = (page: Page, id: string) =>
  node(page, id).evaluate((el) => ({
    x: parseFloat((el as HTMLElement).style.left),
    y: parseFloat((el as HTMLElement).style.top),
    w: parseFloat((el as HTMLElement).style.width),
    h: parseFloat((el as HTMLElement).style.height),
  }));
test("Grafik ausschließlich mit der Maus proportional skalieren, verschieben und auf der Seite zentrieren", async ({
  page,
}, info) => {
  await open(page);
  const before = await geometry(page, graphic.id);
  const handle = await node(page, graphic.id)
    .locator(".cover-handle.se")
    .boundingBox();
  expect(handle).toBeTruthy();
  await page.mouse.move(
    handle!.x + handle!.width / 2,
    handle!.y + handle!.height / 2,
  );
  await page.mouse.down();
  await page.mouse.move(
    handle!.x + handle!.width / 2 + 35,
    handle!.y + handle!.height / 2 + 10,
    { steps: 10 },
  );
  await page.mouse.up();
  const after = await geometry(page, graphic.id);
  expect(after.w).toBeGreaterThan(before.w);
  expect(after.w / after.h).toBeCloseTo(graphic.aspectRatio, 4);
  const b = await node(page, graphic.id).boundingBox();
  await page.mouse.move(b!.x + b!.width / 2, b!.y + b!.height / 2);
  await page.mouse.down();
  await page.mouse.move(b!.x + b!.width / 2 + 22, b!.y + b!.height / 2 + 40, {
    steps: 8,
  });
  await page.mouse.up();
  expect((await geometry(page, graphic.id)).y).toBeGreaterThan(after.y);
  await page
    .getByRole("button", {
      name: "Horizontal auf Seite zentrieren",
      exact: true,
    })
    .click();
  await page
    .getByRole("button", { name: "Vertikal auf Seite zentrieren", exact: true })
    .click();
  const center = await geometry(page, graphic.id);
  expect(center.x + center.w / 2).toBeCloseTo(105, 3);
  expect(center.y + center.h / 2).toBeCloseTo(148.5, 3);
  if (process.env.STROM_SHOTS && info.project.name === "chromium") {
    mkdirSync(process.env.STROM_SHOTS, { recursive: true });
    await page.screenshot({
      path: process.env.STROM_SHOTS + "/Titelblatt-Grafik-Web.png",
    });
  }
  const result = await save(page),
    image = result.project.cover.items.find((i: any) => i.id === graphic.id);
  expect(image.width / image.height).toBeCloseTo(graphic.aspectRatio, 5);
  expect(image.x + image.width / 2).toBeCloseTo(105, 8);
  expect(image.y + image.height / 2).toBeCloseTo(148.5, 8);
  expect(result.project.cover.testMeta).toEqual(fixture.project.cover.testMeta);
  expect(result.blocks).toEqual(fixture.blocks);
});
test("Text direkt bearbeiten, individuelle Gestaltung, unabhängige Elemente, Ebenen, Undo und benannte Vorlagen", async ({
  page,
}, info) => {
  await open(page);
  await node(page, title.id).locator(".cover-object-content").dblclick();
  await expect(
    node(page, title.id).locator(".cover-object-content"),
  ).toHaveAttribute("contenteditable", "true");
  await page.keyboard.press("Control+a");
  await page.keyboard.type("NEUER SYNTHETISCHER TITEL");
  await page.getByLabel("Titelblattzoom", { exact: true }).focus();
  await page.getByLabel("Schriftart", { exact: true }).selectOption("Arial");
  await page.getByLabel("Fett", { exact: true }).check();
  await page.getByLabel("Kursiv", { exact: true }).check();
  await page.getByLabel("Unterstrichen", { exact: true }).check();
  await page.getByLabel("Schriftfarbe", { exact: true }).fill("#1234aa");
  const content = node(page, title.id).locator(".cover-object-content");
  await expect(content).toHaveText("NEUER SYNTHETISCHER TITEL");
  expect(await content.evaluate((el) => getComputedStyle(el).fontWeight)).toBe(
    "700",
  );
  await page
    .getByRole("button", { name: "In den Vordergrund", exact: true })
    .click();
  expect(
    await page.locator(".cover-object").last().getAttribute("data-cover-id"),
  ).toBe(title.id);
  const count = await page.locator(".cover-object").count();
  await page
    .getByRole("button", { name: "Textfeld hinzufügen", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Textfeld hinzufügen", exact: true })
    .click();
  await expect(page.locator(".cover-object")).toHaveCount(count + 2);
  await page.getByRole("button", { name: "Duplizieren", exact: true }).click();
  await expect(page.locator(".cover-object")).toHaveCount(count + 3);
  await page.getByRole("button", { name: "Löschen", exact: true }).click();
  await expect(page.locator(".cover-object")).toHaveCount(count + 2);
  await page.getByRole("button", { name: "Rückgängig", exact: true }).click();
  await expect(page.locator(".cover-object")).toHaveCount(count + 3);
  await page.getByRole("button", { name: "Wiederholen", exact: true }).click();
  await page
    .getByLabel("Vorlagenname", { exact: true })
    .fill("Synthetische Vorlage A");
  await page
    .getByRole("button", { name: "Vorlage speichern", exact: true })
    .click();
  await expect(
    page.getByLabel("Titelblattvorlagen", { exact: true }),
  ).toHaveValue("Synthetische Vorlage A");
  await page
    .getByRole("button", { name: "Textfeld hinzufügen", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Vorlage laden", exact: true })
    .click();
  await expect(page.locator(".cover-object")).toHaveCount(count + 2);
  if (process.env.STROM_SHOTS && info.project.name === "chromium")
    await page.screenshot({
      path: process.env.STROM_SHOTS + "/Titelblatt-Editor-Web.png",
    });
  const result = await save(page);
  expect(
    result.project.cover.items.find(
      (i: any) => i.text === "NEUER SYNTHETISCHER TITEL",
    ),
  ).toMatchObject({
    bold: true,
    italic: true,
    underline: true,
    color: "#1234aa",
    font: "Arial",
  });
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  await page.reload();
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await ensureDocument(page);
  await page.locator("#cover-editor-open").evaluate((b:HTMLButtonElement)=>b.click());
  await page
    .getByLabel("Titelblattvorlagen", { exact: true })
    .selectOption("Synthetische Vorlage A");
  await page
    .getByRole("button", { name: "Vorlage laden", exact: true })
    .click();
  await page
    .locator(".cover-editor")
    .getByRole("button", { name: "Schließen", exact: true })
    .click();
  // Browser system fonts cannot be silently exported as Helvetica. Without
  // the original Arial bytes the failure is explicit; choosing bundled Courier
  // is a separate, deliberate edit, then export remains fully usable.
  const missingOriginal=new Promise<string>(resolve=>page.once('dialog',async dialog=>{const message=dialog.message();await dialog.dismiss();resolve(message);}));
  await page.locator('#pdf').click();expect(await missingOriginal).toContain('Originalschrift „Arial“');
  await page.locator('#cover-editor-open').evaluate((b:HTMLButtonElement)=>b.click());
  await page.getByLabel('Titelblattelemente',{exact:true}).selectOption({label:title.name});
  await page.getByLabel('Schriftart',{exact:true}).selectOption('Courier Prime');
  await page.getByRole('dialog',{name:'Titelblatt-Editor',exact:true}).getByRole('button',{name:'Schließen',exact:true}).click();
  const pending = page.waitForEvent("download");
  await page.locator("#pdf").click();
  const pdf = await pending;
  if (process.env.STROM_SHOTS && info.project.name === "chromium")
    await pdf.saveAs(process.env.STROM_SHOTS + "/Titelblatt-Web.pdf");
  expect((await pdf.suggestedFilename()).endsWith(".pdf")).toBe(true);
});

test("Fade-In übernimmt Titeltext und eingebettete PNG-Grafik; unlesbare Grafiken werden gemeldet", async ({
  page,
}) => {
  await page.goto("./");
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await ensureDocument(page);
  await page.evaluate(async (doc) => {
    const { validate } = await import("/Stromscript/src/model.ts" as string);
    const legacy = structuredClone(doc);
    const text = legacy.project.cover.items.find((i: any) => i.type === "text");
    legacy.project.cover.items = Array.from({ length: 205 }, () => ({
      ...text,
      id: crypto.randomUUID(),
      font: "Arial",
      x: -5,
      height: 320,
    }));
    const loaded = validate(legacy);
    if (
      loaded.project.cover.items.length !== 205 ||
      loaded.project.cover.items[0].x !== -5
    )
      throw Error("Legacy cover lost data");
  }, fixture);
  const bytes = readFileSync("../shared/fixtures/import043/title-image.fadein");
  const d = await page.evaluate(
    async (data) => {
      const { importFile } = await import(
        "/Stromscript/src/import.ts" as string
      );
      return importFile(
        new File([Uint8Array.from(data)], "title-image.fadein"),
      );
    },
    [...bytes],
  );
  expect(d.project.cover.items).toHaveLength(2);
  expect(d.project.cover.items[0]).toMatchObject({
    text: "SYNTHETISCHER TITEL\nZWEITE ZEILE",
    bold: true,
    italic: true,
    underline: true,
  });
  expect(d.project.cover.items[1]).toMatchObject({
    type: "image",
    x: 25,
    y: 20,
    width: 160,
    height: 48,
  });
  expect(d.project.cover.items[1].src).toMatch(/^data:image\/png;base64,/);
  expect(d.sourceImport.warnings.join(" ").toLowerCase()).toContain("grafik");
  expect(d.sourceImport.archiveBase64).toBe(bytes.toString("base64"));
});
