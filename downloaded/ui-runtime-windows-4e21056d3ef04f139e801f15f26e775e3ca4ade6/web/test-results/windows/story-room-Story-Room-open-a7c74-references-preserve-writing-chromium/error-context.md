# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: story-room.spec.ts >> Story Room opens directly in visible keyboard order; complete local help and preferences preserve writing
- Location: tests\story-room.spec.ts:51:1

# Error details

```
Error: Traceback (most recent call last):
  File "D:\a\Stromscript\Stromscript\web\tests\helpers\navigation-window.py", line 5, in <module>
    from PIL import ImageGrab
ModuleNotFoundError: No module named 'PIL'


expect(received).toBe(expected) // Object.is equality

Expected: 0
Received: 1
```

# Test source

```ts
  1   | import { test, expect, nativeHostFor } from "./helpers/platform-test";
  2   | import { readFileSync, mkdirSync } from "node:fs";
  3   | import { spawnSync } from "node:child_process";
  4   | import { join } from "node:path";
  5   | import { clock, durationText, estimateSeconds, sceneLabels, spanText } from "../src/timeline/format";
  6   | import { timelineHelpContent } from "../src/timeline/help-content";
  7   | 
  8   | async function windowSize(page: import("@playwright/test").Page, width: number, height: number) {
  9   |   const native = nativeHostFor(page);
  10  |   if (!native) { await page.setViewportSize({width,height}); return; }
  11  |   width = Math.max(900,width);
  12  |   const r = spawnSync("python",["tests/helpers/navigation-window.py",String(native.pid),"resize",String(width),String(height)],{encoding:"utf8",timeout:15000});
> 13  |   expect(r.status,r.stdout+r.stderr).toBe(0);
      |                                      ^ Error: Traceback (most recent call last):
  14  |   await expect.poll(()=>page.evaluate(()=>innerWidth)).toBe(width);
  15  |   await expect.poll(()=>page.evaluate(()=>innerHeight)).toBe(height);
  16  | }
  17  | const uuid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
  18  | const studio = JSON.parse(readFileSync("../shared/fixtures/studio-v1.json", "utf8"));
  19  | const helpText = timelineHelpContent(readFileSync("../docs/TIMELINE_HILFE.md", "utf8"));
  20  | const flat = (s: string) => s.replace(/\*\*|^### |^- /gm, "").replace(/\s+/g, " ").trim();
  21  | 
  22  | test("author-supplied help supports Windows and Unix line endings without exposing task instructions", () => {
  23  |   const markdown = "# Auftrag\n\n## Hilfetext für die Oberfläche\n\n### Hilfe\n\nEin verständlicher Absatz.\n\n## Fertigstellung\n\nEntwicklerauftrag.";
  24  |   for (const ending of ["\n", "\r\n", "\r"]) expect(timelineHelpContent(markdown.replace(/\n/g, ending))).toBe("### Hilfe\n\nEin verständlicher Absatz.");
  25  |   expect(timelineHelpContent("# Unvollständig")).toBe("");
  26  |   expect(helpText).toContain("Alle diese Werkzeuge funktionieren auch ohne GEORGE");
  27  | });
  28  | 
  29  | test("friendly times preserve zero, bounded ranges, open upper bounds and missing data", () => {
  30  |   expect(durationText(187)).toBe("3 Min. 07 Sek."); expect(clock(187)).toBe("3:07");
  31  |   expect(durationText(0)).toBe("0 Min. 00 Sek."); expect(clock(0)).toBe("0:00");
  32  |   for (const value of [undefined, null, NaN, -1, Infinity]) { expect(durationText(value)).toBe("nicht verfügbar"); expect(clock(value)).toBe("—"); }
  33  |   expect(estimateSeconds(undefined)).toBeNull();
  34  |   const bounded = spanText({ low: 129, estimate: 187, high: 222 });
  35  |   expect(bounded).toContain("2 Min. 09 Sek. bis 3 Min. 42 Sek.");
  36  |   const open = spanText({ low: 129, estimate: 187, high: null });
  37  |   expect(open).toContain("Bei kurzer Ausführung rechnet STROMSCRIPT mit 2 Min. 09 Sek.");
  38  |   expect(open).toContain("Wie lang die Aufnahme höchstens dauert, lässt sich noch nicht abschätzen.");
  39  |   expect(spanText(undefined)).toContain("Eine geschätzte Dauer liegt nicht vor.");
  40  |   expect(spanText(undefined)).not.toContain("0 Min.");
  41  |   expect(spanText({ low: 0, estimate: 0, high: 0 })).not.toContain("nicht vor");
  42  |   const position = spanText({ low: 129, estimate: 187, high: null }, "position");
  43  |   expect(position).toContain("Geschätzte Position: 3 Min. 07 Sek.");
  44  |   expect(position).not.toContain("Geschätzte Dauer");
  45  |   const scenes = [{ id: "pre", implicit: true }, ...Array.from({ length: 100 }, (_, i) => ({ id: String(i + 1), implicit: false }))];
  46  |   const labels = sceneLabels(scenes, {});
  47  |   expect(labels.get("pre")).toBe("Vor der ersten Szene"); expect(labels.get("1")).toBe("01. Szene ohne Titel");
  48  |   expect(labels.get("9")).toBe("09. Szene ohne Titel"); expect(labels.get("10")).toBe("10. Szene ohne Titel"); expect(labels.get("100")).toBe("100. Szene ohne Titel");
  49  | });
  50  | 
  51  | test("Story Room opens directly in visible keyboard order; complete local help and preferences preserve writing", async ({ page, nativeApp }, info) => {
  52  |   await page.addInitScript(() => { localStorage.setItem("stromscript-workshop-open", "true"); localStorage.setItem("stromscript-status-display", "[]"); });
  53  |   await page.goto("./"); await expect(page.locator("#status")).toHaveText("Lokal bereit"); await windowSize(page,1600,1000);
  54  |   await page.locator("#file").setInputFiles({ name: "STORY-ROOM-PROBE.stromscript", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(studio)) });
  55  |   await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  56  |   await page.locator("#profile").selectOption("classic"); await page.locator("#zoom").selectOption("150");
  57  |   await page.locator(".tiptap p[data-kind='3']").first().click(); await page.keyboard.press("End"); await page.keyboard.type(" STORYROOMTEST");
  58  |   await page.keyboard.press("Shift+ArrowLeft"); await page.keyboard.press("Shift+ArrowLeft");
  59  |   const selection = await page.evaluate(() => getSelection()?.toString()), manuscript = await page.locator(".tiptap").innerText();
  60  |   const geometry = await page.locator("#paper").evaluate(el => ({ transform: getComputedStyle(el).transform, top: document.querySelector("main")!.scrollTop }));
  61  |   const nav = page.locator("#workshop nav button");
  62  |   expect(await nav.allTextContents()).toEqual(["Skript", "Story Forge", "Rollen und Besetzung", "Casting und Bewerber", "Sprecherkoordination", "Castingtexte", "Unterlagen und Berichte"]);
  63  |   expect(await nav.evaluateAll(els => els.map(el => el.id))).toEqual([0, 6, 1, 2, 3, 4, 5].map(n => `workshop-section-${n}`));
  64  |   await page.locator("#workshop-section-0").focus(); await page.keyboard.press("ArrowDown"); await expect(page.locator("#workshop-section-6")).toBeFocused(); await page.keyboard.press("Enter");
  65  |   await expect(page.locator(".scene-timeline")).toHaveAttribute("data-state", "ready");
  66  |   const help = page.getByRole("button", { name: "? Hilfe", exact: true }), panel = page.getByRole("region", { name: "Hilfe zur Timeline in Story Forge", exact: true });
  67  |   await expect(help).toHaveAttribute("aria-expanded", "false"); await expect(panel).toBeHidden();
  68  |   await expect(page.locator(".timeline-total")).toHaveText(/Geschätzte Spielzeit · \d+ Min\. \d{2} Sek\./);
  69  |   await expect(page.locator(".timeline-status")).toBeEmpty();
  70  |   await expect(page.getByLabel("Modell-Zeitbasis")).toBeHidden(); await expect(page.getByLabel("Zielspielzeit in Minuten")).toBeHidden();
  71  |   await expect(page.locator(".narrative-settings")).toBeHidden();
  72  |   await expect(page.locator(".timeline-table button").first()).toContainText("01.");
  73  |   await expect(page.locator(".timeline-table")).not.toContainText("offen");
  74  |   expect(await page.locator(".timeline-table td[title],.timeline-table td[aria-label]").count()).toBe(0);
  75  |   const saveShot = async (label: string) => {
  76  |     if (!process.env.STROM_STORY_ROOM_SHOTS) return;
  77  |     mkdirSync(process.env.STROM_STORY_ROOM_SHOTS, { recursive: true });
  78  |     await page.evaluate(() => document.fonts.ready);
  79  |     await page.screenshot({ path: join(process.env.STROM_STORY_ROOM_SHOTS, `Story-Room-${label}-${nativeApp ? "Windows" : info.project.name}.png`) });
  80  |   };
  81  |   await saveShot("Ohne-Modell-Breit");
  82  |   const bars = await page.locator(".timeline-bars").innerHTML();
  83  |   await help.focus(); await page.keyboard.press("Enter"); await expect(help).toHaveAttribute("aria-expanded", "true");
  84  |   expect(flat(await panel.innerText())).toBe(flat(helpText));
  85  |   await expect(panel.getByRole("heading")).toHaveCount(7); await expect(panel).not.toContainText("Codex B");
  86  |   await saveShot("Hilfe");
  87  |   await help.press("Space"); await expect(help).toHaveAttribute("aria-expanded", "false"); await expect(panel).toBeHidden();
  88  |   expect(await page.locator(".timeline-bars").innerHTML()).toBe(bars);
  89  |   await page.getByLabel("Erzählmodell", { exact: true }).selectOption("three-act");
  90  |   await expect(page.getByLabel("Modell-Zeitbasis")).toBeVisible(); await expect(page.getByLabel("Zielspielzeit in Minuten")).toBeHidden();
  91  |   await expect(page.locator(".narrative-settings")).not.toHaveAttribute("open");
  92  |   await expect(page.locator(".narrative-orientation")).toHaveText("Orientierung");
  93  |   await saveShot("Mit-Modell-Breit");
  94  |   await windowSize(page,420,800); await page.waitForTimeout(700);
  95  |   expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  96  |   const chart = await page.locator(".timeline-chart-scroll").boundingBox();
  97  |   console.log("NARROW_INITIAL", JSON.stringify({chart, viewport: await page.evaluate(()=>({width:innerWidth,height:innerHeight})),content: await page.locator("#workshop-content").evaluate(el=>({height:el.clientHeight,scrollHeight:el.scrollHeight,scrollTop:el.scrollTop,overflow:getComputedStyle(el).overflowY}))}));
  98  |   await saveShot("Mit-Modell-Schmal-Anfang");
  99  |   // PR43 intentionally puts the larger portraits above the chart on narrow
  100 |   // windows. Test actual access through the outer work-area scroll, not the
  101 |   // obsolete requirement that 200 chart pixels start above absolute y=790.
  102 |   const area = page.locator("#workshop-content");
  103 |   for (let i=0;i<8;i++) {
  104 |     const visible = await page.locator(".timeline-chart-scroll").evaluate(el=>{
  105 |       const r=el.getBoundingClientRect(),a=document.querySelector("#workshop-content")!.getBoundingClientRect();
  106 |       return r.top>=a.top && r.bottom<=a.bottom;
  107 |     });
  108 |     if(visible) break;
  109 |     const a=(await area.boundingBox())!,before=await area.evaluate(el=>el.scrollTop);
  110 |     await page.mouse.move(a.x+a.width/2,a.y+a.height/2);await page.mouse.wheel(0,160);
  111 |     await expect.poll(()=>area.evaluate(el=>el.scrollTop)).not.toBe(before);
  112 |   }
  113 |   await expect(page.locator(".timeline-chart-scroll")).toBeInViewport({ratio:1});
```