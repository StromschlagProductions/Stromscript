import { selectLayoutProfile, openProductionSection, openRoleTab } from "./helpers/menus";
import { ensureDocument } from "./helpers/document";
import { test, expect, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { validate, toEditor, fromEditor } from "../src/model";
import { formattedText } from "../src/workflow";
import { parseFountain, exportFountain } from "../src/fountain";
const fixture = JSON.parse(
  readFileSync("../shared/fixtures/studio-v1.json", "utf8"),
);
async function ready(page: Page) {
  await page.goto("./");
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await ensureDocument(page);
}
async function open(page: Page, doc: any, name = "Test") {
  await page.locator("#file").setInputFiles({
    name: name + ".stromscript",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(doc)),
  });
  // Large paragraphs can keep WebKit's layout thread busy while pagination
  // and the IndexedDB commit finish on shared CI runners.
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert", {
    timeout: 15000,
  });
}
async function exported(page: Page) {
  await page.getByText("Datei", { exact: true }).click();
  const pending = page.waitForEvent("download");
  await page.locator("#download-copy").click();
  const stream = await (await pending).createReadStream();
  const chunks = [];
  for await (const chunk of stream!) chunks.push(chunk);
  return JSON.parse(Buffer.concat(chunks).toString());
}
test("Kontextwechsel ohne Textverlust, leere Atmo und Auswahl", async ({
  page,
}) => {
  await ready(page);
  const e = page.locator(".tiptap");
  await e.pressSequentially("NACHT");
  await e.press("Enter");
  await e.press("Tab");
  await expect(page.locator("#kind")).toHaveValue("6");
  await e.press("Shift+Tab");
  await expect(page.locator("#kind")).toHaveValue("5");
  await e.press("Enter");
  await expect(e.locator("p")).toHaveCount(2);
  await expect(page.locator("#kind")).toHaveValue("2");
  await e.pressSequentially("IDA");
  await e.press("Tab");
  await expect(page.locator("#kind")).toHaveValue("4");
  await e.pressSequentially("leise");
  await e.press("Tab");
  await expect(page.locator("#kind")).toHaveValue("3");
  await e.pressSequentially("Heute Nacht.");
  await e.press("Home");
  await e.press("ArrowRight");
  await e.press("Tab");
  await expect(e.locator('p[data-kind="3"]')).toHaveText("Heute Nacht.");
  await expect(page.locator("#kind")).toHaveValue("6");
  await e.press("Tab");
  await expect(page.locator("#kind")).toHaveValue("5");
  await e.press("Tab");
  await expect(page.locator("#kind")).toHaveValue("7");
  await e.press("Tab");
  await expect(page.locator("#kind")).toHaveValue("10");
  await e.press("Tab");
  await expect(page.locator("#kind")).toHaveValue("0");
  await e.press("Shift+Tab");
  await expect(page.locator("#kind")).toHaveValue("10");
  await e.press("Control+z");
  await expect(e.locator('p[data-kind="3"]')).toHaveText("Heute Nacht.");
  await e.locator('p[data-kind="3"]').click();
  await e.press("End");
  await e.press("Shift+Tab");
  await expect(e.locator('p[data-kind="3"]')).toHaveText("Heute Nacht.");
  await expect(page.locator("#kind")).toHaveValue("2");
  const d = await exported(page);
  expect(d.blocks.filter((b: any) => b.kind === 3)).toHaveLength(1);
  expect([1, 2]).toContain(d.version);
});
test("Tabs, unabhängige Undo-Zustände, Ansicht, Neustart und Ablage", async ({
  page,
}) => {
  await ready(page);
  const e = page.locator(".tiptap");
  await e.pressSequentially("ERSTES");
  await page.locator("#zoom").focus();
  await expect(page.locator("#zoom")).toBeFocused();
  await page.locator("#zoom").selectOption("100");
  await expect(page.locator("#zoom")).toBeFocused();
  await page.locator("#zoom").press("Tab");
  await page.locator("#view-mode").click();
  await page.locator("#quick-new").click();
  await expect(page.getByRole("tab").first()).toContainText("•");
  await expect(page.getByRole("tab").nth(1)).not.toContainText("•");
  await e.pressSequentially("ZWEITES");
  await expect(page.getByRole("tab")).toHaveCount(2);
  await page.getByRole("tab").first().click();
  await expect(e).toHaveText("ERSTES");
  await expect(page.locator("#zoom")).toHaveValue("100");
  await expect(page.locator("body")).toHaveAttribute("data-view", "continuous");
  await page.getByRole("tab").nth(1).click();
  await expect(e).toHaveText("ZWEITES");
  await expect(page.locator("#zoom")).toHaveValue("100");
  await e.press("Control+z");
  await expect(e).not.toContainText("ZWEITES");
  await e.press("Control+Shift+z");
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  await page.reload();
  await expect(e).toContainText("ZWEITES");
  await page.getByRole("tab").first().click();
  await expect(e).toHaveText("ERSTES");
  page.on("dialog", (d) => d.accept());
  await page
    .locator(".document-tab")
    .first()
    .getByRole("button")
    .last()
    .click();
  await page
    .getByRole("dialog", { name: "Änderungen speichern", exact: true })
    .getByRole("button", { name: "Verwerfen", exact: true })
    .click();
  await expect(page.getByRole("tab")).toHaveCount(1);
  await page.getByText("Datei", { exact: true }).click();
  await page.locator("#recent-projects").focus();await page.keyboard.press("ArrowRight");
  await page.locator(".recent-projects-list button:not([aria-current])").filter({hasText:/Unbenannt/}).first().click();
  await expect(page.getByRole("tab")).toHaveCount(2);
  await expect(e).toContainText("ERSTES");
});
test("Alte Einzelablage migriert atomar und bleibt erhalten", async ({
  page,
}) => {
  await ready(page);
  await page.evaluate(async (doc) => {
    const { set, del } = await import(
      "/Stromscript/node_modules/.vite/deps/idb-keyval.js" as string
    );
    await set("stromscript-document", doc);
    await del("stromscript-workspace-04");
  }, fixture);
  await page.reload();
  await expect(page.locator(".tiptap")).toContainText(
    fixture.blocks[0].runs[0][0],
  );
  await page.locator("#quick-new").click();
  await page.locator(".tiptap").pressSequentially("NEU");
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  const old = await page.evaluate(async () => {
    const { get } = await import(
      "/Stromscript/node_modules/.vite/deps/idb-keyval.js" as string
    );
    return get("stromscript-document");
  });
  expect(old).toEqual(fixture);
});
test("Gleichzeitige Browserfenster überschreiben keine fremde Sicherung", async ({
  page,
  context,
}) => {
  await ready(page);
  await page.locator(".tiptap").pressSequentially("SICHER");
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  // B42: the second window shows no script and cannot write until it takes over.
  const second = await context.newPage();
  await second.goto("./");
  await expect(second.locator("#status")).toHaveText("Lokal bereit");
  await expect(second.locator("#workspace-start")).toContainText("schon in einem anderen Fenster geöffnet");
  await expect(second.locator(".tiptap")).toBeHidden();
  await page.locator(".tiptap").pressSequentially(" BLEIBT");
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  await page.reload();
  await expect(page.locator(".tiptap")).toContainText("SICHER BLEIBT");
});
test("Editierbare A4-Seiten, lange Dialoge und reversible Ansicht", async ({
  page,
}) => {
  await ready(page);
  const d = structuredClone(fixture);
  d.blocks[5].runs = [["Grüße, Öl und Straße. ".repeat(900), false, false]];
  await open(page, d);
  await expect(page.locator(".page-break").first()).toBeVisible();
  await expect(page.locator(".page-number")).not.toHaveCount(1);
  const before = (await exported(page)).blocks;
  const count = await page.locator("[data-take]").count();
  await page.locator(".tiptap p").nth(5).click();
  await page.keyboard.press("Home");
  await page.keyboard.press("ArrowRight");
  await expect
    .poll(() =>
      page.evaluate(async () => {
        const { editor } = await import("/Stromscript/src/main.ts" as string);
        const native = window.getSelection();
        return native?.anchorNode
          ? editor.state.selection.from -
              editor.view.posAtDOM(native.anchorNode, native.anchorOffset)
          : -1;
      }),
    )
    .toBe(0);
  const selection = await page.evaluate(async () => {
    const { editor } = await import("/Stromscript/src/main.ts" as string);
    return editor.state.selection.from;
  });
  await page.locator("#view-mode").click();
  await expect(page.locator(".page-break")).toHaveCount(0);
  await expect(page.locator(".page-number")).toHaveCount(0);
  expect(
    await page.evaluate(async () => {
      const { editor } = await import("/Stromscript/src/main.ts" as string);
      return editor.state.selection.from;
    }),
  ).toBe(selection);
  expect((await exported(page)).blocks).toEqual(before);
  await page.locator("#view-mode").click();
  await expect(page.locator(".page-break").first()).toBeVisible();
  await page.locator(".tiptap").press("Control+End");
  await page.locator(".tiptap").pressSequentially(" ENDE");
  await expect(page.locator("[data-take]")).toHaveCount(count);
  expect(
    (await exported(page)).blocks
      .at(-1)
      .runs.map((r: any) => r[0])
      .join(""),
  ).toContain("ENDE");
});
test("Manuelle Rollen, Casting, finale Zuordnung und private Persistenz", async ({
  page,
}) => {
  await ready(page);
  await openRoleTab(page); await page.locator("#solo-open-casting").click();
  await page.getByLabel("Neue Rolle", { exact: true }).fill("LOKALE TESTROLLE");
  await page
    .getByRole("button", { name: "Rolle hinzufügen", exact: true })
    .click();
  await page.getByRole("tab", { name: "Casting & Besetzung", exact: true }).click();
  await page.locator("#casting-overview tbody tr").first().click();
  await page.getByLabel("Forum-Alias", { exact: true }).fill("TestAlias");
  await page.getByRole("button", { name: "Bewerbung hinzufügen" }).click();
  await page
    .getByLabel("Persönliche Castingnotizen")
    .fill("SYNTHETISCH PRIVAT");
  await page.getByLabel("Persönliche Castingnotizen").press("Tab");
  await page.getByRole("button", { name: "Besetzen", exact: true }).click();
  await page.getByRole("tab", { name: "Aufnahmestand", exact: true }).click();
  await page
    .getByLabel("Angeschrieben: LOKALE TESTROLLE", { exact: true })
    .check();
  await openProductionSection(page, 0);
  await expect(page.locator(".management-dialog")).toHaveCount(0);
  const d = await exported(page);
  expect(Object.values(d.speakers)).toEqual(["TestAlias"]);
  expect(d.project.applications[0].notes).toBe("SYNTHETISCH PRIVAT");
  expect(Object.values(d.project.coordination)[0]).toMatchObject({
    contacted: true,
  });
  await page.reload();
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await ensureDocument(page);
  await page.locator(".tiptap").press("Control+6");
  await page.locator(".tiptap").pressSequentially("LOK");
  await expect(page.locator("#hint")).toContainText("LOKALE TESTROLLE");
  await page.locator(".tiptap").press("Tab");
  await expect(page.locator('p[data-kind="2"]')).toHaveText("LOKALE TESTROLLE");
});
test("Titelblatt verändert keine Takes, wird erste physische PDF-Seite", async ({
  page,
}) => {
  await ready(page);
  await open(page, fixture);
  await page.locator("#cover-editor-open").evaluate((b:HTMLButtonElement)=>b.click());
  await page.getByLabel("Titelblatt im PDF").check();
  await page
    .getByRole("button", { name: "Textfeld hinzufügen", exact: true })
    .click();
  await page
    .getByLabel("Titelblatttext", { exact: true })
    .fill("SYNTHETISCHER TITEL");
  await page.getByLabel("Titelblatttext", { exact: true }).press("Tab");
  await page.getByRole("button", { name: "Schließen", exact: true }).click();
  await expect(page.locator("#editor-cover")).toContainText(
    "SYNTHETISCHER TITEL",
  );
  const d = await exported(page);
  expect(d.blocks).toEqual(fixture.blocks);
  const results = await page.evaluate(async (doc) => {
    const { output } = await import("/Stromscript/src/output.ts" as string);
    const a = await output(doc, "classic"),
      b = await output(doc, "classic", undefined, undefined, { cover: false });
    return {
      with: a.pageCount,
      without: b.pageCount,
      script: a.scriptPageCount,
    };
  }, d);
  expect(results.with).toBe(results.without + 1);
  expect(results.script).toBe(results.without);
});
test("Fountain-Semantik und erweiterte Projektfelder bleiben erhalten", () => {
  const doc = validate({
    ...fixture,
    version: 2,
    extension: { future: true },
    project: {
      roles: {},
      people: {},
      applications: [],
      cover: { enabled: false, items: [] },
    },
  });
  expect(fromEditor(toEditor(doc))).toEqual(doc);
  const source = exportFountain(doc);
  expect(source).not.toContain("project");
  const parsed = parseFountain(source);
  expect(parsed.blocks.map((b) => b.kind)).toEqual(
    doc.blocks.map((b) => b.kind),
  );
  expect(
    parsed.blocks.map((b) =>
      formattedText(b.kind, b.runs.map((r) => r[0]).join("")).toLowerCase(),
    ),
  ).toEqual(
    doc.blocks.map((b) =>
      formattedText(b.kind, b.runs.map((r) => r[0]).join("")).toLowerCase(),
    ),
  );
  expect(() => validate({ ...doc, project: { people: [] } })).toThrow();
});

test("Importiertes KADAITCHA ist mit eingebetteter Schrift sofort schreibbar", async ({
  page,
}) => {
  await ready(page);
  const doc = {
    ...fixture,
    version: 2,
    project: { layout: { profile: "compact" } },
  };
  await open(page, doc);
  await expect(page.locator("#profile")).toHaveValue("compact");
  await expect(page.locator("#font-required")).toHaveCount(0);
  await expect(page.locator(".tiptap")).toHaveAttribute(
    "contenteditable",
    "true",
  );
  const pdfDownload = page.waitForEvent("download");
  await page.locator("#pdf").click();
  await pdfDownload;
  await page.locator(".tiptap").press("Control+End");
  await page.locator(".tiptap").pressSequentially(" SOFORT SCHREIBBAR");
  expect((await exported(page)).project.layout.profile).toBe("compact");
  await selectLayoutProfile(page, "classic");
  await expect(page.locator(".tiptap")).toHaveAttribute(
    "contenteditable",
    "true",
  );
  await expect(page.locator("#font-required")).toBeHidden();
});
test("Beschädigte Browserablage bleibt im Wiederherstellungsfall erhalten", async ({
  page,
}) => {
  await ready(page);
  const broken = { version: 99, untouched: "SYNTHETISCHES ORIGINAL" };
  await page.evaluate(async (data) => {
    const { set } = await import(
      "/Stromscript/node_modules/.vite/deps/idb-keyval.js" as string
    );
    await set("stromscript-workspace-04", data);
  }, broken);
  page.on("dialog", (d) => d.accept());
  await page.reload();
  await expect(page.locator("#status")).toContainText(
    "Wiederherstellungsbereich",
  );
  await expect(page.locator("#app")).not.toHaveAttribute("inert", "");
  await page.locator(".tiptap").pressSequentially("NEUE ABLAGE");
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  const old = await page.evaluate(async () => {
    const { get } = await import(
      "/Stromscript/node_modules/.vite/deps/idb-keyval.js" as string
    );
    return get("stromscript-workspace-04");
  });
  expect(old).toEqual(broken);
  await page.reload();
  await expect(page.locator(".tiptap")).toContainText("NEUE ABLAGE");
});

test("Hybrid-Altbestand behält seine lokal gespeicherte Schrift", async ({
  page,
}) => {
  await ready(page);
  const bytes = Array.from(
    readFileSync("public/fonts/CourierPrime-Regular.ttf"),
  );
  await page.evaluate(
    async (data) => {
      const { set, del } = await import(
        "/Stromscript/node_modules/.vite/deps/idb-keyval.js" as string
      );
      await set("stromscript-document", data.doc);
      await set("stromscript-view-02", {
        profile: "hybrid",
        font: "0",
        zoom: 150,
      });
      await set("stromscript-local-fonts", [
        { name: "Courier Prime", bytes: new Uint8Array(data.bytes).buffer },
      ]);
      await del("stromscript-workspace-04");
    },
    { doc: fixture, bytes },
  );
  await page.reload();
  await expect(page.locator("#profile")).toHaveValue("hybrid");
  await expect(page.locator("#profile option:not([disabled])")).toHaveText(["CALVARIA Classic", "KADAITCHA Compact", "Custom 1", "Custom 2", "Layout bearbeiten …"]);
  await expect
    .poll(() =>
      page
        .locator(".tiptap p")
        .first()
        .evaluate((el) => getComputedStyle(el).fontFamily),
    )
    .toContain("LegacyHeading0");
  await page.locator("#zoom").selectOption("150");
  const saved = await exported(page);
  expect(saved.blocks).toEqual(fixture.blocks);
  expect(saved.project.layout).toMatchObject({ profile: "hybrid", font: "0" });
  expect(JSON.stringify(saved)).not.toContain("bytes");
});

test("Rollenskript und einzelnes Szenenprojekt bleiben exportierbar", async ({
  page,
}) => {
  await ready(page);
  await open(page, {
    ...fixture,
    version: 2,
    project: { privateNote: "SYNTHETISCH PRIVAT" },
  });
  await page.locator("#workshop-section-5").click();
  await page.getByLabel("Bericht", { exact: true }).selectOption("Rollen");
  let pending = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Rollenskript PDF", exact: true })
    .first()
    .click();
  let stream = await (await pending).createReadStream();
  let chunks = [];
  for await (const chunk of stream!) chunks.push(chunk);
  expect(Buffer.concat(chunks).subarray(0, 4).toString()).toBe("%PDF");
  await page.getByLabel("Bericht", { exact: true }).selectOption("Szenen");
  pending = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Skript der Szene ↓", exact: true })
    .first()
    .click();
  stream = await (await pending).createReadStream();
  chunks = [];
  for await (const chunk of stream!) chunks.push(chunk);
  const scene = JSON.parse(Buffer.concat(chunks).toString());
  expect(validate(scene).blocks).toHaveLength(12);
  expect(scene.project).toBeUndefined();
});
