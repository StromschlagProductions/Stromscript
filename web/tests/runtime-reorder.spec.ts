import { test, expect } from "@playwright/test";
import { reorderDocument } from "../../shared/runtime-analysis/fixtures/reorder-synthetic.js";

test("B29: actual scene moves, Undo/Redo and reopen preserve IDs, scene ownership and revision-bound timing", async ({ page }) => {
  const fixture = reorderDocument().document;
  await page.addInitScript(() => localStorage.setItem("stromscript-status-display", JSON.stringify(["runtimeTotal"])));
  await page.goto("./"); await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await page.locator("#file").setInputFiles({ name: "SYNTHETISCHE-UMORDNUNG.stromscript", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture)) });
  const snapshot = () => page.evaluate(async () => { const { editor, runtime } = await import("/Stromscript/src/main.ts" as string); const { fromEditor } = await import("/Stromscript/src/model.ts" as string); const state = runtime.getSnapshot(); return { document: fromEditor(editor.getJSON()), state }; });
  await expect.poll(async () => (await snapshot()).state.status).toBe("ready");
  const original = await snapshot(), source = fixture.blocks.filter(block => block.kind === 0).map(block => block.id);
  for (const [id, before] of [[source[2], source[0]], [source[0], undefined], [source[0], source[2]]]) {
    const previous = await snapshot();
    await page.evaluate(async ({ id, before }) => { const { editor } = await import("/Stromscript/src/main.ts" as string); const { moveScene } = await import("/Stromscript/src/reorder.ts" as string); if (!moveScene(editor, id, before)) throw Error("Synthetic move was a no-op"); }, { id, before });
    await expect.poll(async () => { const result = await snapshot(); return result.state.status === "ready" && result.state.contentRevision !== previous.state.contentRevision; }).toBe(true);
    const result = await snapshot();
    expect(Object.fromEntries(result.document.blocks.map((block: any) => [block.id, block]))).toEqual(Object.fromEntries(original.document.blocks.map((block: any) => [block.id, block])));
    expect(new Set(result.document.blocks.map((block: any) => block.id)).size).toBe(fixture.blocks.length);
    expect(result.state.analysis.total).toEqual(original.state.analysis.total);
    expect(result.state.analysis.scenes.map((scene: any) => scene.id)).toEqual(result.document.blocks.filter((block: any) => block.kind === 0).map((block: any) => block.id));
  }
  const reordered = await snapshot();
  for (const command of ["undo", "redo"]) { await page.evaluate(async command => { const { editor } = await import("/Stromscript/src/main.ts" as string); editor.commands[command](); }, command); await expect.poll(async () => (await snapshot()).state.status).toBe("ready"); }
  expect((await snapshot()).document.blocks).toEqual(reordered.document.blocks);
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert"); await page.reload();
  await expect.poll(async () => (await snapshot()).state.status).toBe("ready");
  expect((await snapshot()).document.blocks).toEqual(reordered.document.blocks); expect((await snapshot()).state.analysis.total).toEqual(original.state.analysis.total);
});
