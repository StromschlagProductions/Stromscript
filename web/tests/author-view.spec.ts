import { selectLayoutProfile } from "./helpers/menus";
import { test, expect } from "@playwright/test";
import { ready } from "./helpers/drive";
import { writingFixture } from "./helpers/writing";

test("device zoom and continuous view never change author data or add Undo history", async ({ page }) => {
  await ready(page);
  const before = await page.evaluate(async () => {
    const m = await import("/Stromscript/src/main.ts" as string), h = await import("/Stromscript/node_modules/.vite/deps/@tiptap_pm_history.js" as string);
    (window as any).authorBefore = m.editor.state.doc;
    return { doc: m.editor.state.doc.toJSON(), depth: h.undoDepth(m.editor.state) };
  });
  await page.locator("#zoom").selectOption("100"); await page.locator("#view-mode").click();
  const after = await page.evaluate(async () => {
    const m = await import("/Stromscript/src/main.ts" as string), h = await import("/Stromscript/node_modules/.vite/deps/@tiptap_pm_history.js" as string);
    return { doc: m.editor.state.doc.toJSON(), depth: h.undoDepth(m.editor.state) };
  });
  expect(after).toEqual(before);
  await expect(page.locator("body")).toHaveAttribute("data-view", "continuous");
  await expect(page.locator("#zoom")).toHaveValue("100");
});

test("author profile Undo and Redo update live presentation, tab return and stored document together", async ({ page }) => {
  await ready(page);
  await selectLayoutProfile(page, "compact");
  await expect(page.locator("body")).toHaveAttribute("data-profile", "compact");
  await page.locator(".tiptap").click(); await page.keyboard.press("Control+z");
  await expect(page.locator("body")).toHaveAttribute("data-profile", "classic");
  await expect(page.locator("#profile")).toHaveValue("classic");
  await expect(page.locator("body")).toHaveAttribute("data-take-position", "both");
  await page.keyboard.press("Control+Shift+z");
  await expect(page.locator("body")).toHaveAttribute("data-profile", "compact");
  const result = await page.evaluate(async () => {
    const w = await import("/Stromscript/src/workspace.ts" as string);
    const original = w.activeEntry().id;
    w.addDocument(undefined, "B"); w.activate(original); await w.persistWorkspace(false);
    return { profile: w.activeEntry().document.project.layout.profile,
      duplicate: w.activeEntry().view.profile, live: document.body.dataset.profile };
  });
  expect(result).toEqual({ profile: "compact", duplicate: undefined, live: "compact" });
});

test("warm tabs with different author profiles retain their own page plan and paragraph metrics", async ({ page }) => {
  await ready(page);
  for (const [name, profile] of [["A", "classic"], ["B", "compact"]] as const) {
    const doc = writingFixture(1); doc.version = 2; doc.project = { layout: { profile } };
    await page.locator("#file").setInputFiles({ name: name + ".stromscript", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(doc)) });
    await expect(page.locator("#paper")).toHaveAttribute("data-pagination", "ready");
  }
  await page.evaluate(() => document.fonts.ready);
  for (const name of ["A", "B"]) {
    await page.getByRole("tab", { name: new RegExp(`^${name}(?: •)?$`) }).click();
    await expect(page.locator("#paper")).toHaveAttribute("data-pagination", "ready");
  }
  const result = await page.evaluate(async () => {
    const w = await import("/Stromscript/src/workspace.ts" as string);
    const original = Range.prototype.getClientRects;
    let measured = 0;
    Range.prototype.getClientRects = function() {
      const source = this.commonAncestorContainer;
      if ((source instanceof Element ? source : source.parentElement)?.closest(".script-measure")) measured++;
      return original.call(this);
    };
    const states = [];
    try {
      for (const name of ["A", "B"]) {
        w.activate(Object.values<any>(w.workspace.documents).find(entry => entry.name === name).id);
        const sync = { profile: document.body.dataset.profile, ready: document.querySelector<HTMLElement>("#paper")!.dataset.pagination };
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        states.push({ ...sync, after: document.querySelector<HTMLElement>("#paper")!.dataset.pagination });
      }
    } finally { Range.prototype.getClientRects = original; }
    return { states, measured };
  });
  expect(result).toEqual({ states: [{ profile: "classic", ready: "ready", after: "ready" }, { profile: "compact", ready: "ready", after: "ready" }], measured: 0 });
});

test("old workspace view is migrated once; author values win and later Undo cannot revive stale styles", async ({ page }) => {
  const doc = writingFixture(0);
  doc.version = 2; doc.project = { layout: { profile: "compact", cast: false, colors: { 3: "#123456" }, futureGeometry: "preserved" } };
  await page.addInitScript(async ({ doc }) => {
    const request = indexedDB.open("keyval-store", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("keyval");
    await new Promise<void>((resolve, reject) => {
      request.onerror = () => reject();
      request.onsuccess = () => {
        const db = request.result, tx = db.transaction("keyval", "readwrite");
        tx.objectStore("keyval").put({ version: 4, active: "legacy", order: ["legacy"], documents: {
          legacy: { id: "legacy", name: "LEGACY", document: doc, view: { profile: "classic", cast: true, colors: { 3: "#ff0000" }, takePosition: "right", mode: "continuous", futureDevice: "preserved" } },
        } }, "stromscript-workspace-04");
        tx.oncomplete = () => { db.close(); resolve(); };
      };
    });
  }, { doc });
  await ready(page);
  await expect(page.locator("body")).toHaveAttribute("data-profile", "compact");
  await expect(page.locator("body")).toHaveAttribute("data-cast", "hidden");
  await expect(page.locator("body")).toHaveAttribute("data-view", "continuous");
  await expect(page.locator("body")).toHaveAttribute("data-take-position", "right");
  await selectLayoutProfile(page, "classic");
  await page.locator(".tiptap").click(); await page.keyboard.press("Control+z");
  await expect(page.locator("body")).toHaveAttribute("data-profile", "compact");
  const result = await page.evaluate(async () => {
    const w = await import("/Stromscript/src/workspace.ts" as string); await w.persistWorkspace(false);
    return { layout: w.activeEntry().document.project.layout, view: w.activeEntry().view };
  });
  expect(result.layout).toMatchObject({ ...doc.project.layout, takePosition: "right" });
  expect(result.view).toMatchObject({ mode: "continuous", futureDevice: "preserved" });
  expect(result.view.profile).toBeUndefined(); expect(result.view.colors).toBeUndefined();
});
