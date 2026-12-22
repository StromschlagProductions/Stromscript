import { openProductionSection, openRoleTab } from "./helpers/menus";
import { ensureDocument } from "./helpers/document";
import { test, expect, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import {
  exportFountain,
  parseFountain,
  legacyStromscriptFountain,
  looksLikeFountain,
} from "../src/fountain";
import { analyze } from "../src/production";
import { validate, newId, type Document } from "../src/model";

const fx = JSON.parse(
  readFileSync("../shared/fixtures/fountain-roles-062.json", "utf8"),
);
const text = (b: { runs: [string, ...unknown[]][] }) =>
  b.runs.map((r) => r[0]).join("");
const shape = (d: Document) => d.blocks.map((b) => [b.kind, text(b)]);
function roles(d: Document, pairs: number[][], same: boolean) {
  for (const [a, b] of pairs) {
    expect(d.blocks[a].role).toBeTruthy();
    expect(d.blocks[b].role).toBeTruthy();
    expect(d.blocks[a].role === d.blocks[b].role).toBe(same);
  }
}
function nativeExportDocument(): Document {
  return validate({
    format: "stromscript",
    version: 2,
    blocks: fx.export.blocks.map((b: any) => ({
      id: newId(),
      kind: b.kind,
      ...(b.kind === 2 ? { role: newId() } : {}),
      runs: b.runs,
    })),
  });
}

// Eigenständige Prüfung nach der Fountain-1.1-Spezifikation, bewusst ohne
// STROMSCRIPT-Code: Rolle = erzwungen (@) oder großgeschrieben nach Leerzeile
// mit direkt folgender Zeile; Dialog bis zur nächsten Leerzeile; Zeilen
// mit zwei Leerzeichen halten den Dialog offen.
function specTokens(source: string) {
  const lines = source.split("\n"),
    out: { type: string; text: string }[] = [];
  let inDialogue = false,
    blankBefore = true;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i],
      next = lines[i + 1] ?? "";
    if (inDialogue && line === "  ") {
      out.push({ type: "dialogue-gap", text: "" });
      continue;
    }
    if (line.trim() === "") {
      inDialogue = false;
      blankBefore = true;
      continue;
    }
    if (inDialogue) {
      out.push({
        type: /^\(.*\)$/.test(line.trim()) ? "parenthetical" : "dialogue",
        text: line.trim(),
      });
    } else if (
      blankBefore &&
      next.trim() !== "" &&
      (line.startsWith("@") ||
        (/^[^a-zäöüß]*$/.test(line) && /[A-ZÄÖÜ]/.test(line) && !/TO:$/.test(line)) &&
          !/^[.!>]/.test(line))
    ) {
      out.push({ type: "character", text: line.replace(/^@/, "") });
      inDialogue = true;
    } else if (line.startsWith(".") && !line.startsWith(".."))
      out.push({ type: "scene", text: line.slice(1) });
    else if (line.startsWith(">")) out.push({ type: "transition", text: line.slice(1) });
    else out.push({ type: "action", text: line.replace(/^!/, "") });
    blankBefore = false;
  }
  return out;
}

test("062: normgerechter Fountain-Export mit Dialogblöcken, Auszeichnungen und weichen Zeilen", () => {
  const exported = exportFountain(nativeExportDocument());
  expect(exported).toBe(fx.export.fountain);
  expect(exported).not.toContain("@MARA\n\n");
  // Unabhängige Spezifikationsprüfung: jeder Dialog folgt direkt einer Rolle.
  const tokens = specTokens(exported);
  const dialogue = tokens.filter((t) => t.type === "dialogue").map((t) => t.text);
  expect(dialogue).toEqual([
    "Hörst du **das?**",
    "**Die** Glocke.",
    "Sie schlägt drei.",
    "Hörst du *jetzt*?",
    "Jonas, _bitte_!",
  ]);
  expect(tokens.filter((t) => t.type === "parenthetical").map((t) => t.text)).toEqual([
    "(leise)",
    "(Pause)",
  ]);
  expect(tokens.filter((t) => t.type === "character").map((t) => t.text)).toEqual([
    "MARA",
    "MARA (TELEFON)",
  ]);
  expect(tokens.filter((t) => t.type === "action").map((t) => t.text)).not.toContain(
    "Sie schlägt drei.",
  );
  // Rückweg ohne Verlust außer dem leeren Dialogabsatz.
  const back = parseFountain(exported);
  expect(shape(back)).toEqual(fx.export.roundtrip);
  roles(back, fx.export.sameRole, true);
  expect(back.blocks[4].runs[1]).toEqual(["das?", true, false]);
  expect(back.blocks[10].runs.some((r) => r[3])).toBe(true);
});

test("062: fremdes Fountain beendet Dialoge an Leerzeilen und erkennt Zusätze, Übergänge und Spielanweisungen", () => {
  const s = fx.standard;
  expect(legacyStromscriptFountain(s.source)).toBe(false);
  expect(looksLikeFountain(s.source)).toBe(true);
  const d = validate(parseFountain(s.source));
  expect(shape(d)).toEqual(s.blocks);
  roles(d, s.sameRole, true);
  roles(d, s.differentRole, false);
  expect(d.blocks[14].runs[0]).toEqual(["Ich", true, false]);
  expect(analyze(d).scenes.map((x) => x.cast)).toEqual(s.sceneCast);
  // Unabhängige Spezifikationsprüfung derselben Quelle.
  const tokens = specTokens(s.source);
  expect(tokens.filter((t) => t.type === "character").map((t) => t.text)).toEqual(
    s.blocks.filter((b: any) => b[0] === 2).map((b: any) => b[1]),
  );
  const legacy = parseFountain(fx.legacy.source);
  expect(legacyStromscriptFountain(fx.legacy.source)).toBe(true);
  expect(shape(legacy)).toEqual(fx.legacy.blocks);
  roles(legacy, fx.legacy.sameRole, true);
  // Klartext ohne Leerzeilen bleibt bei der bisherigen Erkennung.
  expect(looksLikeFountain("INT. HOF – TAG\nIDA\nGrüße.")).toBe(false);
});

async function ready(page: Page) {
  await page.goto("./");
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await ensureDocument(page);
}
async function save(page: Page) {
  await page.getByText("Datei", { exact: true }).click();
  const pending = page.waitForEvent("download");
  await page.locator("#download-copy").click();
  const stream = await (await pending).createReadStream();
  const chunks = [];
  for await (const c of stream!) chunks.push(c);
  return JSON.parse(Buffer.concat(chunks).toString());
}
async function paste(page: Page, value: string) {
  await page.locator(".tiptap").evaluate((el, value) => {
    const data = new DataTransfer();
    data.setData("text/plain", value);
    el.dispatchEvent(
      new ClipboardEvent("paste", {
        clipboardData: data,
        bubbles: true,
        cancelable: true,
      }),
    );
  }, value);
}

test("062: Einfügen von fremdem Fountain verwendet dieselbe Struktur", async ({
  page,
}) => {
  await ready(page);
  await paste(page, fx.standard.source);
  const d = await save(page);
  // Der leere Ausgangsabsatz nimmt den ersten eingefügten Absatz auf.
  expect(shape(d)).toEqual(fx.standard.blocks);
  roles(d, fx.standard.sameRole, true);
  roles(d, fx.standard.differentRole, false);
});

test("062: FDX- und Fade-In-Sprechzusätze teilen Rollen, Takes und Rollenskript", async ({
  page,
}) => {
  await ready(page);
  const result = await page.evaluate(async (fx) => {
    const { parseScriptXML } = await import("/Stromscript/src/import.ts" as string);
    const { analyze } = await import("/Stromscript/src/production.ts" as string);
    const { roleNames } = await import("/Stromscript/src/model.ts" as string);
    const fdx = parseScriptXML(fx.fdx.xml, "fdx");
    const fade = parseScriptXML(fx.fadein.xml, "fadein");
    const a = analyze(fdx);
    return {
      fdx: fdx.blocks.map((b: any) => b.role ?? null),
      fade: fade.blocks.map((b: any) => b.role ?? null),
      extensions: fdx.project.roleExtensions,
      takes: a.takes.length,
      identities: new Set(a.takes.map((t: any) => t.id)).size,
      names: [...roleNames(fdx).values()].sort(),
      fadeName: roleNames(fade).get(fade.blocks[1].role),
      fdxDoc: fdx,
    };
  }, fx);
  const same = (r: (string | null)[], pairs: number[][], equal: boolean) => {
    for (const [a, b] of pairs) expect(r[a] === r[b]).toBe(equal);
  };
  same(result.fdx, fx.fdx.sameRole, true);
  same(result.fdx, fx.fdx.differentRole, false);
  same(result.fade, fx.fadein.sameRole, true);
  same(result.fade, fx.fadein.differentRole, false);
  expect(result.extensions).toContain("(FUNKGERÄT)");
  expect(result.takes).toBe(fx.fdx.takes);
  expect(result.identities).toBe(fx.fdx.roleIdentities);
  expect(result.names).toEqual(fx.fdx.roleNames);
  expect(result.fadeName).toBe("BEN");
  // Native Speicherung erhält Zusatz und gemeinsame ID.
  const stored = validate(JSON.parse(JSON.stringify(result.fdxDoc)));
  expect(text(stored.blocks[3])).toBe("IDA (FUNKGERÄT)");
  roles(stored, fx.fdx.sameRole, true);
  // Das Rollenskript markiert nach Rollen-ID; alle drei Auftritte gehören dazu.
  expect(
    analyze(stored).takes.filter((t) => t.id === stored.blocks[1].role).length,
  ).toBe(3);
});

test("062: Altbestände behalten getrennte Rollen-IDs; neue Zusätze, Umbenennen und Besetzung bleiben konsistent", async ({
  page,
}) => {
  const legacy = fx.nativeLegacy;
  await page.goto("./");
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await ensureDocument(page);
  await page.locator("#file").setInputFiles({
    name: "Altbestand.stromscript",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(legacy.document)),
  });
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  await page.locator(".tiptap p").last().click();
  await page.keyboard.press("End");
  await paste(page, legacy.paste);
  let d = await save(page);
  const roleOf = (doc: any, name: string) =>
    doc.blocks.find((b: any) => b.kind === 2 && text(b) === name)?.role;
  for (const [name, id] of Object.entries(legacy.keptRoles))
    expect(roleOf(d, name)).toBe(id);
  expect(roleOf(d, "IDA (FUNK)")).toBe(legacy.pasteRole);
  expect(d.speakers).toEqual(legacy.document.speakers);
  // Globales Umbenennen erhält den Sprechzusatz am Auftritt.
  await openRoleTab(page); await page.locator("#solo-open-casting").click();
  await page.getByRole("tab", { name: "Rollen", exact: true }).click();
  await page
    .getByRole("button", { name: "Umbenennen: IDA", exact: true })
    .click();
  await page.getByLabel("Neuer Rollenname").fill("NORA");
  await page.getByRole("button", { name: "Übernehmen", exact: true }).click();
  await openProductionSection(page, 0);
  await expect(page.locator(".management-dialog")).toHaveCount(0);
  d = await save(page);
  expect(
    d.blocks.filter((b: any) => b.kind === 2).map((b: any) => text(b)),
  ).toEqual(["NORA", "IDA (TELEFON)", "NORA (FUNK)"]);
  expect(roleOf(d, "NORA (FUNK)")).toBe(legacy.pasteRole);
  expect(d.project.roles[legacy.pasteRole].name).toBe("NORA");
  expect(d.project.roles[legacy.keptRoles["IDA (TELEFON)"]].name).toBe(
    "IDA (TELEFON)",
  );
});
