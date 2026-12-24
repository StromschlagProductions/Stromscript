import { selectLayoutProfile, openProductionSection, openRoleTab } from "./helpers/menus";
import { ensureDocument } from "./helpers/document";
import { test, expect, type Page } from "@playwright/test";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { validate, toEditor, fromEditor } from "../src/model";
import { analyze } from "../src/production";
const big = JSON.parse(
  readFileSync("../shared/fixtures/studio-042.json", "utf8"),
);
const small = JSON.parse(
  readFileSync("../shared/fixtures/studio-v1.json", "utf8"),
);
test.setTimeout(90000);
async function open(page: Page, doc = big) {
  await page.goto("./");
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await ensureDocument(page);
  await page.locator("#file").setInputFiles({
    name: "Synthetisches Großprojekt.stromscript",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(doc)),
  });
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  await expect(page.locator("#scenes button")).toHaveCount(
    analyze(doc).scenes.length,
  );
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
async function management(page: Page, tab = "Rollen") {
  await openRoleTab(page); await page.locator("#solo-open-casting").click();
  await page.getByRole("tab", { name: tab, exact: true }).click();
}
async function backToScript(page: Page) {
  await openProductionSection(page, 0);
  await expect(page.locator(".management-dialog")).toHaveCount(0);
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
}
async function role(page: Page, id: string) {
  await page.locator(`#casting-overview tr[data-role-id="${id}"]`).click();
}
async function sceneIds(page: Page) {
  return page
    .locator("#scenes button")
    .evaluateAll((nodes) =>
      nodes.map((el) => (el as HTMLElement).dataset.dragId),
    );
}
async function shot(page: Page, name: string, project: string) {
  if (process.env.STROM_SHOTS && project === "chromium") {
    mkdirSync(process.env.STROM_SHOTS, { recursive: true });
    await page.screenshot({
      path: resolve(process.env.STROM_SHOTS, name + ".png"),
    });
  }
}
test("Großprojekt-Vertrag: 25 Szenen, 30 Rollen, 800 Takes und alle Metadaten", () => {
  const d = validate(structuredClone(big));
  expect(analyze(d).takes).toHaveLength(800);
  expect(analyze(d).scenes).toHaveLength(25);
  expect(Object.keys(d.project!.roles!)).toHaveLength(30);
  expect(fromEditor(toEditor(d))).toEqual(d);
});
test("Szenen wirklich über große Entfernungen ziehen, Auto-Scroll und einzelnes Undo/Redo", async ({
  page,
}, info) => {
  await open(page);
  const before = await save(page),
    ids = await sceneIds(page);
  const bounds = await page.locator("#scenes").boundingBox(),
    first = await page.locator("#scenes button").first().boundingBox();
  expect(bounds && first).toBeTruthy();
  await page.mouse.move(first!.x + 70, first!.y + 10);
  await page.mouse.down();
  await page.mouse.move(first!.x + 80, first!.y + 25, { steps: 3 });
  await expect(page.locator(".drop-line")).toBeVisible();
  await page.mouse.move(bounds!.x + 80, bounds!.y + bounds!.height - 4);
  await expect
    .poll(
      () =>
        page
          .locator("#scenes")
          .evaluate(
            (el) => el.scrollTop + el.clientHeight >= el.scrollHeight - 2,
          ),
      { timeout: 10000 },
    )
    .toBe(true);
  await shot(page, "Szenen-Drop-Web", info.project.name);
  await page.mouse.up();
  await expect.poll(() => sceneIds(page)).toEqual([...ids.slice(1), ids[0]]);
  await page.locator(".status-display summary").click();
  await page.getByLabel("Take und Takezahl", { exact: true }).check();
  await page.locator(".status-display summary").click();
  await expect(page.locator("#navigator-statistics")).toContainText("800");
  const after = await save(page);
  expect(after.blocks.map((b: any) => b.id).sort()).toEqual(
    before.blocks.map((b: any) => b.id).sort(),
  );
  for (const b of after.blocks)
    expect(b).toEqual(before.blocks.find((old: any) => old.id === b.id));
  for (const field of [
    "people",
    "applications",
    "final",
    "coordination",
    "credits",
    "cover",
  ])
    expect(after.project[field]).toEqual(before.project[field]);
  expect(after.sourceImport).toEqual(before.sourceImport);
  await page.locator(".tiptap").press("Control+z");
  await expect.poll(() => sceneIds(page)).toEqual(ids);
  expect((await save(page)).blocks).toEqual(before.blocks);
  await page.locator(".tiptap").press("Control+Shift+z");
  await expect.poll(() => sceneIds(page)).toEqual([...ids.slice(1), ids[0]]);
});
test("Escape bricht eine Szenenverschiebung ohne Datenänderung ab; Klick navigiert weiterhin", async ({
  page,
}) => {
  await open(page);
  const ids = await sceneIds(page),
    first = await page.locator("#scenes button").first().boundingBox(),
    rect = await page.locator("#scenes").boundingBox();
  await page.mouse.move(first!.x + 70, first!.y + 8);
  await page.mouse.down();
  await page.mouse.move(rect!.x + 90, rect!.y + rect!.height - 5, { steps: 5 });
  await expect(page.locator(".drop-line")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.mouse.up();
  await expect(page.locator(".drop-line")).toHaveCount(0);
  expect(await sceneIds(page)).toEqual(ids);
  await page.locator("#scenes").evaluate((el) => (el.scrollTop = 0));
  await page.locator("#scenes button").nth(3).click();
  await expect(
    page.locator('#scenes button[aria-current="true"]'),
  ).toHaveAttribute("data-number", "04");
  expect((await save(page)).blocks).toEqual(big.blocks);
});
test("Rollenliste bleibt minimal, schützt benutzte Rollen, sortiert und benennt mit stabilen IDs um", async ({
  page,
}) => {
  await open(page);
  const id = big.project.roleOrder[0];
  await management(page);
  await expect(page.locator("#role-table tbody tr")).toHaveCount(30);
  await expect(page.locator("#role-table th")).toHaveText([
    "Rollenname",
    "Umbenennen",
    "Löschen",
  ]);
  await expect(
    page.locator('.management-dialog input[type="color"]'),
  ).toHaveCount(0);
  await expect(page.getByLabel("Rollenbeschreibung")).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Löschen: ROLLE 01", exact: true }),
  ).toBeDisabled();
  await page
    .getByLabel("Neue Rolle", { exact: true })
    .fill("MANUELLE TESTROLLE");
  await page
    .getByRole("button", { name: "Rolle hinzufügen", exact: true })
    .click();
  await expect(page.locator("#role-table tbody tr")).toHaveCount(31);
  await page.getByLabel("Suche", { exact: true }).fill("MANUELLE");
  await expect(page.locator("#role-table tbody tr")).toHaveCount(1);
  await page
    .getByRole("button", { name: "Löschen: MANUELLE TESTROLLE", exact: true })
    .click();
  await page.getByLabel("Suche", { exact: true }).fill("");
  await expect(page.locator("#role-table tbody tr")).toHaveCount(30);
  await page
    .getByRole("button", { name: "Umbenennen: ROLLE 01", exact: true })
    .click();
  await page.getByLabel("Neuer Rollenname").fill("NEUE TESTROLLE");
  await page.getByRole("button", { name: "Übernehmen", exact: true }).click();
  await backToScript(page);
  const d = await save(page);
  expect(d.project.roles[id].name).toBe("NEUE TESTROLLE");
  expect(d.project.final[id]).toBe(big.project.final[id]);
  expect(d.project.applications).toEqual(big.project.applications);
  expect(d.blocks.map((b: any) => b.id)).toEqual(
    big.blocks.map((b: any) => b.id),
  );
  for (const b of d.blocks.filter((b: any) => b.role === id))
    expect(b.runs.map((r: any) => r[0]).join("")).toBe("NEUE TESTROLLE");
  expect(d.project.roles[id].color).toBe("#ff0000");
  await page.locator(".tiptap").press("Control+z");
  expect((await save(page)).blocks).toEqual(big.blocks);
});
test("Individuelle Rollenreihenfolge per Ziehen bleibt nach Neustart erhalten", async ({
  page,
}) => {
  await open(page);
  await management(page);
  const ids = big.project.roleOrder,
    first = await page.locator("#role-table tbody tr").first().boundingBox(),
    third = await page.locator("#role-table tbody tr").nth(2).boundingBox();
  await page.mouse.move(first!.x + 10, first!.y + 10);
  await page.mouse.down();
  await page.mouse.move(third!.x + 20, third!.y + third!.height - 2, {
    steps: 8,
  });
  await page.mouse.up();
  await expect(page.locator("#role-table tbody tr").nth(2)).toHaveAttribute(
    "data-drag-id",
    ids[0],
  );
  await backToScript(page);
  expect((await save(page)).project.roleOrder.slice(0, 3)).toEqual([
    ids[1],
    ids[2],
    ids[0],
  ]);
  await page.reload();
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await ensureDocument(page);
  await management(page);
  await expect(page.locator("#role-table tbody tr").nth(2)).toHaveAttribute(
    "data-drag-id",
    ids[0],
  );
  await page.getByRole("button", { name: "Alphabetisch sortieren" }).click();
  await expect(page.locator("#role-table tbody tr").first()).toHaveAttribute(
    "data-drag-id",
    ids[0],
  );
});
test("Castingübersicht, ausgewählte Details und Bewerber aktualisieren Koordination und Persistenz", async ({
  page,
}) => {
  await open(page);
  await management(page, "Casting & Besetzung");
  await expect(page.locator("#casting-overview tbody tr")).toHaveCount(30);
  await expect(page.locator(".management-summary")).toHaveText(
    "30 Rollen · 16 besetzt · 14 offen",
  );
  await page.getByLabel("Besetzung", { exact: true }).selectOption("open");
  await expect(page.locator("#casting-overview tbody tr")).toHaveCount(14);
  await page.getByLabel("Besetzung", { exact: true }).selectOption("all");
  const id = big.project.roleOrder[12];
  await role(page, id);
  await expect(page.getByLabel("Rollenbeschreibung")).toHaveCount(1);
  await page
    .getByLabel("Rollenbeschreibung")
    .fill("NEUE SYNTHETISCHE BESCHREIBUNG");
  await page.getByLabel("Spielalter").fill("40–60");
  await page.getByLabel("Stimmprofil").fill("Dunkel");
  await page.getByLabel("Forum-Alias", { exact: true }).fill("NeuerTestAlias");
  await page
    .getByRole("button", { name: "Bewerbung hinzufügen", exact: true })
    .click();
  await page
    .getByLabel("Persönliche Castingnotizen")
    .fill("SYNTHETISCH NEUE PRIVATE NOTIZ");
  await page.getByLabel("Persönliche Castingnotizen").press("Tab");
  const appRow = page.locator("#casting-table tbody tr").filter({
    has: page.getByRole("button", { name: "NeuerTestAlias", exact: true }),
  });
  await appRow.getByRole("button", { name: "Besetzen", exact: true }).click();
  await page.getByRole("tab", { name: "Aufnahmestand", exact: true }).click();
  const row = page.locator(`#coordination-table tr[data-role-id="${id}"]`);
  await expect(row).toContainText("NeuerTestAlias");
  await row
    .getByRole("checkbox", { name: "Angeschrieben: ROLLE 13", exact: true })
    .check();
  await row.getByRole("button", { name: "Details", exact: true }).click();
  await page
    .getByLabel("Koordinationsnotizen")
    .fill("SYNTHETISCHE ORGANISATION");
  await backToScript(page);
  const d = await save(page);
  expect(d.project.roles[id].description).toBe(
    "NEUE SYNTHETISCHE BESCHREIBUNG",
  );
  expect(
    d.project.applications.find(
      (a: any) => a.notes === "SYNTHETISCH NEUE PRIVATE NOTIZ",
    ),
  ).toBeTruthy();
  expect(d.project.coordination[id]).toMatchObject({
    contacted: true,
    notes: "SYNTHETISCHE ORGANISATION",
  });
  await page.reload();
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await ensureDocument(page);
  expect((await save(page)).project).toEqual(d.project);
});
test("Direkte Mehrfachbesetzung und Credits verwenden eine gemeinsame Person ohne zusätzliche Bewerbungen", async ({
  page,
}) => {
  await open(page);
  const beforeCount = big.project.applications.length,
    ids = [big.project.roleOrder[20], big.project.roleOrder[21]];
  await management(page, "Casting & Besetzung");
  for (const id of ids) {
    await role(page, id);
    await page
      .getByLabel("Zugewiesener Sprecher / Forum-Alias")
      .fill("SerienTestAlias");
    await page
      .getByRole("button", { name: "Direkt zuweisen", exact: true })
      .click();
  }
  await page.getByRole("tab", { name: "Aufnahmestand", exact: true }).click();
  await page
    .getByRole("button", { name: "Sprechaufgabe hinzufügen", exact: true })
    .click();
  await page
    .getByLabel("Aufgabe ohne Skriptrolle")
    .fill("Zusätzlicher Abspann");
  await page
    .getByLabel("Sprecher / Forum-Alias", { exact: true })
    .fill("SerienTestAlias");
  await page
    .getByRole("button", { name: "Aufgabe übernehmen", exact: true })
    .click();
  await backToScript(page);
  const d = await save(page);
  expect(d.project.final[ids[0]]).toBe(d.project.final[ids[1]]);
  expect(
    d.project.credits.find((c: any) => c.task === "Zusätzlicher Abspann")
      .personId,
  ).toBe(d.project.final[ids[0]]);
  expect(d.project.applications).toHaveLength(beforeCount);
  expect(
    Object.values(d.project.people).filter(
      (p: any) => p.alias === "SerienTestAlias",
    ),
  ).toHaveLength(1);
});
test("Rollentyp ist fett und schwarz, Besetzungszeile rahmenlos und PDF hält private Daten zurück", async ({
  page,
}, info) => {
  await open(page);
  const role = page.locator('.tiptap p[data-kind="2"]').first(),
    cast = page.locator(".scene-cast").first();
  for (const profile of ["classic", "compact"]) {
    await selectLayoutProfile(page, profile);
    expect(
      await role.evaluate((el) => ({
        weight: getComputedStyle(el).fontWeight,
        color: getComputedStyle(el).color,
        family: getComputedStyle(el).fontFamily,
      })),
    ).toMatchObject({ weight: "700", color: "rgb(0, 0, 0)" });
  }
  await selectLayoutProfile(page, "classic");
  await expect(cast.locator(".cast-legend")).toHaveText("CAST: ");
  expect(
    await cast.evaluate((el) => ({
      border: getComputedStyle(el).borderTopStyle,
      bg: getComputedStyle(el).backgroundColor,
      color: getComputedStyle(el).color,
    })),
  ).toEqual({
    border: "none",
    bg: "rgba(0, 0, 0, 0)",
    color: "rgb(0, 0, 204)",
  });
  await expect(
    page.locator("#sidebar-tools,#sidebar-collapse,.sidebar-splitter"),
  ).toHaveCount(0);
  // The scene panel now owns its requested focus control, like the ideas panel
  // owns Kurzansicht. Keep the existing limit for surrounding navigator chrome.
  const nav = await page.locator("#scene-panel").boundingBox(),
    aside = await page.locator("aside").boundingBox();
  // 0.7.2: a long project name and storage place is shown completely instead of
  // being cut. Only these additional lines are added; the limits for the
  // surrounding chrome stay 100 and 64 px, and nothing may be hidden.
  const place = await page.locator("#project-location").evaluate((el) => {
    const css = getComputedStyle(el);
    return { extra: Math.max(0, el.getBoundingClientRect().height - parseFloat(css.lineHeight)), hidden: el.scrollWidth - el.clientWidth };
  });
  expect(place.hidden).toBeLessThanOrEqual(1);
  expect(place.extra).toBeLessThan(18);
  expect(aside!.height - nav!.height - place.extra).toBeLessThan(100);
  expect(
    (await page.locator("#navigator-status").boundingBox())!.height - place.extra,
  ).toBeLessThan(64);
  // I22 intentionally replaces the historical pale solid selection with a
  // neutral anthracite gradient. Script/PDF color requirements above/below stay.
  const sceneSelection = await page.locator('#scenes button[aria-current="true"]')
    .evaluate(el => ({ image: getComputedStyle(el).backgroundImage, color: getComputedStyle(el).color }));
  expect(sceneSelection.image).toMatch(/^linear-gradient\(/);
  for (const stop of ["rgb(57, 67, 77)", "rgb(43, 50, 58)", "rgb(34, 40, 47)"])
    expect(sceneSelection.image).toContain(stop);
  expect(sceneSelection.color).toBe("rgb(238, 238, 238)");
  const result = await page.evaluate(async (doc) => {
    const { output } = await import("/Stromscript/src/output.ts" as string);
    const p = await output(doc, "classic");
    return {
      pages: p.pageCount,
      roles: p.placements.filter(
        (v: any) => v.text === "ROLLE" && v.color === "#000000",
      ),
      labels: p.placements.filter((v: any) => v.text === "CAST:"),
      leaked: p.placements.some((v: any) =>
        /CASTINGNOTIZ|PRODUKTIONSNOTIZ/.test(v.text),
      ),
    };
  }, big);
  expect(result.pages).toBeGreaterThan(25);
  expect(result.roles).toHaveLength(800);
  expect(result.roles.every((r: any) => r.font === "bold")).toBe(true);
  expect(
    result.labels.every(
      (r: any) => r.font === "regular" && r.color === "#0000CC" && r.size === 12,
    ),
  ).toBe(true);
  expect(result.leaked).toBe(false);
  await shot(page, "Grossprojekt-Web", info.project.name);
});
test("Tatsächliche Verwaltungsansichten und alternative Schauplatzansicht", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 1600, height: 1000 });
  await open(page);
  await shot(page, "Editor-Grossprojekt-Web", info.project.name);
  await management(page);
  await shot(page, "Rollen-Web", info.project.name);
  await page.getByRole("tab", { name: "Casting & Besetzung", exact: true }).click();
  await shot(page, "Casting-Uebersicht-Web", info.project.name);
  await role(page, big.project.roleOrder[12]);
  await page
    .locator("#casting-table tbody tr")
    .first()
    .getByRole("button")
    .first()
    .click();
  await shot(page, "Casting-Details-Web", info.project.name);
  await page.getByRole("tab", { name: "Aufnahmestand", exact: true }).click();
  await shot(page, "Koordination-Web", info.project.name);
  await backToScript(page);
  await page.getByText("Datei", { exact: true }).click();
  await page.locator("#file-project-menu > summary").focus();
  await page.keyboard.press("ArrowRight");
  await page.locator("#locations").click();
  await expect(page.locator("#location-table tbody tr")).toHaveCount(25);
  await page.getByLabel("Schauplätze filtern").fill("25");
  await expect(page.locator("#location-table tbody tr:visible")).toHaveCount(1);
});
