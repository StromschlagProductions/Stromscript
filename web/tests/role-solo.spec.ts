import { test, expect, nativeHostFor } from "./helpers/platform-test";
import type { Page, TestInfo } from "@playwright/test";
import { writeFileSync, existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

/* I26 – Rollen-Solo und -Mute in der Skriptansicht (Teil B, 19.12.2026).
   Ausschließlich synthetische Daten. Echte PDFs prüft ci/role-solo/check-excerpt.py. */
const uuid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const DARIUS = uuid(1), MARA = uuid(2), ERZ = uuid(3);
const channel = (id: string) => `role:${id}`;
function soloDocument(scenes = 4) {
  const blocks: object[] = [];
  let n = 1000;
  const b = (kind: number, text: string, role?: string) => blocks.push({ id: uuid(++n), kind, runs: [[text, false, false]], ...(role ? { role } : {}) });
  for (let s = 1; s <= scenes; s++) {
    b(0, `INT. PRÜFRAUM ${s} – NACHT`);
    b(5, `Atmo: Brummen im Prüfraum ${s}.`);
    if (s !== 3) { b(2, "ERZÄHLER", ERZ); b(3, `Der Erzähler eröffnet Szene ${s}.`); }
    b(2, "MARA", MARA); b(3, `Mara fragt in Szene ${s}, ob alles bereit ist.`);
    b(6, `SFX: Ein Signalton in Szene ${s}.`);
    if (s !== 2) { b(2, "DARIUS", DARIUS); b(4, "leise"); b(3, `Darius antwortet in Szene ${s} mit einem längeren Satz, der über mehr als eine Zeile laufen soll.`); }
    b(1, `Handlung zwischen den Takes in Szene ${s}.`);
    b(2, "MARA", MARA); b(3, `Mara schließt Szene ${s} ab.`);
    b(7, `Musik: Übergang nach Szene ${s}.`);
  }
  return { format: "stromscript", version: 1, blocks, speakers: { [DARIUS]: "Stimme Eins", [MARA]: "Stimme Zwei", [ERZ]: "Stimme Drei" } };
}
// Manche lokale Chromium-Fassungen melden Blob-Downloads ohne Namen; CI prüft ihn.
const names = process.env.STROM_IGNORE_DOWNLOAD_NAMES !== "1";
const shots = () => process.env.STROM_SOLO_SHOTS ?? "";
async function shot(page: Page, name: string) {
  if (!shots()) return;
  mkdirSync(shots(), { recursive: true });
  await page.screenshot({ path: join(shots(), `${name}.png`) });
}
async function start(page: Page, document: object, name: string) {
  await page.addInitScript(() => {
    if (sessionStorage.getItem("role-solo-started")) return;
    sessionStorage.setItem("role-solo-started", "1");
    localStorage.setItem("stromscript-workshop-open", "true");
    localStorage.removeItem("stromscript-solo-cue");
    localStorage.setItem("stromscript-side-view", "scenes");
  });
  await page.goto("./"); await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.locator("#file").setInputFiles({ name: `${name}.stromscript`, mimeType: "application/json", buffer: Buffer.from(JSON.stringify(document)) });
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert", { timeout: 20000 });
  await expect(page.locator("#paper")).toHaveAttribute("data-pagination", "ready");
}
const paragraph = (page: Page, text: string) => page.locator("#paper .tiptap p").filter({ hasText: text });
const row = (page: Page, key: string) => page.locator(`#roles-panel .solo-row[data-channel="${key}"]`);
async function settled(page: Page) {
  await expect(page.locator("#paper")).toHaveAttribute("data-pagination", "ready");
  await page.waitForTimeout(150);
  await expect(page.locator("#paper")).toHaveAttribute("data-pagination", "ready");
}
function check(info: TestInfo, pdf: string, expectation: object) {
  const spec = info.outputPath(`expect-${Math.random().toString(36).slice(2)}.json`);
  writeFileSync(spec, JSON.stringify(expectation));
  const run = spawnSync(process.env.PYTHON ?? "python", ["../ci/role-solo/check-excerpt.py", pdf, spec, shots()], { encoding: "utf8" });
  expect(run.status, run.stdout + run.stderr).toBe(0);
  return JSON.parse(run.stdout) as { pages: number };
}
async function exportPdf(page: Page, info: TestInfo, name: string, choice?: "Komplettes Skript" | "Nur die gefilterte Ansicht") {
  const target = info.outputPath(name);
  const native = nativeHostFor(page);
  let filename: string | undefined;
  if (native) native.dialogs([target]);
  const pending = native ? undefined : page.waitForEvent("download");
  await page.locator("#pdf").click();
  if (choice) {
    const dialog = page.locator("#solo-pdf-dialog");
    await expect(dialog).toBeVisible();
    await page.screenshot({ path: info.outputPath(`${name}-rueckfrage.png`) });
    await dialog.getByRole("button", { name: choice, exact: true }).click();
  } else await expect(page.locator("#solo-pdf-dialog")).toHaveCount(0);
  if (native) await expect.poll(() => existsSync(target), { timeout: 30000 }).toBe(true);
  else {
    const download = await pending!;
    filename = download.suggestedFilename();
    await download.saveAs(target);
  }
  return { target, filename };
}

test("I26: Reiter Rollen als Kanalliste mit Kennzahlen; Figur-Symbol öffnet ihn, Besetzung bleibt erreichbar", async ({ page }) => {
  await start(page, soloDocument(), "SOLOPROBE");
  await expect(page.locator(".side-tabs button")).toHaveText(["Szenen", "Ideenpool", "Rollen"]);
  await page.locator("#casting").click();
  await expect(page.locator("#side-tab-roles")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#roles-panel")).toBeVisible();
  await expect(page.locator("#roles-panel .solo-name")).toHaveText(["ERZÄHLER", "MARA", "DARIUS", "ATMO", "SFX", "MUSIK"]);
  // DARIUS: 3 Takes in 3 Szenen, je 17 Wörter Dialog → 51 Wörter / 122 pro Minute ≈ 0:25.
  await expect(row(page, channel(DARIUS)).locator(".solo-metrics")).toHaveText("≈ 0:25 · 3 Takes · 3 Szenen");
  await expect(row(page, channel(MARA)).locator(".solo-metrics")).toContainText("8 Takes · 4 Szenen");
  await expect(row(page, channel(DARIUS)).locator(".solo-metrics")).toHaveAttribute("title", /Schätzung.*hoerspieltempo\/1/);
  await expect(row(page, "sfx").locator(".solo-metrics")).toHaveText("4 Einträge · 4 Szenen");
  for (const key of [channel(DARIUS), "atmo"]) {
    await expect(row(page, key).getByRole("button", { name: /^Solo / })).toHaveAttribute("aria-pressed", "false");
    await expect(row(page, key).getByRole("button", { name: /^Mute / })).toHaveAttribute("aria-pressed", "false");
  }
  // Keine Regler oder Farbwähler: nur S und M je Kanal.
  await expect(page.locator("#roles-panel input[type=range], #roles-panel input[type=color]")).toHaveCount(0);
  await expect(page.locator("#roles-panel .solo-row button")).toHaveCount(12);
  await shot(page, "rollen-reiter");
  // Die Besetzung selbst bleibt unverändert erreichbar.
  await page.locator("#solo-open-casting").click();
  await expect(page.locator(".management-dialog")).toBeVisible();
  await expect(page.locator(".management-dialog h2")).toHaveText("Rollen, Casting & Koordination");
});

/** Die Stelle bleibt, soweit der kürzere gefilterte Inhalt das Scrollen zulässt
 * (am Anfang oder Ende des Inhalts begrenzt). */
async function samePlace(page: Page, locator: import("@playwright/test").Locator, top: number) {
  const delta = Math.abs((await locator.boundingBox())!.y - top);
  const clamped = await page.locator("main").evaluate(m => m.scrollTop <= 0 || m.scrollTop >= m.scrollHeight - m.clientHeight - 1);
  expect(delta < 3 || clamped, `Abweichung ${delta}px`).toBe(true);
}

test("I26: Solo und Mute wie im Mischpult direkt auf der Skriptseite, Trennzeilen, Hinweis und Alle zeigen", async ({ page }) => {
  await start(page, soloDocument(8), "SOLOPROBE");
  await page.locator("#casting").click();
  const breaksBefore = await page.locator("#paper .page-break").count();
  const zoom = await page.locator("#zoom").inputValue();
  // Cursor in einen Satz von DARIUS (Szene 3) setzen und dessen Bildschirmlage merken.
  const darius3 = paragraph(page, "Darius antwortet in Szene 3");
  await darius3.click();
  await page.waitForTimeout(300);
  // Eine Lage wählen, die auch der kürzere gefilterte Inhalt erreichen kann.
  await darius3.evaluate(e => { const m = document.querySelector("main")!; m.scrollTop += e.getBoundingClientRect().top - m.getBoundingClientRect().top - 250; });
  await page.waitForTimeout(300);
  const topBefore = (await darius3.boundingBox())!.y;
  const mainTop = (await page.locator("main").boundingBox())!.y;
  expect(Math.abs(topBefore - mainTop - 250), "Ausgangslage").toBeLessThan(3);

  await row(page, channel(DARIUS)).getByRole("button", { name: "Solo DARIUS" }).click();
  await row(page, channel(MARA)).getByRole("button", { name: "Solo MARA" }).click();
  // Mute ist während eines Solos ohne Wirkung.
  await row(page, channel(MARA)).getByRole("button", { name: "Mute MARA" }).click();
  await settled(page);
  await expect(page.locator("#solo-bar")).toBeVisible();
  await expect(page.locator("#solo-bar")).toContainText("Solo: DARIUS, MARA");
  await expect(paragraph(page, "Darius antwortet in Szene 1")).toBeVisible();
  await expect(paragraph(page, "Mara schließt Szene 4 ab.")).toBeVisible();
  await expect(paragraph(page, "leise").first()).toBeVisible();
  for (const hidden of ["Der Erzähler eröffnet Szene 1.", "Atmo: Brummen im Prüfraum 1.", "SFX: Ein Signalton in Szene 2.", "Handlung zwischen den Takes in Szene 1.", "Musik: Übergang nach Szene 1."])
    await expect(paragraph(page, hidden)).toBeHidden();
  // Szenenüberschriften als blasse Trennzeile; derselbe Editor, keine Kopie.
  const heading = paragraph(page, "INT. PRÜFRAUM 1 – NACHT");
  await expect(heading).toHaveClass(/solo-divider/);
  expect(Number(await heading.evaluate(e => getComputedStyle(e).opacity))).toBeLessThan(0.6);
  await expect(page.locator("#paper .scene-cast").first()).toBeHidden();
  await expect(page.locator("#zoom")).toHaveValue(zoom);
  await expect(page.locator(".solo-copy, dialog[open]")).toHaveCount(0);
  // Originale Take-Nummern bleiben.
  await expect(paragraph(page, "DARIUS").first()).toHaveAttribute("data-take", "3");
  // Die Seiten folgen dem sichtbaren Inhalt.
  expect(await page.locator("#paper .page-break").count()).toBeLessThanOrEqual(breaksBefore);
  // Der Cursor-Satz bleibt an derselben Bildschirmstelle.
  await samePlace(page, darius3, topBefore);
  await shot(page, "solo-darius-mara");

  // Szene ohne sichtbaren Inhalt fällt weg: Solo nur DARIUS → Szene 2 (ohne Darius) verschwindet.
  await row(page, channel(MARA)).getByRole("button", { name: "Solo MARA" }).click();
  await settled(page);
  await expect(page.locator("#solo-bar")).toContainText("Solo: DARIUS");
  await expect(paragraph(page, "INT. PRÜFRAUM 2 – NACHT")).toBeHidden();
  await expect(paragraph(page, "INT. PRÜFRAUM 3 – NACHT")).toBeVisible();

  // Ohne Solo wirkt Mute: MARA ist noch stumm geschaltet.
  await row(page, channel(DARIUS)).getByRole("button", { name: "Solo DARIUS" }).click();
  await row(page, channel(ERZ)).getByRole("button", { name: "Mute ERZÄHLER" }).click();
  await row(page, "sfx").getByRole("button", { name: "Mute SFX" }).click();
  await settled(page);
  await expect(page.locator("#solo-bar")).toContainText("Ausgeblendet: MARA, ERZÄHLER, SFX");
  await expect(paragraph(page, "Mara fragt in Szene 1")).toBeHidden();
  await expect(paragraph(page, "Der Erzähler eröffnet Szene 1.")).toBeHidden();
  await expect(paragraph(page, "SFX: Ein Signalton in Szene 1.")).toBeHidden();
  await expect(paragraph(page, "Atmo: Brummen im Prüfraum 1.")).toBeVisible();
  await expect(paragraph(page, "Handlung zwischen den Takes in Szene 1.")).toBeVisible();
  await expect(row(page, channel(MARA))).toHaveAttribute("data-state", "silent");
  await shot(page, "mute-mara-erzaehler-sfx");

  // „Alle zeigen“ kehrt an dieselbe Stelle zurück, Cursor im zuletzt bearbeiteten Satz.
  await darius3.click();
  await page.keyboard.press("End");
  await page.keyboard.type(" Nachtrag");
  const edited = paragraph(page, "Nachtrag");
  const topFiltered = (await edited.boundingBox())!.y;
  await page.locator("#solo-bar-show-all").click();
  await settled(page);
  await expect(page.locator("#solo-bar")).toBeHidden();
  await expect(paragraph(page, "Der Erzähler eröffnet Szene 1.")).toBeVisible();
  await expect(heading).not.toHaveClass(/solo-divider/);
  await expect(page.locator("#paper .scene-cast").first()).toBeVisible();
  await samePlace(page, edited, topFiltered);
  expect(await page.evaluate(() => {
    const s = getSelection(); return s?.anchorNode?.parentElement?.closest("p")?.textContent ?? "";
  })).toContain("Nachtrag");
  await expect(row(page, channel(MARA)).getByRole("button", { name: "Mute MARA" })).toHaveAttribute("aria-pressed", "false");
});

test("I26: gefiltert nur vorhandene Zeilen bearbeiten, Rückgängig wie immer, Zustand nicht in der Projektdatei", async ({ page }) => {
  await start(page, soloDocument(), "SOLOPROBE");
  await page.locator("#casting").click();
  const count = () => page.locator("#paper .tiptap > p").count();
  const total = await count();
  await row(page, channel(DARIUS)).getByRole("button", { name: "Solo DARIUS" }).click();
  await settled(page);
  const line = paragraph(page, "Darius antwortet in Szene 1");
  await line.click();
  await page.keyboard.press("End");
  await page.keyboard.type(" Ergänzt");
  await expect(line).toContainText("Ergänzt");
  // Neue Elemente anlegen ist gefiltert gesperrt – nichts landet unsichtbar.
  const direction = paragraph(page, "leise").first();
  await direction.click();
  await page.keyboard.press("End");
  await page.keyboard.press("Enter");
  await page.keyboard.press("Home");
  await page.keyboard.press("Backspace");
  await page.keyboard.press("Control+3");
  expect(await count()).toBe(total);
  await expect(page.locator("#solo-bar .solo-bar-note")).toBeVisible();
  await expect(page.locator("#solo-bar .solo-bar-note")).toHaveText("Gefiltert nur vorhandene Zeilen bearbeiten");
  // Rückgängig wie immer.
  await page.keyboard.press("Control+z");
  await expect(line).not.toContainText("Ergänzt");
  await page.keyboard.press("Control+Shift+z");
  await expect(line).toContainText("Ergänzt");
  // Der Solo-/Mute-Zustand liegt nur im Speicher der Sitzung, nie im Dokument.
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert", { timeout: 20000 });
  // Nur für die laufende Sitzung: nach dem Neuladen ist alles sichtbar.
  await page.reload();
  await expect(page.locator("#status")).toHaveText(/Lokal/);
  await expect(page.locator("#paper")).toHaveAttribute("data-pagination", "ready");
  await expect(page.locator("#solo-bar")).toBeHidden();
  await expect(paragraph(page, "Der Erzähler eröffnet Szene 1.")).toBeVisible();
  await expect(paragraph(page, "Darius antwortet in Szene 1")).toContainText("Ergänzt");
  // Nach der Sperre ist normales Schreiben ohne Filter wieder vollständig möglich.
  await paragraph(page, "Mara schließt Szene 1 ab.").click();
  await page.keyboard.press("End");
  await page.keyboard.press("Enter");
  expect(await count()).toBe(total + 1);
});

test("I26: optional mit Stichwort – blasse Antwortzeile, Voreinstellung aus, je Gerät gemerkt", async ({ page }) => {
  await start(page, soloDocument(), "SOLOPROBE");
  await page.locator("#casting").click();
  await expect(page.locator("#solo-cue")).not.toBeChecked();
  await row(page, channel(DARIUS)).getByRole("button", { name: "Solo DARIUS" }).click();
  await settled(page);
  await expect(paragraph(page, "Mara fragt in Szene 1")).toBeHidden();
  await page.locator("#solo-cue").check();
  await settled(page);
  // Vor DARIUS in Szene 1 steht MARA mit ihrer letzten Zeile blass.
  await expect(paragraph(page, "Mara fragt in Szene 1")).toBeVisible();
  await expect(paragraph(page, "Mara fragt in Szene 1")).toHaveClass(/solo-cue/);
  expect(Number(await paragraph(page, "Mara fragt in Szene 1").evaluate(e => getComputedStyle(e).opacity))).toBeLessThan(0.6);
  await expect(paragraph(page, "Mara schließt Szene 1 ab.")).toBeHidden();
  await expect(page.locator("#solo-bar")).toContainText("mit Stichwort");
  await shot(page, "solo-mit-stichwort");
  expect(await page.evaluate(() => localStorage.getItem("stromscript-solo-cue"))).toBe("true");
  await page.reload();
  await expect(page.locator("#status")).toHaveText(/Lokal/);
  await page.locator("#casting").click();
  await expect(page.locator("#solo-cue")).toBeChecked();
});

test("I26: PDF – ohne Filter unverändert; mit Filter Rückfrage, Auszug mit Vermerk und originalen Nummern", async ({ page }, info) => {
  test.setTimeout(180000);
  await start(page, soloDocument(8), "SOLOPROBE");
  const plain = await exportPdf(page, info, "normal.pdf");
  if (names && plain.filename !== undefined) expect(plain.filename).toBe("SOLOPROBE.pdf");
  const full = check(info, plain.target, { label: null, present: ["Der Erzähler eröffnet Szene 1.", "BESETZUNG:"] });

  await page.locator("#casting").click();
  await row(page, channel(DARIUS)).getByRole("button", { name: "Solo DARIUS" }).click();
  await row(page, channel(MARA)).getByRole("button", { name: "Solo MARA" }).click();
  await settled(page);
  // Voreinstellung der Rückfrage: komplettes Skript.
  await page.locator("#pdf").click();
  await expect(page.locator("#solo-pdf-dialog")).toBeVisible();
  await expect(page.locator("#solo-pdf-dialog").getByRole("button", { name: "Komplettes Skript" })).toBeFocused();
  await page.locator("#solo-pdf-dialog").getByRole("button", { name: "Abbrechen" }).click();
  await expect(page.locator("#solo-pdf-dialog")).toHaveCount(0);

  const complete = await exportPdf(page, info, "komplett.pdf", "Komplettes Skript");
  if (names && complete.filename !== undefined) expect(complete.filename).toBe("SOLOPROBE.pdf");
  check(info, complete.target, { label: null, pages: full.pages, present: ["Der Erzähler eröffnet Szene 1."] });

  const excerpt = await exportPdf(page, info, "auszug.pdf", "Nur die gefilterte Ansicht");
  if (names && excerpt.filename !== undefined) expect(excerpt.filename).toBe("SOLOPROBE – Auszug.pdf");
  const result = check(info, excerpt.target, {
    label: "Auszug: nur DARIUS, MARA",
    present: ["Darius antwortet in Szene 1", "Mara schließt Szene 8 ab.", "INT. PRÜFRAUM 2 – NACHT"],
    absent: ["Der Erzähler eröffnet", "Atmo: Brummen", "SFX: Ein Signalton", "Musik: Übergang", "Handlung zwischen", "BESETZUNG:"],
    // Originale Take-Nummern: Szene 1 hat ERZÄHLER (1), MARA (2), DARIUS (3), MARA (4).
    numbers: [["Mara fragt in Szene 1", 2], ["Darius antwortet in Szene 1", 3]],
  });
  expect(result.pages).toBeLessThan(full.pages);

  // Geräusch-/Musikliste: Solo auf Atmo, SFX, Musik.
  await row(page, channel(DARIUS)).getByRole("button", { name: "Solo DARIUS" }).click();
  await row(page, channel(MARA)).getByRole("button", { name: "Solo MARA" }).click();
  for (const key of ["atmo", "sfx", "musik"]) await row(page, key).locator(".solo-s").click();
  await settled(page);
  const sounds = await exportPdf(page, info, "geraeusche.pdf", "Nur die gefilterte Ansicht");
  check(info, sounds.target, { label: "Auszug: nur ATMO, SFX, MUSIK", present: ["Atmo: Brummen im Prüfraum 1.", "SFX: Ein Signalton in Szene 8.", "Musik: Übergang nach Szene 4."], absent: ["Mara fragt", "Darius antwortet", "Der Erzähler"] });

  // Reines Dialogskript: Mute auf alle drei.
  for (const key of ["atmo", "sfx", "musik"]) { await row(page, key).locator(".solo-s").click(); await row(page, key).locator(".solo-m").click(); }
  await settled(page);
  const dialogue = await exportPdf(page, info, "dialog.pdf", "Nur die gefilterte Ansicht");
  check(info, dialogue.target, { label: "Auszug: ohne ATMO, SFX, MUSIK", present: ["Der Erzähler eröffnet Szene 1.", "Mara fragt in Szene 1", "Handlung zwischen den Takes in Szene 1."], absent: ["Atmo: Brummen", "SFX: Ein Signalton", "Musik: Übergang"] });
});
