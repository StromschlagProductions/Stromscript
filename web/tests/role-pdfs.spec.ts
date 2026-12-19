import { test, expect, nativeHostFor } from "./helpers/platform-test";
import type { Page, TestInfo } from "@playwright/test";
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, readdirSync, statSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { unzipSync } from "fflate";

/* B27 + I25 (Teil A „Textmarker und Sammelausgabe“, 19.12.2026).
   Ausschließlich synthetische Daten. Die echten PDFs prüft ein unabhängiger
   PyMuPDF-Prüfer (ci/role-pdfs/check-marker.py). */
const uuid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const DARIUS = uuid(1), MARA = uuid(2), ERZ = uuid(3);
const block = (n: number, kind: number, text: string, role?: string) => ({ id: uuid(1000 + n), kind, runs: [[text, false, false]], ...(role ? { role } : {}) });
/** Ein Take von DARIUS ist länger als eine Seite und muss umbrechen. */
function markerDocument() {
  const long = Array.from({ length: 150 }, (_, i) => `Kalibrierung Satz ${String(i + 1).padStart(3, "0")}.`).join(" ");
  const blocks = [
    block(1, 0, "INT. PRÜFSTUDIO – NACHT"),
    block(2, 5, "Leiser Wind im Prüfstudio."),
    block(3, 2, "MARA", MARA), block(4, 3, "Mara beginnt mit einer Frage."),
    block(5, 2, "DARIUS", DARIUS), block(6, 4, "atemlos"), block(7, 3, long),
    block(8, 1, "Handlung nach dem Take."),
    block(9, 2, "MARA", MARA), block(10, 3, "Mara antwortet ruhig."),
    block(11, 2, "DARIUS", DARIUS), block(12, 3, "Zweiter Auftritt Darius."),
    block(13, 6, "Ein synthetischer Signalton."),
    block(14, 2, "ERZÄHLER", ERZ), block(15, 3, "Erzähler schließt die Szene."),
  ];
  return { format: "stromscript", version: 1, blocks, speakers: { [DARIUS]: "Stimme Eins", [MARA]: "Stimme Zwei", [ERZ]: "Stimme Eins" } };
}
const expectDarius = {
  marked: ["Kalibrierung Satz 001.", "Kalibrierung Satz 150.", "atemlos", "Zweiter Auftritt Darius.", "(FORTS.)"],
  unmarked: ["Mara beginnt mit einer Frage.", "Handlung nach dem Take.", "Mara antwortet ruhig.", "Erzähler schließt die Szene.", "Ein synthetischer Signalton.", "Leiser Wind im Prüfstudio."],
  regular: ["Kalibrierung Satz 001.", "Zweiter Auftritt Darius."],
  spanning: ["Kalibrierung Satz 001.", "Kalibrierung Satz 150."],
};
const shots = () => process.env.STROM_ROLE_SHOTS ?? "";
function check(info: TestInfo, plain: string, marked: string, expectation: object) {
  const spec = info.outputPath(`expect-${Math.random().toString(36).slice(2)}.json`);
  writeFileSync(spec, JSON.stringify(expectation));
  const run = spawnSync(process.env.PYTHON ?? "python", ["../ci/role-pdfs/check-marker.py", plain, marked, spec, shots()], { encoding: "utf8" });
  expect(run.status, run.stdout + run.stderr).toBe(0);
  console.log("ROLE_PDF", run.stdout.trim());
  return JSON.parse(run.stdout);
}
async function start(page: Page, document: object, name: string) {
  await page.addInitScript(() => {
    if (sessionStorage.getItem("role-pdf-started")) return;
    sessionStorage.setItem("role-pdf-started", "1");
    localStorage.setItem("stromscript-workshop-open", "true");
  });
  await page.goto("./"); await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.locator("#file").setInputFiles({ name: `${name}.stromscript`, mimeType: "application/json", buffer: Buffer.from(JSON.stringify(document)) });
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert", { timeout: 20000 });
}
async function reports(page: Page, type: "Rollen" | "Sprecher") {
  await page.locator("#workshop-section-5").click();
  await page.getByLabel("Bericht", { exact: true }).selectOption(type);
  const panel = page.locator(".role-batch");
  await expect(panel).toBeVisible();
  return panel;
}
async function bytes(download: import("@playwright/test").Download) {
  const parts: Buffer[] = [];
  for await (const part of (await download.createReadStream())!) parts.push(part as Buffer);
  return Buffer.concat(parts);
}

test("B27: Textmarker hinter dem ganzen Take, Schrift und Umbruch unverändert, beide Profile", async ({ page }, info) => {
  test.skip(!!process.env.STROM_TAURI_EXE || !!process.env.STROM_FIT_BUILT, "Direkter Modulaufruf nur am Quellstand; das gebaute Produkt prüfen die folgenden Fälle über die echte Bedienung.");
  await page.goto("./"); await expect(page.locator("#status")).toHaveText(/Lokal/);
  const result = await page.evaluate(async (d) => {
    const { output } = await import("/Stromscript/src/output.ts" as string);
    const b64 = (u: Uint8Array) => { let s = ""; for (const c of u) s += String.fromCharCode(c); return btoa(s); };
    const out: Record<string, any> = {};
    for (const profile of ["classic", "compact"]) {
      const plain = await output(d, profile, undefined, undefined, { fontMetricRounding: "round" });
      const marked = await output(d, profile, undefined, d.blocks[4].role, { fontMetricRounding: "round" });
      out[profile] = { plain: b64(plain.bytes), marked: b64(marked.bytes), plainMarks: plain.marks.length, marks: marked.marks,
        same: JSON.stringify(plain.placements) === JSON.stringify(marked.placements), pages: [plain.pageCount, marked.pageCount] };
    }
    return out;
  }, markerDocument());
  for (const profile of ["classic", "compact"]) {
    const r = result[profile];
    // Gleiche Platzierungen (Schriften, Größen, Positionen) und Seitenzahl; ohne Auswahl keine Fläche.
    expect(r.same).toBe(true); expect(r.pages[0]).toBe(r.pages[1]); expect(r.plainMarks).toBe(0);
    // Drei Flächen: langer Take auf zwei Seiten, zweiter Auftritt auf einer.
    expect(r.marks.length).toBe(3);
    expect(r.marks[1].page).toBe(r.marks[0].page + 1);
    const plain = info.outputPath(`${profile}-normal.pdf`), marked = info.outputPath(`${profile}-DARIUS.pdf`);
    writeFileSync(plain, Buffer.from(r.plain, "base64")); writeFileSync(marked, Buffer.from(r.marked, "base64"));
    const report = check(info, plain, marked, expectDarius);
    expect(report.identicalTextLayout).toBe(true);
    expect(report.spanningPages[1]).toBe(report.spanningPages[0] + 1);
  }
  // Der Streifen reicht von der linken bis zur rechten Take-Nummer (Classic) bzw. bis zum Satzspiegel (Compact).
  const mm = 72 / 25.4;
  expect(result.classic.marks[0].x).toBeLessThan((29.9 - 12) * mm);
  expect(result.classic.marks[0].x + result.classic.marks[0].width).toBeGreaterThan((210 - 29.9 + 3) * mm);
  expect(result.compact.marks[0].x).toBeLessThan((29.9 - 12) * mm);
  expect(result.compact.marks[0].x + result.compact.marks[0].width).toBeGreaterThanOrEqual((210 - 29.9) * mm);
});

test("B27/I25: Einzelausgabe einer Rolle bleibt erhalten und trägt den Textmarker", async ({ page }, info) => {
  await start(page, markerDocument(), "MARKERPROBE");
  await reports(page, "Rollen");
  const row = page.locator("#workshop-content tr").filter({ hasText: "DARIUS" });
  const native = nativeHostFor(page);
  const target = info.outputPath("einzeln-DARIUS.pdf");
  if (native) {
    native.dialogs([target]);
    await row.getByRole("button", { name: "Rollenskript PDF", exact: true }).click();
    await expect.poll(() => existsSync(target), { timeout: 30000 }).toBe(true);
  } else {
    const pending = page.waitForEvent("download");
    await row.getByRole("button", { name: "Rollenskript PDF", exact: true }).click();
    const download = await pending;
    expect(download.suggestedFilename()).toBe("MARKERPROBE – DARIUS.pdf");
    writeFileSync(target, await bytes(download));
  }
  check(info, "-", target, expectDarius);
});

test("I25: Sammelausgabe je Rolle und je Sprecher – Auswahl, Dateinamen, ZIP bzw. Zielordner ohne Überschreiben", async ({ page }, info) => {
  test.setTimeout(180000);
  const document = markerDocument();
  await start(page, document, "KADAITCHA");
  const panel = await reports(page, "Rollen");
  const native = nativeHostFor(page);
  await expect(panel.getByRole("checkbox")).toHaveCount(3);
  await expect(panel.getByText("2 Takes").first()).toBeVisible();
  // Einzelne Rollen wählen.
  await panel.getByRole("button", { name: "Keine", exact: true }).click();
  await expect(panel.locator(".role-batch-start")).toBeDisabled();
  await panel.getByLabel("DARIUS auswählen").check();
  await panel.getByLabel("MARA auswählen").check();
  if (shots()) { mkdirSync(shots(), { recursive: true }); await panel.screenshot({ path: join(shots(), `${native ? "windows" : "browser"}-sammelausgabe-rollen.png`) }); }
  const folder = native ? mkdtempSync(join(tmpdir(), "strom-role-pdfs-")) : "";
  const files: Record<string, Buffer> = {};
  if (native) {
    await expect(panel.locator(".role-batch-start")).toHaveText("2 PDFs in Ordner speichern …");
    native.dialogs([folder]);
    await panel.locator(".role-batch-start").click();
    await expect(panel.locator(".role-batch-status")).toContainText("2 PDFs gespeichert", { timeout: 60000 });
    for (const name of readdirSync(folder)) files[name] = readFileSync(join(folder, name));
  } else {
    await expect(panel.locator(".role-batch-start")).toHaveText("2 PDFs als ZIP ↓");
    const pending = page.waitForEvent("download");
    await panel.locator(".role-batch-start").click();
    const download = await pending;
    expect(download.suggestedFilename()).toBe("KADAITCHA – Rollen-PDFs.zip");
    for (const [name, data] of Object.entries(unzipSync(new Uint8Array(await bytes(download))))) files[name] = Buffer.from(data);
    await expect(panel.locator(".role-batch-status")).toHaveText("ZIP mit 2 PDFs heruntergeladen.");
  }
  expect(Object.keys(files).sort()).toEqual(["KADAITCHA – DARIUS.pdf", "KADAITCHA – MARA.pdf"]);
  const dir = info.outputPath("rollen"); mkdirSync(dir, { recursive: true });
  for (const [name, data] of Object.entries(files)) writeFileSync(join(dir, name), data);
  check(info, "-", join(dir, "KADAITCHA – DARIUS.pdf"), expectDarius);
  check(info, "-", join(dir, "KADAITCHA – MARA.pdf"), {
    marked: ["Mara beginnt mit einer Frage.", "Mara antwortet ruhig."],
    unmarked: ["Kalibrierung Satz 001.", "Zweiter Auftritt Darius.", "Erzähler schließt die Szene."],
    regular: ["Mara antwortet ruhig."],
  });

  if (native) {
    // Erneut in denselben Ordner: vorhandene Dateien werden nicht still überschrieben.
    const before = Object.fromEntries(Object.keys(files).map((n) => [n, statSync(join(folder, n)).mtimeMs]));
    native.dialogs([folder]);
    await panel.locator(".role-batch-start").click();
    const question = panel.locator(".role-batch-question");
    await expect(question).toContainText("2 dieser Dateien gibt es im Ordner schon");
    await question.getByRole("button", { name: "Zusätzlich mit neuem Namen ablegen", exact: true }).click();
    await expect(panel.locator(".role-batch-status")).toContainText("2 PDFs gespeichert", { timeout: 60000 });
    expect(readdirSync(folder).sort()).toEqual(["KADAITCHA – DARIUS (2).pdf", "KADAITCHA – DARIUS.pdf", "KADAITCHA – MARA (2).pdf", "KADAITCHA – MARA.pdf"]);
    for (const [n, t] of Object.entries(before)) { expect(statSync(join(folder, n)).mtimeMs).toBe(t); expect(readFileSync(join(folder, n)).equals(files[n])).toBe(true); }
    // Abbrechen an der Rückfrage schreibt nichts.
    native.dialogs([folder]);
    await panel.locator(".role-batch-start").click();
    await panel.locator(".role-batch-question").getByRole("button", { name: "Abbrechen", exact: true }).click();
    await expect(panel.locator(".role-batch-status")).toHaveText("Abgebrochen. Es wurde nichts gespeichert.");
    expect(readdirSync(folder)).toHaveLength(4);
    // Ausdrücklich ersetzen.
    native.dialogs([folder]);
    await panel.locator(".role-batch-start").click();
    await panel.locator(".role-batch-question").getByRole("button", { name: "Vorhandene ersetzen", exact: true }).click();
    await expect(panel.locator(".role-batch-status")).toContainText("2 PDFs gespeichert", { timeout: 60000 });
    expect(readdirSync(folder)).toHaveLength(4);
    expect(readdirSync(folder).some((n) => n.endsWith(".tmp"))).toBe(false);
  }

  // Je Sprecher laut Besetzung: alle Rollen dieses Sprechers in einem PDF markiert.
  const speakers = await reports(page, "Sprecher");
  await expect(speakers.getByRole("checkbox")).toHaveCount(2);
  await expect(speakers.getByText("2 Rollen")).toBeVisible();
  let speakerPdf: Buffer;
  if (native) {
    const out = mkdtempSync(join(tmpdir(), "strom-speaker-pdfs-"));
    native.dialogs([out]);
    await speakers.locator(".role-batch-start").click();
    await expect(speakers.locator(".role-batch-status")).toContainText("2 PDFs gespeichert", { timeout: 60000 });
    expect(readdirSync(out).sort()).toEqual(["KADAITCHA – Stimme Eins.pdf", "KADAITCHA – Stimme Zwei.pdf"]);
    speakerPdf = readFileSync(join(out, "KADAITCHA – Stimme Eins.pdf"));
  } else {
    const pending = page.waitForEvent("download");
    await speakers.locator(".role-batch-start").click();
    const download = await pending;
    expect(download.suggestedFilename()).toBe("KADAITCHA – Sprecher-PDFs.zip");
    const zip = unzipSync(new Uint8Array(await bytes(download)));
    expect(Object.keys(zip).sort()).toEqual(["KADAITCHA – Stimme Eins.pdf", "KADAITCHA – Stimme Zwei.pdf"]);
    speakerPdf = Buffer.from(zip["KADAITCHA – Stimme Eins.pdf"]);
  }
  const speakerPath = info.outputPath("KADAITCHA – Stimme Eins.pdf"); writeFileSync(speakerPath, speakerPdf);
  check(info, "-", speakerPath, {
    marked: ["Kalibrierung Satz 001.", "Zweiter Auftritt Darius.", "Erzähler schließt die Szene."],
    unmarked: ["Mara antwortet ruhig.", "Handlung nach dem Take."],
    regular: ["Erzähler schließt die Szene."],
  });
});

test("I25: viele Rollen mit sichtbarem Fortschritt; Abbrechen hinterlässt keine halbfertige ZIP", async ({ page }, info) => {
  test.skip(!!process.env.STROM_TAURI_EXE, "Abbrechen im Ordnerweg ist im vorigen Fall an der Rückfrage geprüft; hier der Browser-ZIP-Weg.");
  test.setTimeout(300000);
  const studio = JSON.parse(readFileSync("../shared/fixtures/studio-042.json", "utf8"));
  await start(page, studio, "VIELE ROLLEN");
  const panel = await reports(page, "Rollen");
  const count = await panel.getByRole("checkbox").count();
  expect(count).toBeGreaterThanOrEqual(20);
  await expect(panel.locator(".role-batch-start")).toHaveText(`${count} PDFs als ZIP ↓`);
  let downloads = 0; page.on("download", () => downloads++);
  await panel.locator(".role-batch-start").click();
  await expect(panel.locator("progress")).toBeVisible();
  await expect(panel.locator(".role-batch-status")).toContainText(`PDF 2 von ${count}:`, { timeout: 60000 });
  if (shots()) await panel.screenshot({ path: join(shots(), "browser-sammelausgabe-fortschritt.png") });
  await panel.getByRole("button", { name: "Abbrechen", exact: true }).click();
  await expect(panel.locator(".role-batch-status")).toHaveText("Abgebrochen. Es wurde keine ZIP-Datei erstellt.", { timeout: 60000 });
  await expect(panel.locator("progress")).toBeHidden();
  await page.waitForTimeout(1500);
  expect(downloads).toBe(0);
  // Danach vollständig: eine ZIP mit allen PDFs, Sprecher mit zwei Rollen eingeschlossen.
  const pending = page.waitForEvent("download", { timeout: 240000 });
  await panel.locator(".role-batch-start").click();
  const zip = unzipSync(new Uint8Array(await bytes(await pending)));
  expect(Object.keys(zip)).toHaveLength(count);
  expect(Object.keys(zip)).toContain("VIELE ROLLEN – ROLLE 01.pdf");
  for (const data of Object.values(zip)) expect(Buffer.from(data.subarray(0, 4)).toString()).toBe("%PDF");
  void info;
});
