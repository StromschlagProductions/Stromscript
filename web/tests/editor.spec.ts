import { ensureDocument } from "./helpers/document";
import { test, expect } from "@playwright/test";
const field = ".tiptap";
test("Schreibfluss, Vorschläge, Undo und Wiederherstellung", async ({
  page,
}) => {
  await page.goto("./");
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await ensureDocument(page);
  const editor = page.locator(field);
  await editor.pressSequentially("AM BAHNHOF");
  await editor.press("Enter");
  await expect(page.locator("#kind")).toHaveValue("5");
  await editor.pressSequentially("Eine Tür knarrt.");
  await editor.press("Enter");
  await editor.pressSequentially("IDA");
  await editor.press("Enter");
  await editor.pressSequentially("Grüße, Öl und süßer Tee.");
  await editor.press("Enter");
  await editor.pressSequentially("ANNA");
  await editor.press("Enter");
  await editor.pressSequentially("Heute?");
  await editor.press("Enter");
  await expect(page.locator("#suggestions")).toBeHidden();
  await editor.pressSequentially("I");
  await expect(page.locator("#hint")).toContainText("IDA");
  await editor.press("Tab");
  await expect(editor.locator("p").last()).toHaveText("IDA");
  await editor.press("Enter");
  await editor.pressSequentially("Ja.");
  await editor.press("Control+z");
  await editor.press("Control+Shift+z");
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  await page.reload();
  await expect(editor).toContainText("Grüße, Öl und süßer Tee.");
  await expect(editor).toContainText("Ja.");
  await expect(page.locator("#scenes button")).toHaveText("AM BAHNHOF");
});
test("Präfix bleibt neue Rolle, Typwechsel und Fokus", async ({ page }) => {
  await page.goto("./");
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await ensureDocument(page);
  const e = page.locator(field);
  await e.pressSequentially("TEST");
  await e.press("Enter");
  await e.press("Control+6");
  await e.pressSequentially("ANNA");
  await e.press("Enter");
  await e.pressSequentially("Hallo");
  await e.press("Enter");
  await e.pressSequentially("AN");
  await e.press("Enter");
  await expect(e.locator('p[data-kind="2"]').last()).toHaveText("AN");
  await e.press("Tab");
  // B14: this is still the empty dialogue immediately after the new role.
  await expect(page.locator("#kind")).toHaveValue("4");
  await e.press("F11");
  await expect(page.locator("header")).toBeHidden();
  await e.press("F11");
  await expect(page.locator("header")).toBeVisible();
});
test("Dateiimport, Format und Export", async ({ page }) => {
  await page.goto("./");
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await ensureDocument(page);
  page.on("dialog", (d) => d.accept());
  const doc = {
    format: "stromscript",
    version: 1,
    blocks: [
      {
        id: "00000000-0000-4000-8000-000000000001",
        kind: 0,
        runs: [["NACHT", true, false]],
      },
      {
        id: "00000000-0000-4000-8000-000000000002",
        kind: 1,
        runs: [["Eine Straße.\u2028Stille.", false, true]],
      },
    ],
  };
  await page.locator("#file").setInputFiles({
    name: "Test.stromscript",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(doc)),
  });
  await expect(page.locator(field)).toContainText("Eine Straße.");
  await expect(page.locator(field + " em").first()).toBeVisible();
  await page.getByText("Datei", { exact: true }).click();
  const download = page.waitForEvent("download");
  await page.locator("#download-copy").click();
  const file = await download;
  const stream = await file.createReadStream();
  const chunks = [];
  for await (const chunk of stream!) chunks.push(chunk);
  expect(JSON.parse(Buffer.concat(chunks).toString())).toEqual({...doc,stromscriptNameCase:{schema:"stromscript/name-case",version:1,state:"complete"}});
});
test("umfangreiches Skript und Aufnahme", async ({ page }, info) => {
  await page.goto("./");
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await ensureDocument(page);
  page.on("dialog", (d) => d.accept());
  const doc = {
    format: "stromscript",
    version: 1,
    blocks: Array.from({ length: 1200 }, (_, i) => ({
      id: `00000000-0000-4000-8000-${String(i).padStart(12, "0")}`,
      kind: i % 20 === 0 ? 0 : 1,
      runs: [
        [
          i % 20 === 0
            ? `SZENE ${i / 20 + 1}`
            : `Synthetische Handlung ${i}. Draußen rauscht der Regen.`,
          false,
          false,
        ],
      ],
    })),
  };
  await page.locator("#file").setInputFiles({
    name: "Last.stromscript",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(doc)),
  });
  await expect(page.locator(field + " p")).toHaveCount(1200);
  await page.locator(field).press("Control+End");
  await page.locator(field).pressSequentially(" ENDE");
  await expect(page.locator(field + " p").last()).toContainText("ENDE");
  await page.locator("#scenes button").first().click();
  await page.screenshot({
    path: info.outputPath("schreibansicht.png"),
    fullPage: false,
  });
});
