import { selectLayoutProfile } from "./helpers/menus";

import {showForge} from './helpers/forge-ui';
import { test, expect, nativeHostFor } from "./helpers/platform-test";
import { readFileSync, mkdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { clock, durationText, estimateSeconds, sceneLabels, spanText } from "../src/timeline/format";
import { timelineHelpContent } from "../src/timeline/help-content";

async function windowSize(page: import("@playwright/test").Page, width: number, height: number) {
  const native = nativeHostFor(page);
  if (!native) { await page.setViewportSize({width,height}); return; }
  width = Math.max(900,width);
  const r = spawnSync("python",["tests/helpers/navigation-window.py",String(native.pid),"resize",String(width),String(height)],{encoding:"utf8",timeout:15000});
  expect(r.status,r.stdout+r.stderr).toBe(0);
  await expect.poll(()=>page.evaluate(()=>innerWidth)).toBe(width);
  await expect.poll(()=>page.evaluate(()=>innerHeight)).toBe(height);
}
const uuid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const studio = JSON.parse(readFileSync("../shared/fixtures/studio-v1.json", "utf8"));
const helpText = timelineHelpContent(readFileSync("../docs/TIMELINE_HILFE.md", "utf8"));
const flat = (s: string) => s.replace(/\*\*|^### |^- /gm, "").replace(/\s+/g, " ").trim();

test("author-supplied help supports Windows and Unix line endings without exposing task instructions", () => {
  const markdown = "# Auftrag\n\n## Hilfetext für die Oberfläche\n\n### Hilfe\n\nEin verständlicher Absatz.\n\n## Fertigstellung\n\nEntwicklerauftrag.";
  for (const ending of ["\n", "\r\n", "\r"]) expect(timelineHelpContent(markdown.replace(/\n/g, ending))).toBe("### Hilfe\n\nEin verständlicher Absatz.");
  expect(timelineHelpContent("# Unvollständig")).toBe("");
  expect(helpText).toContain("Alle diese Werkzeuge funktionieren auch ohne GEORGE");
});

test("friendly times preserve zero, bounded ranges, open upper bounds and missing data", () => {
  expect(durationText(187)).toBe("3 Min. 07 Sek."); expect(clock(187)).toBe("3:07");
  expect(durationText(0)).toBe("0 Min. 00 Sek."); expect(clock(0)).toBe("0:00");
  for (const value of [undefined, null, NaN, -1, Infinity]) { expect(durationText(value)).toBe("nicht verfügbar"); expect(clock(value)).toBe("—"); }
  expect(estimateSeconds(undefined)).toBeNull();
  const bounded = spanText({ low: 129, estimate: 187, high: 222 });
  expect(bounded).toContain("2 Min. 09 Sek. bis 3 Min. 42 Sek.");
  const open = spanText({ low: 129, estimate: 187, high: null });
  expect(open).toContain("Bei kurzer Ausführung rechnet STROMSCRIPT mit 2 Min. 09 Sek.");
  expect(open).toContain("Wie lang die Aufnahme höchstens dauert, lässt sich noch nicht abschätzen.");
  expect(spanText(undefined)).toContain("Eine geschätzte Dauer liegt nicht vor.");
  expect(spanText(undefined)).not.toContain("0 Min.");
  expect(spanText({ low: 0, estimate: 0, high: 0 })).not.toContain("nicht vor");
  const position = spanText({ low: 129, estimate: 187, high: null }, "position");
  expect(position).toContain("Geschätzte Position: 3 Min. 07 Sek.");
  expect(position).not.toContain("Geschätzte Dauer");
  const scenes = [{ id: "pre", implicit: true }, ...Array.from({ length: 100 }, (_, i) => ({ id: String(i + 1), implicit: false }))];
  const labels = sceneLabels(scenes, {});
  expect(labels.get("pre")).toBe("Vor der ersten Szene"); expect(labels.get("1")).toBe("01. Szene ohne Titel");
  expect(labels.get("9")).toBe("09. Szene ohne Titel"); expect(labels.get("10")).toBe("10. Szene ohne Titel"); expect(labels.get("100")).toBe("100. Szene ohne Titel");
});

test("Story Room opens directly in visible keyboard order; complete local help and preferences preserve writing", async ({ page, nativeApp }, info) => {
  await page.addInitScript(() => { localStorage.setItem("stromscript-workshop-open", "true"); localStorage.setItem("stromscript-status-display", "[]"); });
  await page.goto("./"); await expect(page.locator("#status")).toHaveText("Lokal bereit"); await windowSize(page,1600,1000);
  await page.locator("#file").setInputFiles({ name: "STORY-ROOM-PROBE.stromscript", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(studio)) });
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  await selectLayoutProfile(page, "classic"); await page.locator("#zoom").selectOption("150");
  await page.locator(".tiptap p[data-kind='3']").first().click(); await page.keyboard.press("End"); await page.keyboard.type(" STORYROOMTEST");
  await page.keyboard.press("Shift+ArrowLeft"); await page.keyboard.press("Shift+ArrowLeft");
  // The browser reports a keyboard selection asynchronously; the author's
  // selection is the one the editor has taken over before the area changes.
  await expect.poll(() => page.locator(".tiptap").evaluate((el: any) => { const { from, to } = el.editor.state.selection; return el.editor.state.doc.textBetween(from, to); })).toBe("ST");
  const selection = await page.evaluate(() => getSelection()?.toString()), manuscript = await page.locator(".tiptap").innerText();
  const geometry = await page.locator("#paper").evaluate(el => ({ transform: getComputedStyle(el).transform, top: document.querySelector("main")!.scrollTop }));
  const nav = page.locator("#workshop nav button");
  expect(await nav.allTextContents()).toEqual(["Idea Lab", "Skript", "Story Forge", "Rollen & Besetzung", "Castingtexte", "Unterlagen & Berichte"]);
  expect(await nav.evaluateAll(els => els.map(el => el.id))).toEqual([7, 0, 6, 1, 4, 5].map(n => `workshop-section-${n}`));
  await page.locator("#workshop-section-0").focus(); await page.keyboard.press("ArrowDown"); await expect(page.locator("#workshop-section-6")).toBeFocused(); await page.keyboard.press("Enter");await page.locator(".forge-compact-toggle").click();
  await expect(page.locator(".scene-timeline")).toHaveAttribute("data-state", "ready");
  const help = page.getByRole("button", { name: "? Hilfe", exact: true }), panel = page.getByRole("region", { name: "Hilfe zur Timeline in Story Forge", exact: true });
  await expect(help).toHaveAttribute("aria-expanded", "false"); await expect(panel).toBeHidden();
  await expect(page.locator(".timeline-total")).toHaveText(/Geschätzte Spielzeit · \d+ Min\. \d{2} Sek\./);
  await expect(page.locator(".timeline-status")).toBeEmpty();
  await expect(page.getByLabel("Modell-Zeitbasis")).toBeHidden(); await expect(page.getByLabel("Zielspielzeit in Minuten")).toBeHidden();
  await expect(page.locator(".narrative-settings")).toBeHidden();
  await expect(page.locator(".timeline-table button").first()).toContainText("01.");
  await expect(page.locator(".timeline-table")).not.toContainText("offen");
  expect(await page.locator(".timeline-table td[title],.timeline-table td[aria-label]").count()).toBe(0);
  const saveShot = async (label: string) => {
    if (!process.env.STROM_STORY_ROOM_SHOTS) return;
    mkdirSync(process.env.STROM_STORY_ROOM_SHOTS, { recursive: true });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: join(process.env.STROM_STORY_ROOM_SHOTS, `Story-Room-${label}-${nativeApp ? "Windows" : info.project.name}.png`) });
  };
  await saveShot("Ohne-Modell-Breit");
  const bars = await page.locator(".timeline-bars").innerHTML();
  await help.focus(); await page.keyboard.press("Enter"); await expect(help).toHaveAttribute("aria-expanded", "true");
  expect(flat(await panel.innerText())).toBe(flat(helpText));
  await expect(panel.getByRole("heading")).toHaveCount(8); /* + "Wie plane ich mit meinen Gedanken?" (19.12.2026) */ await expect(panel).not.toContainText("Codex B");
  await saveShot("Hilfe");
  await help.press("Space"); await expect(help).toHaveAttribute("aria-expanded", "false"); await expect(panel).toBeHidden();
  expect(await page.locator(".timeline-bars").innerHTML()).toBe(bars);
  await page.getByLabel("Erzählmodell", { exact: true }).selectOption("three-act");
  await expect(page.getByLabel("Modell-Zeitbasis")).toBeVisible(); await expect(page.getByLabel("Zielspielzeit in Minuten")).toBeHidden();
  await expect(page.locator(".narrative-settings")).not.toHaveAttribute("open");
  await expect(page.locator(".narrative-orientation")).toHaveText("Orientierung");
  await saveShot("Mit-Modell-Breit");
  await windowSize(page,420,800); await page.waitForTimeout(700);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const chart = await page.locator(".timeline-chart-scroll").boundingBox();
  console.log("NARROW_INITIAL", JSON.stringify({chart, viewport: await page.evaluate(()=>({width:innerWidth,height:innerHeight})),content: await page.locator("#workshop-content").evaluate(el=>({height:el.clientHeight,scrollHeight:el.scrollHeight,scrollTop:el.scrollTop,overflow:getComputedStyle(el).overflowY}))}));
  await saveShot("Mit-Modell-Schmal-Anfang");
  // PR43 intentionally puts the larger portraits above the chart on narrow
  // windows. Test actual access through the outer work-area scroll, not the
  // obsolete requirement that 200 chart pixels start above absolute y=790.
  const area = page.locator("#workshop-content");
  for (let i=0;i<8;i++) {
    const visible = await page.locator(".timeline-chart-scroll").evaluate(el=>{
      const r=el.getBoundingClientRect(),a=document.querySelector("#workshop-content")!.getBoundingClientRect();
      return r.top>=a.top && r.bottom<=a.bottom;
    });
    if(visible) break;
    const a=(await area.boundingBox())!,before=await area.evaluate(el=>el.scrollTop);
    await page.mouse.move(a.x+a.width/2,a.y+a.height/2);await page.mouse.wheel(0,160);
    await expect.poll(()=>area.evaluate(el=>el.scrollTop)).not.toBe(before);
  }
  await expect(page.locator(".timeline-chart-scroll")).toBeInViewport({ratio:1});
  expect(await page.locator(".timeline-chart-scroll").evaluate(el=>({horizontal:el.scrollWidth-el.clientWidth,overflow:getComputedStyle(el).overflowY}))).toEqual({horizontal:0,overflow:"visible"});
  await page.locator(".timeline-bar").first().focus();await page.keyboard.press("Enter");
  await expect(page.locator(".timeline-detail")).not.toBeEmpty();
  await saveShot("Mit-Modell-Schmal");
  await page.getByLabel("Erzählmodell", { exact: true }).selectOption("none");
  await saveShot("Ohne-Modell-Schmal");
  await page.getByLabel("Erzählmodell", { exact: true }).selectOption("three-act");
  await page.getByLabel("Modell-Zeitbasis").selectOption("target"); await expect(page.getByLabel("Zielspielzeit in Minuten")).toBeVisible();
  await page.getByLabel("Zielspielzeit in Minuten").fill("2"); await page.getByLabel("Zielspielzeit in Minuten").press("Tab");
  await page.getByText("Modelloptionen und Details", { exact: true }).click(); await page.getByLabel("Schema einblenden").uncheck();
  if (await page.locator("#workshop-toggle").getAttribute("aria-expanded") !== "true") await page.locator("#workshop-toggle").click();
  await page.locator("#workshop-section-0").click(); expect(await page.locator(".tiptap").innerText()).toBe(manuscript);
  expect(await page.evaluate(() => getSelection()?.toString())).toBe(selection);
  // Width changes may center the sheet horizontally; vertical script scroll and scale are retained.
  expect(await page.locator("#paper").evaluate(el => ({ transform: getComputedStyle(el).transform, top: document.querySelector("main")!.scrollTop }))).toEqual(geometry);
  await page.keyboard.press("Control+z"); await expect(page.locator(".tiptap")).not.toContainText("STORYROOMTEST");
  await page.keyboard.press("Control+Shift+z"); await expect(page.locator(".tiptap")).toContainText("STORYROOMTEST");
  await windowSize(page,1600,1000);
  if (await page.locator("#workshop-toggle").getAttribute("aria-expanded") !== "true") await page.locator("#workshop-toggle").click();
  await showForge(page,true);
  await expect(help).toHaveAttribute("aria-expanded", "false"); await expect(page.locator(".narrative-settings")).not.toHaveAttribute("open");
  await expect(page.getByLabel("Erzählmodell", { exact: true })).toHaveValue("three-act"); await expect(page.getByLabel("Zielspielzeit in Minuten")).toHaveValue("2");
  await expect(page.locator(".narrative-bands")).toBeHidden();
  await page.getByRole("button", { name: "? Hilfe", exact: true }).click();
  await page.reload(); await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await showForge(page,true); await expect(help).toHaveAttribute("aria-expanded", "false");
  await expect(page.getByLabel("Erzählmodell", { exact: true })).toHaveValue("three-act");
});

test("preamble has no number and real scene labels match the script navigator through 100", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("stromscript-workshop-open", "true"));
  await windowSize(page,1600,1000); await page.goto("./"); await expect(page.locator("#status")).toHaveText("Lokal bereit");
  for (const preamble of [false, true]) {
    const blocks: any[] = preamble ? [{ id: uuid(1000), kind: 3, runs: [["Synthetischer Vorspann", false, false]] }] : [];
    for (let i = 1; i <= 100; i++) blocks.push({ id: uuid(i * 2), kind: 0, runs: [[`PRÜFSZENE ${i}`, false, false]] }, { id: uuid(i * 2 + 1), kind: 6, runs: [["Signal [Dauer: 2 s]", false, false]] });
    await page.locator("#workshop-section-0").click();
    await page.locator("#file").setInputFiles({ name: `NUMMERN-${preamble}.stromscript`, mimeType: "application/json", buffer: Buffer.from(JSON.stringify({ format: "stromscript", version: 2, blocks })) });
    await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
    const expected = await page.locator("#scenes button").evaluateAll(els => els.map(el => (el as HTMLElement).dataset.number));
    expect(expected.slice(0, 2)).toEqual(["01", "02"]); expect(expected[99]).toBe("100");
    await showForge(page,true); await expect(page.locator(".scene-timeline")).toHaveAttribute("data-state", "ready");
    const rows = page.locator(".timeline-table button"); await expect(rows).toHaveCount(100 + Number(preamble));
    if (preamble) await expect(rows.first()).toHaveText("Vor der ersten Szene");
    for (const i of [0, 8, 9, 99]) {
      await expect(rows.nth(i + Number(preamble))).toHaveText(`${expected[i]}. PRÜFSZENE ${i + 1}`);
      await expect(page.locator(`.timeline-bar[data-scene-id='${uuid((i + 1) * 2)}']`)).toHaveAttribute("title", new RegExp(`^${expected[i]}\\. PRÜFSZENE ${i + 1} · Geschätzte Dauer:`));
    }
    await page.locator(".forge-scene-times > summary").click();await rows.nth(Number(preamble)).click(); await expect(page.locator(".timeline-detail strong")).toHaveText("01. PRÜFSZENE 1");
  }
});
