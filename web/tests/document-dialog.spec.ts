import { openRoleTab } from "./helpers/menus";
import { test, expect, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { fakeGoogle, ready, connect, manager } from "./helpers/drive";
import { makeRevision, metadata } from "../src/sync-protocol";

const fixture = JSON.parse(readFileSync("../shared/fixtures/cover-043.json", "utf8"));
const title = fixture.project.cover.items.find((item: any) => item.name === "Titel");
async function open(page: Page) {
  await ready(page);
  await page.locator("#file").setInputFiles({ name: "A.stromscript", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture)) });
  await expect(page.getByRole("tab", { selected: true })).toContainText("A");
  await page.evaluate(async () => {
    const w = await import("/Stromscript/src/workspace.ts" as string);
    (window as any).dialogOwner = w.activeEntry().id;
  });
}
async function cover(page: Page) {
  await page.locator("#cover-editor-open").evaluate((b:HTMLButtonElement)=>b.click());
  await expect(page.locator(".cover-visual-page")).toBeVisible();
  await page.getByLabel("Titelblattelemente", { exact: true }).selectOption(title.id);
}

test("moving and resizing a window does not blur or commit a pending author form", async ({ page }) => {
  await open(page); await cover(page);
  const d = page.getByRole("dialog", { name: "Titelblatt-Editor", exact: true });
  const before = await page.locator(".tiptap").evaluate((root: any) => root.editor.getJSON());
  const field = d.getByLabel("Titelblatttext", { exact: true });
  await field.fill("NOCH NICHT ÜBERNOMMENER TITEL");
  for (const [selector, dx, dy] of [[".window-head", -15, 5], [".window-resize", -60, -50]] as const) {
    const r = (await d.locator(selector).boundingBox())!;
    const x = r.x + (selector === ".window-head" ? 20 : 12), y = r.y + 12;
    await page.mouse.move(x, y); await page.mouse.down();
    await page.mouse.move(x + dx, y + dy, { steps: 4 }); await page.mouse.up();
    await expect(field).toBeFocused();
    await expect(field).toHaveValue("NOCH NICHT ÜBERNOMMENER TITEL");
    expect(await page.locator(".tiptap").evaluate((root: any) => root.editor.getJSON())).toEqual(before);
  }
  // Closing retains the existing pending-control flush contract.
  await d.locator(".window-close").click();
  await expect(page.locator("#editor-cover")).toContainText("NOCH NICHT ÜBERNOMMENER TITEL");
});
async function switchToB(page: Page) {
  await page.evaluate(async () => {
    const w = await import("/Stromscript/src/workspace.ts" as string), m = await import("/Stromscript/src/model.ts" as string);
    w.addDocument({ format: "stromscript", version: 2, project: { people: {}, final: {} },
      blocks: [{ id: m.newId(), kind: 1, runs: [["DOKUMENT B", false, false]] }] }, "B");
  });
  await expect(page.locator("#document-tabs").getByRole("tab", { selected: true })).toContainText("B");
}
async function storedTitle(page: Page) {
  return page.evaluate(async titleId => {
    const w = await import("/Stromscript/src/workspace.ts" as string);
    return w.workspace.documents[(window as any).dialogOwner].document.project.cover.items.find((item: any) => item.id === titleId).text;
  }, title.id);
}

test("switching documents commits an unblurred cover text to its owner and closes its form", async ({ page }) => {
  await open(page); await cover(page);
  await page.getByLabel("Titelblatttext", { exact: true }).fill("NEUER TITEL OHNE BLUR");
  await switchToB(page);
  expect(await storedTitle(page)).toBe("NEUER TITEL OHNE BLUR");
  await expect(page.locator("dialog[open]")).toHaveCount(0);
  expect(await page.evaluate(async () => (await import("/Stromscript/src/model.ts" as string)).project.cover)).toBeUndefined();
  await page.evaluate(async () => (await import("/Stromscript/src/workspace.ts" as string)).activate((window as any).dialogOwner));
  await expect(page.locator("#editor-cover")).toContainText("NEUER TITEL OHNE BLUR");
});

for (const direct of [false, true]) test(`primary save commits focused ${direct ? "direct cover editing" : "cover inspector text"} before acknowledging`, async ({ page }) => {
  await open(page); await cover(page);
  if (direct) {
    const content = page.locator(`.cover-object[data-cover-id="${title.id}"] .cover-object-content`);
    await content.dblclick(); await content.fill("DIREKTER UNGESCHLOSSENER TITEL");
  } else await page.getByLabel("Titelblatttext", { exact: true }).fill("UNGESCHLOSSENER INSPEKTOR");
  await page.keyboard.press("Control+s");
  const choice = page.getByRole("dialog", { name: "Speichern unter", exact: true });
  await choice.getByLabel("Geräteabgleich", { exact: true }).uncheck();
  await choice.getByRole("button", { name: "Speichern", exact: true }).click();
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  const stored = await page.evaluate(async titleId => {
    const { readWorkspace } = await import("/Stromscript/src/workspace-commit.ts" as string);
    const stored = await readWorkspace("stromscript-workspace-04");
    return stored.documents[(window as any).dialogOwner].savedDocument.project.cover.items.find((item: any) => item.id === titleId).text;
  }, title.id);
  expect(stored).toBe(direct ? "DIREKTER UNGESCHLOSSENER TITEL" : "UNGESCHLOSSENER INSPEKTOR");
  await page.getByRole("dialog", { name: "Titelblatt-Editor", exact: true }).getByRole("button", { name: "Schließen", exact: true }).click();
  expect(await page.evaluate(async () => (await import("/Stromscript/src/workspace.ts" as string)).hasUnsaved((await import("/Stromscript/src/workspace.ts" as string)).activeEntry()))).toBe(false);
});

test("late cover image decoding cannot mutate the next document", async ({ page }) => {
  await open(page); await cover(page);
  await page.evaluate(() => {
    const NativeImage = Image;
    (window as any).Image = function() {
      const image = new NativeImage();
      (window as any).coverDecoded = new Promise(resolve => image.addEventListener("load", resolve, { once: true }));
      return image;
    };
    FileReader.prototype.readAsDataURL = function() {
      const reader = this;
      (window as any).releaseCoverImage = () => {
        Object.defineProperty(reader, "result", { value: "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"/>') });
        reader.onload?.(new ProgressEvent("load") as ProgressEvent<FileReader>);
      };
    };
  });
  await page.getByLabel("Titelbild einfügen", { exact: true }).setInputFiles({ name: "SYNTH.svg", mimeType: "image/svg+xml", buffer: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"/>') });
  await switchToB(page);
  await page.evaluate(async () => { const state = window as any; state.releaseCoverImage(); await state.coverDecoded; });
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  const result = await page.evaluate(async () => {
    const w = await import("/Stromscript/src/workspace.ts" as string), m = await import("/Stromscript/src/model.ts" as string);
    w.capture(true);
    return { wrongDocumentHasCover: !!m.project.cover, originalItems: w.workspace.documents[(window as any).dialogOwner].document.project.cover.items.length };
  });
  expect(result).toEqual({ wrongDocumentHasCover: false, originalItems: fixture.project.cover.items.length });
  await expect(page.locator("dialog[open]")).toHaveCount(0);
});

test("removed management actions cannot poison another project's metadata draft", async ({ page }) => {
  await open(page);
  await openRoleTab(page); await page.locator("#solo-open-casting").click(); await page.getByRole("tab", { name: "Casting & Besetzung", exact: true }).click();
  await page.locator("#casting-overview tbody tr").first().click();
  await page.getByLabel("Zugewiesener Sprecher / Forum-Alias", { exact: true }).fill("VERALTETER ALIAS");
  await page.getByRole("button", { name: "Direkt zuweisen", exact: true }).evaluate(button => { (window as any).oldAssignment = button; button.remove(); });
  await switchToB(page);
  const result = await page.evaluate(async () => {
    (window as any).oldAssignment.click();
    const w = await import("/Stromscript/src/workspace.ts" as string), m = await import("/Stromscript/src/model.ts" as string);
    w.capture(true);
    return { draft: m.project, document: w.activeEntry().document.project, speakers: m.speakers };
  });
  // The explicitly retained workspace opens B's own empty register now. Its
  // normal empty collections are present; the retired assignment still writes
  // absolutely no alias/person/role into B.
  const emptyRegister = { people: {}, final: {}, roles: {}, applications: [], coordination: {}, credits: [] };
  expect(result).toEqual({ draft: emptyRegister, document: emptyRegister, speakers: {} });
  await expect(page.locator(".management-dialog[open]")).toHaveCount(1);
  await expect(page.getByRole("tab", { name: "Casting & Besetzung", exact: true })).toHaveAttribute("aria-selected", "true");
});

test("author Undo and Redo update the live cover outside its closed designer", async ({ page }) => {
  await open(page); await cover(page);
  await page.getByLabel("Titelblatttext", { exact: true }).fill("TITEL MIT UNDO");
  await page.getByRole("dialog", { name: "Titelblatt-Editor", exact: true }).getByRole("button", { name: "Schließen", exact: true }).click();
  await expect(page.locator("#editor-cover")).toContainText("TITEL MIT UNDO");
  await page.locator(".tiptap").click(); await page.keyboard.press("Control+z");
  await expect(page.locator("#editor-cover")).toContainText(title.text);
  await expect(page.locator("#editor-cover")).not.toContainText("TITEL MIT UNDO");
  await page.keyboard.press("Control+Shift+z");
  await expect(page.locator("#editor-cover")).toContainText("TITEL MIT UNDO");
});

async function newerDriveRevision(page: Page) {
  const google = await fakeGoogle(page); await open(page); await connect(page);
  const d = await manager(page);
  await d.getByRole("button", { name: "Aktuelles lokales Dokument nach Drive übernehmen", exact: true }).click();
  await expect(page.locator("#sync-status")).toContainText("Auf Drive gespeichert");
  await d.getByRole("button", { name: "Schließen", exact: true }).click();
  const base = [...google.files.values()].find(record => record.revision?.application === "stromscript-sync")!;
  const remoteDoc = structuredClone(base.revision.document);
  remoteDoc.blocks[0].runs = [["NEUER REMOTESTAND", false, false]];
  const remote = makeRevision(base.revision.documentId, remoteDoc, "A", [base.revision.revisionId]);
  google.files.set("synthetic-newer-version", { meta: { id: "synthetic-newer-version", parents: base.meta.parents, ...metadata(remote) }, revision: remote });
  return google;
}
test("a newer Drive revision waits for an author form then resumes without a tab switch", async ({ page }) => {
  await newerDriveRevision(page);
  await cover(page);
  await page.evaluate(async () => (await import("/Stromscript/src/drive-workspace.ts" as string)).syncAll(true));
  await expect(page.locator("#sync-status")).toContainText("wartet auf die Dokumentverwaltung");
  await expect(page.locator(".tiptap")).not.toContainText("NEUER REMOTESTAND");
  await page.getByRole("dialog", { name: "Titelblatt-Editor", exact: true }).getByRole("button", { name: "Schließen", exact: true }).click();
  await expect(page.locator(".tiptap")).toContainText("NEUER REMOTESTAND");
  await expect(page.locator("#sync-status")).toContainText("Auf Drive gespeichert");
});

test("deferred account A work cannot reschedule indefinitely after B signs in", async ({ page }) => {
  const google = await newerDriveRevision(page); await cover(page);
  await page.evaluate(async () => (await import("/Stromscript/src/drive-workspace.ts" as string)).syncAll(true));
  await expect(page.locator("#sync-status")).toContainText("wartet auf die Dokumentverwaltung");
  google.setAccount("synthetic-account-b");
  await page.evaluate(async () => { void (await import("/Stromscript/src/drive-workspace.ts" as string)).connectDrive(); });
  await page.getByRole("dialog", { name: "Google Drive verbinden", exact: true }).getByRole("button", { name: "Konto wechseln", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "Google Drive verbinden", exact: true })).toHaveCount(0);
  const storage = page.getByRole("dialog", { name: "Google-Drive-Speicherort", exact: true });
  await expect(page.locator("#drive-account-status")).toContainText("Drive verbunden");
  if (await storage.count()) await storage.getByRole("button", { name: "Speicherort speichern", exact: true }).click();
  await expect(page.locator("#sync-status")).toContainText("anderen Google-Konto");
  await page.getByRole("dialog", { name: "Titelblatt-Editor", exact: true }).getByRole("button", { name: "Schließen", exact: true }).click();
  await page.locator(".tiptap").press("Control+End"); await page.keyboard.type(" WEITER SCHREIBBAR");
  await expect(page.locator(".tiptap")).toContainText("WEITER SCHREIBBAR");
  await expect(page.locator(".tiptap")).not.toContainText("NEUER REMOTESTAND");
});
