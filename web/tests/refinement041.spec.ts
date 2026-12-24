import { ensureDocument } from "./helpers/document";
import { test, expect, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
const fixtures = "../shared/fixtures/import041/";
const studio = JSON.parse(
  readFileSync("../shared/fixtures/studio-v1.json", "utf8"),
);
async function ready(page: Page) {
  await page.goto("./");
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await ensureDocument(page);
}
async function open(page: Page, name: string, buffer: Buffer) {
  await page
    .locator("#file")
    .setInputFiles({ name, mimeType: "application/octet-stream", buffer });
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
}
/** I46: import notices are a STROMSCRIPT window instead of a browser alert. */
const closeImportNotices = (page: Page) =>
  page.addLocatorHandler(page.locator("#import-notices"), (notices) =>
    notices.locator(".window-footer button").click());
async function save(page: Page) {
  await page.getByText("Datei", { exact: true }).click();
  const p = page.waitForEvent("download");
  await page.locator("#download-copy").click();
  const s = await (await p).createReadStream();
  const chunks = [];
  for await (const c of s!) chunks.push(c);
  return JSON.parse(Buffer.concat(chunks).toString());
}
async function paste(page: Page, text: string, html?: string) {
  await page.locator(".tiptap").evaluate(
    (el, { text, html }) => {
      const data = new DataTransfer();
      data.setData("text/plain", text);
      if (html) data.setData("text/html", html);
      el.dispatchEvent(
        new ClipboardEvent("paste", {
          clipboardData: data,
          bubbles: true,
          cancelable: true,
        }),
      );
    },
    { text, html },
  );
}
test("Ein Hauptmenü, Hoverwechsel, Escape und Außenklick mit Cursorwirkung", async ({
  page,
}) => {
  await ready(page);
  const e = page.locator(".tiptap");
  await e.pressSequentially("TESTSTUDIO");
  await page.getByText("Datei", { exact: true }).click();
  await expect(page.locator("nav > details[open]")).toHaveCount(1);
  await page.getByText("Bearbeiten", { exact: true }).hover();
  await expect(page.locator("nav > details[open] > summary")).toHaveText(
    "Bearbeiten",
  );
  await page.keyboard.press("Escape");
  await expect(page.locator("nav > details[open]")).toHaveCount(0);
  await page.getByText("Datei", { exact: true }).click();
  const mainBox = await page.locator("main").boundingBox(), paragraphBox = await e.locator("p").boundingBox();
  // The left navigation moves the menu over the old paragraph centre. Click
  // the actual exposed paragraph area, rather than a menu item covering it.
  const x = Math.min(mainBox!.x + mainBox!.width - 16, paragraphBox!.x + paragraphBox!.width - 16);
  const y = paragraphBox!.y + paragraphBox!.height / 2;
  expect(await page.evaluate(({ x, y }) => !!document.elementFromPoint(x, y)?.closest(".tiptap"), { x, y })).toBe(true);
  await page.mouse.click(x, y);
  await expect(page.locator("nav > details[open]")).toHaveCount(0);
  await expect(e).toBeFocused();
  await page.getByText("Datei", { exact: true }).click();
  await page.getByText("Importieren", { exact: true }).hover();
  for (const name of [
    "Fade In (.fadein) …",
    "Fountain (.fountain) …",
    "Final Draft (.fdx) …",
    "Klartext (.txt) …",
  ])
    await expect(page.getByRole("button", { name, exact: true })).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByText("Bearbeiten", { exact: true }).click();
  // The retained Spielanweisung command makes this menu wider. Use a toolbar
  // command well beyond its edge; bold is covered while the menu is open.
  const exposed = page.locator("#quick-align-right");
  expect(await exposed.evaluate(el => {
    const r = el.getBoundingClientRect();
    return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.closest('button') === el;
  })).toBe(true);
  await exposed.click();
  await expect(page.locator("nav > details[open]")).toHaveCount(0);
  await page.locator("#quick-bold").click();
  await expect(page.locator("nav > details[open]")).toHaveCount(0);
});
test("Fade-In-Stildefinitionen 41/42/50, unbekannte Stile und eigene Projekt-IDs", async ({
  page,
}) => {
  await closeImportNotices(page);
  await ready(page);
  const ids = [];
  for (const v of [41, 42, 50]) {
    await open(
      page,
      `synthetisch-${v}.fadein`,
      readFileSync(fixtures + `v${v}.fadein`),
    );
    const d = await save(page);
    ids.push(d.project.id);
    expect(d.blocks.map((b: any) => b.kind)).toEqual([
      0,
      v === 50 ? 5 : 8,
      v === 50 ? 7 : 1,
      6,
      2,
      4,
      3,
      1,
    ]);
    expect(d.blocks[6].runs.map((r: any) => r[0]).join("")).toBe(
      "ÄÖÜ äöü ß unterstrichen.",
    );
    expect(d.blocks[6].runs.some((r: any) => r[1])).toBe(true);
    expect(d.blocks[6].runs.some((r: any) => r[2])).toBe(true);
    expect(d.blocks[6].runs.some((r: any) => r[3])).toBe(true);
    expect(d.sourceImport.unmapped.length).toBe(v === 50 ? 1 : 2);
    expect(d.sourceImport.archiveBase64).toBe(
      readFileSync(fixtures + `v${v}.fadein`).toString("base64"),
    );
    expect(d.project.cover.items[0].text).toBe("SYNTHETISCHER IMPORTTEST");
  }
  expect(new Set(ids).size).toBe(3);
});
test("FDX und Klartext importieren ohne die ursprüngliche Datei zu überschreiben", async ({
  page,
}) => {
  await closeImportNotices(page);
  await ready(page);
  await open(page, "Test.fdx", readFileSync(fixtures + "sample.fdx"));
  let d = await save(page);
  expect(d.blocks.map((b: any) => b.kind)).toEqual([0, 2, 4, 3, 1]);
  expect(d.blocks[3].runs).toEqual([["Grüße.", true, true, true]]);
  await open(
    page,
    "Test.txt",
    Buffer.from(
      "INT. STUDIO – TAG\nATMO: Raumton\nIDA\n(leise)\nHallo, Grüße.\nSFX: Tür\nMUSIK: Schluss",
    ),
  );
  d = await save(page);
  expect(d.blocks.map((b: any) => b.kind)).toEqual([0, 5, 2, 4, 3, 6, 7]);
  await expect(page.locator("#document-tabs")).toContainText("Test");
});
test("Intelligentes Einfügen erkennt gewöhnliches Hörspiel und ist als Ganzes rückgängig", async ({
  page,
}) => {
  await ready(page);
  const e = page.locator(".tiptap");
  await paste(
    page,
    "INT. STUDIO – TAG\nAtmo: Wind\nIDA\n(leise)\nHallo.\nSFX: Klick\nMusik: Aus",
  );
  let d = await save(page);
  expect(d.blocks.map((b: any) => b.kind)).toEqual([0, 5, 2, 4, 3, 6, 7]);
  await e.press("Control+z");
  await expect(e.locator("p")).toHaveCount(1);
  await expect(e.locator("p")).toHaveText("");
  await paste(page, "Ein mehrdeutiger Satz.");
  await expect(e.locator("p")).toHaveAttribute("data-kind", "0");
  await expect(e.locator("p")).toHaveText("EIN MEHRDEUTIGER SATZ.");
});
test("Formatierte Zwischenablage und native Semantik zwischen Dokumentregistern", async ({
  page,
}) => {
  await ready(page);
  await paste(
    page,
    "EXT. HOF – TAG\nIDA\nGrüße.",
    '<p class="Scene Heading">EXT. HOF – TAG</p><p class="Character">IDA</p><p class="Dialogue"><b>Grüße</b> <u>heute</u>.</p>',
  );
  const e = page.locator(".tiptap");
  await e.press("Control+a");
  await e.press("Control+c");
  await page.locator("#quick-new").click();
  await expect(page.locator("#document-tabs .document-tab")).toHaveCount(2);
  await e.press("Control+v");
  const d = await save(page);
  expect(d.blocks.map((b: any) => b.kind)).toEqual([0, 2, 3]);
  expect(d.blocks[2].runs.some((r: any) => r[1])).toBe(true);
  expect(d.blocks[2].runs.some((r: any) => r[3])).toBe(true);
});
test("Fountain-Menü, Kontextmenü, Unterstreichen und persistierte Textauszeichnung", async ({
  page,
}) => {
  await ready(page);
  const e = page.locator(".tiptap");
  await e.pressSequentially("Test");
  await e.press("Control+a");
  await page.locator("#quick-underline").click();
  let d = await save(page);
  expect(d.version).toBe(2);
  expect(d.blocks[0].runs).toEqual([["TEST", false, false, true]]);
  await e.click({ button: "right" });
  await expect(page.locator(".context-menu")).toBeVisible();
  await page
    .locator(".context-menu")
    .getByText("Fountain", { exact: true })
    .hover();
  await expect(
    page
      .locator(".context-menu")
      .getByText("Als Fountain kopieren · Strg+Umschalt+C", { exact: true }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".context-menu")).toHaveCount(0);
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  await page.reload();
  await expect(page.locator(".tiptap u")).toHaveText("TEST");
  const result = await page.evaluate(async () => {
    const { parseFountain, exportFountain } = await import(
      "/Stromscript/src/fountain.ts" as string
    );
    const { output } = await import("/Stromscript/src/output.ts" as string);
    const doc = parseFountain(
      ".INT. STUDIO – TAG\n\n@IDA\n\n**Fett** *kursiv* _unterstrichen_",
    );
    const round = parseFountain(exportFountain(doc));
    const pdf = await output(round, "classic");
    return {
      runs: round.blocks[2].runs,
      underlines: pdf.placements.filter(
        (p: any) => p.text === "unterstrichen" && p.underline,
      ).length,
    };
  });
  expect(result.runs.some((r: any) => r[3])).toBe(true);
  expect(result.underlines).toBe(1);
});
test("Szenen- und Rollenvorschläge am Cursor, Pfeile, Tab und Escape", async ({
  page,
}) => {
  await ready(page);
  const e = page.locator(".tiptap");
  await e.pressSequentially("I");
  await expect(page.locator("#suggestions")).toBeVisible();
  await expect(page.locator("#suggestions button").first()).toHaveText("INT. ");
  await e.press("Tab");
  await expect(e.locator("p").first()).toHaveText("INT. ");
  await e.pressSequentially("STUDIO – N");
  await expect(page.locator("#suggestions button").first()).toHaveText(
    "INT. STUDIO - NACHT",
  );
  await e.press("Tab");
  await e.press("Enter");
  await e.press("Enter");
  await e.pressSequentially("IDA");
  await e.press("Enter");
  await e.pressSequentially("Hallo.");
  await e.press("Enter");
  await e.pressSequentially("I");
  await expect(page.locator("#suggestions button").first()).toHaveText("IDA");
  await e.press("Escape");
  await expect(page.locator("#suggestions")).toBeHidden();
  await e.press("Control+Space");
  await expect(page.locator("#suggestions")).toBeVisible();
  await e.press("Tab");
  await expect(e.locator("p").last()).toHaveText("IDA");
});
test("Besetzungszeile ist abgeleitet, blau und ausblendbar; Navigator nutzt die Seitenleiste", async ({
  page,
}, info) => {
  await ready(page);
  await open(page, "Studio.stromscript", Buffer.from(JSON.stringify(studio)));
  const box = page.locator(".scene-cast").first();
  await expect(box).toContainText("CAST:");
  await expect(box).toContainText("MARA, JONAS");
  const style = await box.evaluate((el) => {
    const s = getComputedStyle(el);
    return {
      align: s.textAlign,
      color: s.color,
      border: s.borderTopStyle,
      radius: s.borderRadius,
    };
  });
  expect(style).toEqual({
    align: "left",
    color: "rgb(0, 0, 204)",
    border: "none",
    radius: "0px",
  });
  await expect(
    page.locator("#sidebar-tools,#sidebar-collapse,.sidebar-splitter"),
  ).toHaveCount(0);
  await expect(page.locator("#scenes button")).toHaveCount(2);
  await page.getByText("Ansicht", { exact: true }).click();
  await page.locator("#cast-position").selectOption("hidden");
  await page.keyboard.press("Escape");
  await expect(box).toBeHidden();
  const d = await save(page);
  expect(d.blocks).toEqual(studio.blocks);
  await page.getByText("Ansicht", { exact: true }).click();
  await page.locator("#cast-position").selectOption("left");
  await expect(box).toBeVisible();
  if (info.project.name === "chromium" && process.env.STROM_SHOTS)
    await page.screenshot({
      path: resolve(process.env.STROM_SHOTS, "Web-041.png"),
    });
});
test("Beschädigter Import erhält das vorhandene Dokument", async ({ page }) => {
  await ready(page);
  const e = page.locator(".tiptap");
  await e.pressSequentially("ERHALTEN");
  const rejected = page.waitForEvent("dialog").then(async (dialog) => {
    expect(dialog.message()).toContain("Öffnen fehlgeschlagen");
    await dialog.accept();
  });
  await page.locator("#file").setInputFiles({
    name: "kaputt.fadein",
    mimeType: "application/octet-stream",
    buffer: Buffer.from("PK kaputt"),
  });
  await rejected;
  await expect(e).toContainText("ERHALTEN");
  await expect(page.locator("#document-tabs .document-tab")).toHaveCount(1);
});

test("Browser-Zwischenablage mit verweigertem API-Zugriff bietet Fountain und aktuelles Format weiter an", async ({
  page,
}) => {
  await ready(page);
  await page.evaluate(() => {
    Object.defineProperty(navigator.clipboard, "readText", {
      value: async () => {
        throw new DOMException("Verweigert", "NotAllowedError");
      },
      configurable: true,
    });
  });
  const e = page.locator(".tiptap");
  await e.press("Control+Shift+v");
  await expect(page.locator(".clipboard-dialog")).toBeVisible();
  await page
    .getByLabel("Text zum Einfügen")
    .fill(".INT. STUDIO – TAG\n\n@IDA\n\n_Hallo._");
  await page
    .locator(".clipboard-dialog")
    .getByRole("button", { name: "Einfügen", exact: true })
    .click();
  let d = await save(page);
  expect(d.blocks.map((b: any) => b.kind)).toEqual([0, 2, 3]);
  expect(d.blocks[2].runs[0][3]).toBe(true);
  await page.locator("#quick-new").click();
  await page.locator(".tiptap").press("Control+Alt+v");
  await expect(page.locator(".clipboard-dialog")).toBeVisible();
  await page.getByLabel("Text zum Einfügen").fill("IDA\nHallo.");
  await page
    .locator(".clipboard-dialog")
    .getByRole("button", { name: "Einfügen", exact: true })
    .click();
  d = await save(page);
  expect(d.blocks.map((b: any) => b.kind)).toEqual([0, 0]);
});
test("Verschachtelter HTML-Text bleibt vollständig in Lesereihenfolge erhalten", async ({
  page,
}) => {
  await ready(page);
  await paste(
    page,
    "Anfang Mitte Ende",
    "<div>Anfang <p><u>Mitte</u></p> Ende</div>",
  );
  const d = await save(page);
  expect(d.blocks.map((b:any)=>b.kind)).toEqual([0,0,0]);
  expect(
    d.blocks.map((b: any) => b.runs.map((r: any) => r[0]).join("")).join(" "),
  ).toBe("ANFANG  MITTE  ENDE");
  expect(d.blocks[1].runs.some((r: any) => r[3])).toBe(true);
});

test("Fountain-Auszeichnungen verändern die Rollenidentität nicht", async ({
  page,
}) => {
  await ready(page);
  const result = await page.evaluate(async () => {
    const { parseFountain } = await import(
      "/Stromscript/src/fountain.ts" as string
    );
    const { validate } = await import("/Stromscript/src/model.ts" as string);
    const doc = validate(parseFountain("@**IDA**\n\nHallo.\n\n@IDA\n\nNoch."));
    return {
      same: doc.blocks[0].role === doc.blocks[2].role,
      bold: doc.blocks[0].runs[0][1],
    };
  });
  expect(result).toEqual({ same: true, bold: true });
});
