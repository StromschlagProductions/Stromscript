import { ensureDocument } from "./helpers/document";
import { test, expect, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
const fixture = JSON.parse(
  readFileSync("../shared/fixtures/studio-042.json", "utf8"),
);
async function takeGeometry(page: Page) {
  return page.locator(".tiptap p[data-take]").evaluateAll((paragraphs) =>
    paragraphs.map((p) => {
      const zoom =
        Number(
          getComputedStyle(document.documentElement).getPropertyValue(
            "--view-zoom",
          ),
        ) || 1;
      const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
      let t: Node | null;
      let textRect: DOMRect | null = null;
      while ((t = walker.nextNode())) {
        if (!t.textContent?.trim() || t.parentElement?.closest(".page-break"))
          continue;
        const range = document.createRange();
        range.selectNodeContents(t);
        textRect = range.getClientRects()[0];
        if (textRect) break;
      }
      const before = getComputedStyle(p, "::before"),
        after = getComputedStyle(p, "::after");
      return {
        take: p.getAttribute("data-take"),
        pageBreak:
          !!p.querySelector(".page-break") ||
          !!p.previousElementSibling?.classList.contains("page-break"),
        textTop: ((textRect?.top ?? 0) - p.getBoundingClientRect().top) / zoom,
        leftTop: parseFloat(before.top),
        rightTop: parseFloat(after.top),
        left: before.content,
        right: after.content,
        leftDisplay: before.display,
        rightDisplay: after.display,
      };
    }),
  );
}
let checkSequence=0;
async function check(page: Page) {
  const phase=++checkSequence;console.log("PAGINATION_CHECK_START",JSON.stringify({phase,at:Date.now()}));
  // A large import may still own the asynchronous pagination job. Assert its
  // published geometry, rather than inspecting the empty pending decoration set.
  await expect(page.locator("#paper")).toHaveAttribute("data-pagination", "ready", {timeout:60000});
  await expect
    .poll(
      async () => {const started=Date.now();const rows=await takeGeometry(page);const count=rows.filter(r=>r.pageBreak).length;console.log("PAGINATION_POLL",JSON.stringify({phase,rows:rows.length,breaks:count,elapsed:Date.now()-started}));return count;},
    )
    .toBeGreaterThan(10);
  const rows = await takeGeometry(page);
  const firstOnPage = rows.filter((r) => r.pageBreak);
  for (const row of firstOnPage) {
    expect(
      Math.abs(row.leftTop - row.textTop),
      `Linke Nummer ${row.take} am Seitenbeginn`,
    ).toBeLessThan(3);
    expect(
      Math.abs(row.rightTop - row.textTop),
      `Rechte Nummer ${row.take} am Seitenbeginn`,
    ).toBeLessThan(3);
    expect(row.left).toBe(`"${row.take}"`);
    expect(row.right).toBe(`"${row.take}"`);
  }
  expect(rows).toHaveLength(800);
  return firstOnPage;
}
test("Alle ersten Takes nach Seitenumbruch behalten linke und rechte Nummer; links allein, Neupagination und Verschieben", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.goto("./");
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await ensureDocument(page);
  await page.locator("#file").setInputFiles({
    name: "Synthetische-Seiten.stromscript",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(fixture)),
  });
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  await page.evaluate(() => document.fonts.ready);
  await check(page);
  await page.getByText("Ansicht", { exact: true }).click();
  await page.locator("#take-position").selectOption("left");
  await page.keyboard.press("Escape");
  const left = await check(page);
  for (const r of left) {
    expect(r.leftDisplay).not.toBe("none");
    expect(r.rightDisplay).toBe("none");
  }
  await page.locator("#zoom").selectOption("125");
  await check(page);
  await page.evaluate(async () => {
    const { editor } = await import("/Stromscript/src/main.ts" as string);
    const { moveScene } = await import("/Stromscript/src/reorder.ts" as string);
    const scenes = editor
      .getJSON()
      .content.filter((n: any) => n.attrs.kind === 0);
    moveScene(editor, scenes[1].attrs.id, scenes[0].attrs.id);
  });
  await check(page);
});

test("PDF behält auf sämtlichen Seiten alle 800 Take-Paare und bei linksseitiger Ausgabe alle linken Nummern in beiden Profilen", async ({
  page,
}) => {
  await page.goto("./");
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await ensureDocument(page);
  const results = await page.evaluate(async (doc) => {
    const { output } = await import("/Stromscript/src/output.ts" as string);
    const result = [];
    for (const profile of ["classic", "compact"]) {
      const both = await output(doc, profile, undefined, undefined, {
        takePosition: "both",
      });
      const left = await output(doc, profile, undefined, undefined, {
        takePosition: "left",
      });
      const right = both.placements.filter(
        (p: any) => /^\d+$/.test(p.text) && p.x > 500,
      );
      result.push({
        profile,
        pages: both.pageCount,
        right: right.length,
        missingPair: right.filter(
          (r: any) =>
            !both.placements.some(
              (l: any) =>
                l.text === r.text &&
                l.page === r.page &&
                l.y === r.y &&
                l.x < 100,
            ),
        ).length,
        missingLeft: right.filter(
          (r: any) =>
            !left.placements.some(
              (l: any) =>
                l.text === r.text &&
                l.page === r.page &&
                l.y === r.y &&
                l.x < 100,
            ),
        ).length,
        unexpectedRight: left.placements.filter(
          (p: any) => /^\d+$/.test(p.text) && p.x > 500,
        ).length,
        firstOnPages: new Set(right.map((p: any) => p.page)).size,
      });
    }
    return result;
  }, fixture);
  for (const r of results) {
    expect(r.pages).toBeGreaterThan(20);
    expect(r.firstOnPages).toBeGreaterThan(20);
    expect(r.right).toBe(800);
    expect(r.missingPair).toBe(0);
    expect(r.missingLeft).toBe(0);
    expect(r.unexpectedRight).toBe(0);
  }
});

// Isolated diagnosis only; original acceptance, fixture and timeouts unchanged.
test.afterEach(async ({page},info)=>{
 if(info.status==='passed')return;
 console.log('PAGINATION_FAILURE_STATE',JSON.stringify(await page.evaluate(()=>({url:location.href,paper:document.querySelector('#paper')?.getAttribute('data-pagination'),body:{...document.body.dataset},takeSelect:(document.querySelector('#take-position') as HTMLSelectElement)?.value,takes:document.querySelectorAll('.tiptap p[data-take]').length,breaks:document.querySelectorAll('.tiptap .page-break').length,pages:document.querySelectorAll('.page-surface').length,fonts:document.fonts.status})).catch(e=>({error:String(e)}))));
 const png=await page.screenshot({path:info.outputPath('pagination-failure.png')});const data=png.toString('base64'),total=Math.ceil(data.length/16000);for(let n=0;n<total;n++)console.log('PAGINATION_IMAGE '+(n+1)+'/'+total+' '+data.slice(n*16000,(n+1)*16000));
});
