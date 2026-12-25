import { openFileSubmenu } from "./helpers/menus";
import { ensureDocument } from "./helpers/document";
import { test, expect } from "@playwright/test";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  launchFake,
  launchReal,
  mode,
  type NativeApp,
} from "./helpers/native-app";
import { writingFixture } from "./helpers/writing";

// Dateisicherheit des Windows-Prototyps: echte App (STROM_TAURI_EXE) oder Oberflächenersatz (STROM_TAURI=fake).
test.skip(mode() === "off", "Nur mit Tauri-Anwendung oder STROM_TAURI=fake");
test.describe.configure({ mode: "serial" });

const base = mkdtempSync(
  join(process.env.RUNNER_TEMP ?? tmpdir(), "strom-files-"),
);
const work = join(base, "app");
const files = join(base, "dateien");
mkdirSync(files, { recursive: true });
const a = join(files, "Hörspiel ä.stromscript");
const b = join(files, "Kopie.stromscript");
const note = (path: string) => readFileSync(path, "utf8");
const has = (path: string, text: string) => note(path).includes(text);
const blocks = (path: string) => JSON.parse(note(path)).blocks.length;
let app: NativeApp;
let backupDirectory: string;
const target = () => app.page.locator("#native-target");
async function start() {
  app = mode() === "fake" ? await launchFake(work) : await launchReal(work);
  await expect(app.page.locator("#status")).toHaveText(/Lokal bereit/);
  await ensureDocument(app.page);
  await expect(app.page.locator("#status")).toHaveText(/Lokal/, {
    timeout: 60000,
  });
}
async function openProject(path: string) {
  app.dialogs([path]);
  await app.page.locator("summary", { hasText: "Datei" }).first().click();
  await app.page.locator("#open").click();
  await app.page.locator('button[data-action="native-open"]').click();
}
async function typeAtEnd(text: string) {
  await app.page.locator(".tiptap").click();
  await app.page.keyboard.press("Control+End");
  await app.page.keyboard.type(text);
}
const alertTitle = (t: string) =>
  app.page.locator("dialog[open] h2", { hasText: t });
const tab = (name: string | RegExp) =>
  app.page.locator('#document-tabs [role="tab"]', { hasText: name });

test.beforeAll(() => {
  writeFileSync(a, JSON.stringify(writingFixture(0)));
  writeFileSync(join(files, "kaputt.stromscript"), '{"nope": 1}');
  writeFileSync(
    join(files, "binaer.stromscript"),
    Buffer.from([0xff, 0xfe, 0x00, 0x01]),
  );
});
test.afterAll(async () => app?.stop());

test("Start: nur Wiederherstellungskopie, keine Datei; Drive-Verbindung erreichbar, kein Konto vorgetäuscht", async () => {
  await start();
  await expect(app.page.locator("body")).toHaveClass(/native-shell/);
  await expect(target()).toHaveAttribute("data-state", "no-file");
  await expect(app.page.locator(".notice")).toContainText(
    "Anmeldung und Ordnerauswahl im Systembrowser",
  );
  await app.page.locator("summary", { hasText: "Datei" }).first().click();
  await openFileSubmenu(app.page, "Google Drive");
  await expect(app.page.locator("#drive-connect")).toBeVisible();
  await expect(app.page.locator("#drive-account-status")).toContainText("Drive nicht verbunden");
  await app.page.keyboard.press("Escape");
  await app.page.keyboard.press("Escape");
  await expect(app.page.locator("nav details[open]")).toHaveCount(0);
});

test("Öffnen über den Dateidialog; Umlaute im Pfad; fehlerhafte Dateien werden abgewiesen", async () => {
  await openProject(a);
  await expect(target()).toHaveAttribute("data-state", "saved");
  await expect(target()).toContainText(a);
  await expect(tab("Hörspiel ä")).toBeVisible();
  const before = await app.page.locator('#document-tabs [role="tab"]').count();
  await openProject(join(files, "kaputt.stromscript"));
  await expect(alertTitle("Öffnen fehlgeschlagen")).toBeVisible();
  await app.page.keyboard.press("Escape");
  await openProject(join(files, "binaer.stromscript"));
  await expect(alertTitle("Öffnen fehlgeschlagen")).toBeVisible();
  await app.page.keyboard.press("Escape");
  await expect(app.page.locator('#document-tabs [role="tab"]')).toHaveCount(
    before,
  );
  // Dieselbe Datei erneut öffnen wählt den vorhandenen Tab statt einer zweiten Kopie.
  await openProject(a);
  await expect(app.page.locator('#document-tabs [role="tab"]')).toHaveCount(
    before,
  );
});

test("Ändern zeigt „Ungesichert“; Speichern schreibt in die geöffnete Datei und sichert die alte Fassung", async () => {
  const original = blocks(a);
  await typeAtEnd(" MARKEEINS äöüß");
  await expect(target()).toHaveAttribute("data-state", "unsaved", {
    timeout: 5000,
  });
  expect(has(a, "MARKEEINS")).toBe(false);
  await app.page.keyboard.press("Control+s");
  await expect(target()).toHaveAttribute("data-state", "saved", {
    timeout: 10000,
  });
  expect(has(a, "MARKEEINS äöüß")).toBe(true);
  expect(blocks(a)).toBeGreaterThanOrEqual(original);
  if (mode() === "fake") backupDirectory = join(files, "Hörspiel ä.sicherungen");
  else {
    const root = join(work, "native-data", "file-backups-v2");
    const directories = readdirSync(root, { withFileTypes: true }).filter(e => e.isDirectory());
    expect(directories).toHaveLength(1); backupDirectory = join(root, directories[0].name);
    expect(existsSync(join(files, "Hörspiel ä.sicherungen"))).toBe(false);
  }
  const dir = backupDirectory;
  expect(readdirSync(dir)).toHaveLength(1);
  expect(readFileSync(join(dir, readdirSync(dir)[0]), "utf8")).not.toContain(
    "MARKEEINS",
  );
});

test("Zweites Speichern: zweite Sicherung, Dateiinhalt bleibt gültiges Projekt", async () => {
  await typeAtEnd(" MARKEZWEI");
  await app.page.keyboard.press("Control+s");
  await expect(target()).toHaveAttribute("data-state", "saved", {
    timeout: 10000,
  });
  const text = note(a);
  expect(text.includes("MARKEZWEI")).toBe(true);
  expect(() => JSON.parse(text)).not.toThrow();
  expect(readdirSync(backupDirectory)).toHaveLength(2);
  expect(
    readdirSync(files).filter((f) => f.endsWith(".tmp") || f.endsWith(".stromscript-lock") || (f.startsWith(".") && !f.endsWith(".stromscript-lock"))),
  ).toEqual([]);
});

test("Speichern unter: neues Ziel, Tabname und Anzeige wechseln, die erste Datei bleibt unverändert", async () => {
  const before = note(a);
  await typeAtEnd(" MARKEDREI");
  app.dialogs([b]);
  await app.page.keyboard.press("Control+Shift+s");
  await expect(target()).toContainText(b, { timeout: 10000 });
  await expect(target()).toHaveAttribute("data-state", "saved");
  await expect(tab("Kopie")).toBeVisible();
  expect(has(b, "MARKEDREI")).toBe(true);
  expect(note(a) === before).toBe(true);
});

test("Fehlgeschlagenes Schreiben: Meldung, Ziel bleibt, Änderung bleibt als ungesichert markiert", async () => {
  await typeAtEnd(" MARKEVIER");
  const before = note(b);
  app.dialogs([join(files, "gibt-es-nicht", "x.stromscript")]);
  await app.page.keyboard.press("Control+Shift+s");
  await expect(alertTitle("Speichern fehlgeschlagen")).toBeVisible({
    timeout: 10000,
  });
  await app.page.keyboard.press("Escape");
  await expect(target()).toHaveAttribute("data-state", "unsaved");
  await expect(target()).toContainText(b);
  expect(note(b) === before).toBe(true);
  expect(existsSync(join(files, "gibt-es-nicht"))).toBe(false);
  // Abbrechen im Dialog ändert ebenfalls nichts.
  app.dialogs([null]);
  await app.page.keyboard.press("Control+Shift+s");
  await expect(target()).toHaveAttribute("data-state", "unsaved");
  await app.page.keyboard.press("Control+s");
  await expect(target()).toHaveAttribute("data-state", "saved", {
    timeout: 10000,
  });
  expect(has(b, "MARKEVIER")).toBe(true);
});

test("Wiederherstellung: älteste Sicherung öffnen, speichern, Datei hat wieder die erste Fassung", async () => {
  // „Speichern unter“ hat den Tab auf Kopie.stromscript umgestellt; die erste Datei wird neu geöffnet.
  await openProject(a);
  await expect(target()).toContainText(a);
  await app.page.locator("summary", { hasText: "Datei" }).first().click();
  await app.page.locator("#native-backups").click();
  const rows = app.page.locator("dialog[open] button", {
    hasText: "wiederherstellen",
  });
  await expect(rows).toHaveCount(2);
  await rows.last().click();
  await expect(alertTitle("Sicherung geöffnet")).toBeVisible();
  await app.page.keyboard.press("Escape");
  await expect(target()).toHaveAttribute("data-state", "unsaved");
  await app.page.keyboard.press("Control+s");
  await expect(target()).toHaveAttribute("data-state", "saved", {
    timeout: 10000,
  });
  const restored = note(a);
  expect(restored.includes("MARKEEINS")).toBe(false);
  expect(restored.includes("MARKEZWEI")).toBe(false);
  // Die vorherige (neueste) Fassung ist dabei selbst gesichert worden.
  const dir = backupDirectory;
  expect(readdirSync(dir)).toHaveLength(3);
});

test("PDF-Export des Vergleichsdokuments schreibt über den Speicherdialog eine gültige PDF-Datei", async () => {
  const source = join(files, "Vergleich.stromscript");
  writeFileSync(source, JSON.stringify(writingFixture(1)));
  await openProject(source);
  await expect(tab("Vergleich")).toBeVisible();
  const pdf = join(files, "Vergleich.pdf");
  app.dialogs([pdf]);
  await app.page.locator("#pdf").click();
  await expect.poll(() => existsSync(pdf), { timeout: 60000 }).toBe(true);
  await expect
    .poll(() => readFileSync(pdf).subarray(0, 5).toString(), { timeout: 10000 })
    .toBe("%PDF-");
  if (process.env.STROM_TAURI_PDF_OUT)
    writeFileSync(process.env.STROM_TAURI_PDF_OUT, readFileSync(pdf));
  // Die aktive Datei für den folgenden Schließtest wieder auf das Hörspiel stellen.
  await tab("Hörspiel ä").first().click();
  await expect(target()).toHaveAttribute("data-state", "file-changed");
  await expect(target()).toContainText("Dateikonflikt");
});

test("Schließen: Schutz bei ungesicherten Änderungen (Abbrechen, Verwerfen, Wiederherstellungskopie, Speichern)", async () => {
  await typeAtEnd(" MARKEFUENF");
  await expect(app.page.locator("#status")).toHaveText("Lokal gespeichert", {
    timeout: 15000,
  });
  await expect(target()).toHaveAttribute("data-state", "unsaved");
  const before = note(a);
  await app.closeWindow();
  await expect(alertTitle("Ungesicherte Änderungen")).toBeVisible();
  await app.page.locator('[data-action="close-cancel"]').click();
  expect(await app.exited(1500)).toBe(false);
  await expect(target()).toHaveAttribute("data-state", "unsaved");
  await app.closeWindow();
  await app.page.locator('[data-action="close-discard"]').click();
  expect(await app.exited()).toBe(true);
  expect(note(a) === before).toBe(true);
  // Neustart: die Wiederherstellungskopie bringt die ungesicherte Änderung zurück.
  app = await app.restart();
  await expect(app.page.locator("#status")).toHaveText(/Lokal/, {
    timeout: 60000,
  });
  await expect(target()).toHaveAttribute("data-state", "unsaved", {
    timeout: 20000,
  });
  await expect(app.page.locator(".tiptap")).toContainText("MARKEFUENF");
  await app.closeWindow();
  await app.page.locator('[data-action="close-save"]').click();
  // This is the older tab of the SAME file restored in the backup test.
  // Closing must not silently overwrite that newer on-disk restoration.
  await expect(alertTitle("Speichern fehlgeschlagen")).toBeVisible();
  expect(note(a)).toBe(before);
  expect(await app.exited(500)).toBe(false);
  await app.page.keyboard.press("Escape");
  const separate = join(files, "Erhaltene Schließfassung.stromscript");
  app.dialogs([separate]);
  await app.page.keyboard.press("Control+Shift+s");
  await expect(target()).toHaveAttribute("data-state", "saved");
  await app.closeWindow();
  expect(await app.exited(20000)).toBe(true);
  expect(note(a)).toBe(before);
  expect(has(separate, "MARKEFUENF")).toBe(true);
});
