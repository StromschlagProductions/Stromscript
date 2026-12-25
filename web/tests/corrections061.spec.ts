import { selectLayoutProfile } from "./helpers/menus";
import { openFileSubmenu } from "./helpers/menus";
import { test, expect, type Page } from "@playwright/test";
import { readFileSync, mkdirSync } from "node:fs";
import { roleSuggestions } from "../src/role-suggestions";
import {
  fakeGoogle,
  ready,
  connect,
  manager,
  manualSync,
} from "./helpers/drive";
const ids = (n: number) =>
  `61000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const cases = JSON.parse(
  readFileSync("tests/fixtures/role-prefix-web.json", "utf8"),
);
const draft = () => ({
  format: "stromscript",
  version: 2,
  blocks: [
    {
      id: ids(1),
      kind: 0,
      runs: [["INT. SYNTHETISCHES STUDIO – TAG", false, false]],
    },
    ...["DARIUS", "IRMGARD", "DARIUS"].flatMap((n, i) => [
      {
        id: ids(2 + i * 2),
        kind: 2,
        role: ids(n === "DARIUS" ? 9001 : 9002),
        runs: [[n, false, false]],
      },
      {
        id: ids(3 + i * 2),
        kind: 3,
        runs: [["Synthetischer Text.", false, false]],
      },
    ]),
    { id: ids(9), kind: 2, runs: [] },
  ],
});
async function load(page: Page, doc: any, name = "SYNTHETISCH.stromscript") {
  await page.locator("#file").setInputFiles({
    name,
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(doc)),
  });
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert", {
    timeout: 15000,
  });
}
async function data(page: Page) {
  return page.evaluate(async () => {
    const { editor } = await import("/Stromscript/src/main.ts" as string);
    const { fromEditor } = await import("/Stromscript/src/model.ts" as string);
    return fromEditor(editor.getJSON());
  });
}
async function shot(page: Page, name: string) {
  if (process.env.STROM_SHOTS) {
    mkdirSync(process.env.STROM_SHOTS, { recursive: true });
    await page.screenshot({
      path: `${process.env.STROM_SHOTS}/${name}.png`,
      caret: "initial",
    });
  }
}
test("061 Gesprächskontext: gemeinsamer Vertrag, Präfix und zurückgesetzter Szenenkontext", () => {
  for (const c of cases.suggestions)
    expect(roleSuggestions(c.prefix, c.recent, c.known)).toEqual(c.expected);
});
test("061 Tastaturzustände: Übernahme bleibt Rolle, nächstes Tab Spielanweisung, Cursor sofort zwischen Klammern", async ({
  page,
}) => {
  await ready(page);
  for (const profile of ["classic", "compact"]) {
    await load(page, draft());
    await selectLayoutProfile(page, profile);
    const editor = page.locator(".tiptap");
    await editor.press("Control+End");
    await expect(page.locator("#suggestions")).toBeHidden();
    await editor.pressSequentially("I");
    await expect(page.locator("#suggestions button").first()).toHaveText(
      "IRMGARD",
    );
    await editor.press("Tab");
    await expect(editor.locator("p").last()).toHaveAttribute("data-kind", "2");
    await expect(editor.locator("p").last()).toHaveText("IRMGARD");
    await expect(page.locator("#suggestions")).toBeHidden();
    await editor.press("Tab");
    const direction = editor.locator("p").last();
    await expect(direction).toHaveAttribute("data-kind", "4");
    await expect(direction.locator(".direction-bracket")).toHaveCount(2);
    const caret = await page.evaluate(async () => {
      const { editor } = await import("/Stromscript/src/main.ts" as string);
      const p = editor.view.dom.lastElementChild!;
      const [open, close] = [...p.querySelectorAll(".direction-bracket")].map(
        (e) => e.getBoundingClientRect(),
      );
      const c = editor.view.coordsAtPos(editor.state.selection.from);
      const s = getSelection()!;
      return {
        x: c.left,
        openRight: open.right,
        closeLeft: close.left,
        openY: open.top,
        closeY: close.top,
        kind: editor.state.selection.$from.parent.attrs.kind,
        text: editor.state.selection.$from.parent.textContent,
        anchorOffset: s.anchorOffset,
        anchorNode: s.anchorNode?.nodeName,
      };
    });
    expect(caret.kind).toBe(4);
    expect(caret.text).toBe("");
    expect(caret.openY).toBe(caret.closeY);
    expect(caret.x).toBeGreaterThanOrEqual(caret.openRight - 1);
    expect(caret.x).toBeLessThanOrEqual(caret.closeLeft + 1);
    await shot(page, `Leere-Spielanweisung-${profile}-Web`);
    await editor.pressSequentially("leise");
    await expect(direction).toHaveText("leise");
    await editor.press("Enter");
    await expect(editor.locator("p").last()).toHaveAttribute("data-kind", "3");
    await editor.press("Control+6");
    await editor.pressSequentially("Da");
    await expect(page.locator("#suggestions button").first()).toHaveText(
      "DARIUS",
    );
    await editor.press("Enter");
    await expect(editor.locator("p").last()).toHaveAttribute("data-kind", "3");
    expect((await data(page)).blocks.at(-2).runs[0][0]).toBe("DA");
    await editor.press("Control+6");
    await editor.press("Control+Space");
    await expect(page.locator("#suggestions")).toBeHidden();
    await editor.pressSequentially("D");
    await expect(page.locator("#suggestions")).toBeVisible();
    await editor.press("ArrowDown");
    await editor.press("Escape");
    await expect(page.locator("#suggestions")).toBeHidden();
    await editor.press("Backspace");
    await editor.press("Shift+Tab");
    expect((await data(page)).blocks.at(-1).runs).toEqual([]);
    await editor.press("Control+6");
    await editor.pressSequentially("DARIUS");
    await editor.press("Tab");
    await expect(editor.locator("p").last()).toHaveAttribute("data-kind", "4");
    await editor.press("Enter");
    expect((await data(page)).blocks.at(-1).kind).toBe(3);
    expect((await data(page)).blocks.at(-1).runs).toEqual([]);
  }
});
function multipage() {
  return JSON.parse(readFileSync("../shared/fixtures/pages-061.json", "utf8"));
}

test("061 Vollständige A4-Rechtecke und durchgehende Zwischenräume auf allen Seiten bei 100/125/150/200, Bearbeitung und Splitter", async ({
  page,
}) => {
  test.setTimeout(90000);
  await page.setViewportSize({ width: 1600, height: 1000 });
  await ready(page);
  await load(page, multipage());
  const pdf = () =>
    page.evaluate(async () => {
      const { editor } = await import("/Stromscript/src/main.ts" as string);
      const { fromEditor } = await import(
        "/Stromscript/src/model.ts" as string
      );
      const { output } = await import("/Stromscript/src/output.ts" as string);
      const r = await output(
        fromEditor(editor.getJSON()),
        document.body.dataset.profile as any,
        undefined,
        undefined,
        { cover: false },
      );
      return { count: r.pageCount, placements: r.placements };
    });
  for (const profile of ["classic", "compact"]) {
    await selectLayoutProfile(page, profile);
    await page.evaluate(() => document.fonts.ready);
    await expect
      .poll(() => page.locator(".page-surface").count())
      .toBeGreaterThan(5);
    const before = await data(page),
      reference = await pdf();
    for (const zoom of [100, 125, 150, 200]) {
      await page.locator("#zoom").selectOption(String(zoom));
      await expect
        .poll(() =>
          page.locator("#script-frame").evaluate((e) => e.clientHeight),
        )
        .toBeGreaterThan(5000);
      const geometry = await page.locator("#paper").evaluate((p) => ({
        surfaces: [...p.querySelectorAll(".page-surface")].map((e) => {
          const b = e.getBoundingClientRect();
          return { x: b.x, width: b.width, top: b.top, bottom: b.bottom };
        }),
        spacers: [...p.querySelectorAll(".page-break")].map((e) => ({
          background: getComputedStyle(e).backgroundColor,
          margin: getComputedStyle(e).marginLeft,
        })),
        pages: Number((p as HTMLElement).dataset.pages),
      }));
      expect(geometry.surfaces).toHaveLength(geometry.pages);
      for (let i = 0; i < geometry.pages; i++) {
        const b = geometry.surfaces[i];
        expect(b.x).toBeCloseTo(geometry.surfaces[0].x, 1);
        expect(b.width).toBeCloseTo((((210 * 96) / 25.4) * zoom) / 100, 0);
        expect(b.bottom - b.top).toBeCloseTo(
          (((297 * 96) / 25.4) * zoom) / 100,
          0,
        );
        if (i)
          expect(b.top - geometry.surfaces[i - 1].bottom).toBeCloseTo(
            (22 * zoom) / 100,
            0,
          );
      }
      for (const s of geometry.spacers) {
        expect(s.background).toBe("rgba(0, 0, 0, 0)");
        expect(s.margin).toBe("0px");
      }
      await page.locator("main").evaluate(async (element) => {
        const main = element as HTMLElement;
        for (let y = 0; y <= main.scrollHeight; y += main.clientHeight * 0.8) {
          main.scrollTop = y;
          await new Promise<void>((resolve) =>
            requestAnimationFrame(() => resolve()),
          );
        }
      });
      for (let i = 1; i < geometry.pages; i++) {
        await page
          .locator(".page-surface")
          .nth(i)
          .evaluate((e) => {
            const m = document.querySelector("main")!;
            m.scrollTop +=
              e.getBoundingClientRect().top -
              m.getBoundingClientRect().top -
              170;
          });
        if ([1, 3, geometry.pages - 1].includes(i))
          await shot(
            page,
            `Seitenuebergang-${profile}-Zoom${zoom}-Seite${i + 1}-Web`,
          );
      }
      await page.setViewportSize({ width: 1250, height: 850 });
      await page.locator("#workspace-separator").press("ArrowLeft");
      await page.setViewportSize({ width: 1600, height: 1000 });
    }
    expect((await data(page)).blocks).toEqual(before.blocks);
    expect(await pdf()).toEqual(reference);
  }
  await page.locator(".tiptap").press("Control+End");
  await page.locator(".tiptap").pressSequentially(" GEÄNDERT");
  await expect
    .poll(() => page.locator(".page-surface").count())
    .toBeGreaterThan(5);
  await shot(page, "Seiten-nach-Bearbeitung-Web");
});
test("061 Aktive Verbindung, Trennung, historische Daten und Tokenablauf ohne falsche Speicherbestätigung", async ({
  page,
}) => {
  await fakeGoogle(page);
  await ready(page);
  await connect(page);
  const open = async () => {
    await page.getByText("Datei", { exact: true }).click();
    await openFileSubmenu(page, "Google Drive"); await page.locator("#drive-connect").click();
    return page.getByRole("dialog", {
      name: "Google Drive verbinden",
      exact: true,
    });
  };
  let d = await open();
  await expect(d.locator(".drive-connection-state")).toContainText(
    "✓ Mit Google Drive verbunden",
  );
  await expect(
    d.getByRole("button", { name: "Mit Google anmelden", exact: true }),
  ).toBeHidden();
  await expect(
    d.getByRole("button", { name: "Konto wechseln", exact: true }),
  ).toBeVisible();
  await expect(page.locator("#sync-status")).not.toContainText(
    "Auf Drive gespeichert",
  );
  await shot(page, "Google-Verbunden-Web");
  await d
    .getByRole("button", { name: "Verbindung trennen", exact: true })
    .click();
  await expect(d.locator(".drive-connection-state")).toHaveText(
    "Nicht mit Google Drive verbunden",
  );
  await expect(d).toContainText("keine aktive Verbindung");
  await expect(page.locator("#drive-connect")).toHaveText(
    "Verbinden …",
  );
  await shot(page, "Google-Getrennt-Web");
  await d.getByRole("button", { name: "Schließen", exact: true }).click();
  await connect(page);
  await page.clock.install();
  await page.clock.fastForward(3600000);
  d = await open();
  await expect(d.locator(".drive-connection-state")).toHaveText(
    "Anmeldung abgelaufen",
  );
  await expect(
    d.getByRole("button", { name: "Mit Google anmelden", exact: true }),
  ).toBeVisible();
  await shot(page, "Google-Abgelaufen-Web");
});
test("061 Drive-Speicherregression: Trennung erhält Zuordnung, Offlineänderungen und Fassungen; Konto B darf nichts hochladen", async ({
  page,
}) => {
  const google = await fakeGoogle(page);
  await page.addInitScript(() =>
    localStorage.setItem("stromscript-drive-auto-sync", "false"),
  );
  await ready(page);
  await connect(page);
  await load(page, draft(), "DRIVE-REGRESSION.stromscript");
  await page.locator(".tiptap").press("Control+s");
  let d = page.getByRole("dialog", { name: "Speichern unter", exact: true });
  await d.getByRole("button", { name: "Speichern", exact: true }).click();
  await expect(page.locator("#sync-status")).toContainText(
    "Auf Drive gespeichert",
  );
  const before = await page.evaluate(async () => {
    const { activeEntry } = await import(
      "/Stromscript/src/workspace.ts" as string
    );
    return structuredClone(activeEntry());
  });
  const count = google.files.size;
  d = await manager(page);
  page.once("dialog", (a) => a.accept());
  await d
    .getByRole("button", {
      name: "Verbindung auf diesem Gerät trennen",
      exact: true,
    })
    .click();
  await page.locator(".tiptap").press("Control+End");
  await page.locator(".tiptap").pressSequentially(" OFFLINE ERHALTEN");
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  await connect(page);
  await manualSync(page);
  await expect(page.locator("#sync-status")).toContainText(
    "Auf Drive gespeichert",
  );
  expect(google.files.size).toBe(count + 1);
  expect(google.uploads).toBe(2);
  const after = await page.evaluate(async () => {
    const { activeEntry } = await import(
      "/Stromscript/src/workspace.ts" as string
    );
    return structuredClone(activeEntry());
  });
  expect(after.id).toBe(before.id);
  expect(after.drive.documentId).toBe(before.drive.documentId);
  expect(after.drive.accountId).toBe(before.drive.accountId);
  await page.getByText("Datei", { exact: true }).click();
  await expect(page.locator("#save")).toHaveText("Speichern");
  await openFileSubmenu(page, "Google Drive"); await page.locator("#drive-connect").click();
  d = page.getByRole("dialog", { name: "Google Drive verbinden", exact: true });
  google.setAccount("synthetic-account-b");
  await d.getByRole("button", { name: "Konto wechseln", exact: true }).click();
  const storage = page.getByRole("dialog", {
    name: "Google-Drive-Speicherort",
    exact: true,
  });
  if (await storage.count())
    await storage
      .getByRole("button", { name: "Abbrechen", exact: true })
      .click();
  await expect(page.locator("#drive-account-status")).toHaveText(
    "✓ Drive verbunden",
  );
  await manualSync(page);
  expect(google.uploads).toBe(2);
  await expect(page.locator("#sync-status")).toContainText(
    "anderen Google-Konto",
  );
  expect((await data(page)).blocks.at(-1).runs[0][0]).toContain(
    "OFFLINE ERHALTEN",
  );
});

test("061 Kontoverbindung erst nach bestätigter Kontoprüfung; Auswahl-Enter übernimmt keinen Vorschlag", async ({
  page,
}) => {
  await fakeGoogle(page);
  let release!: () => void;
  const held = new Promise<void>((r) => (release = r));
  let requested = false;
  await page.route(
    "https://www.googleapis.com/drive/v3/about?*",
    async (route) => {
      requested = true;
      await held;
      await route.fulfill({
        contentType: "application/json",
        body: JSON.stringify({
          user: {
            permissionId: "synthetic-account-a",
            displayName: "Synthetisches Testkonto",
          },
        }),
      });
    },
  );
  await ready(page);
  await page.getByText("Datei", { exact: true }).click();
  await openFileSubmenu(page, "Google Drive"); await page.locator("#drive-connect").click();
  const d = page.getByRole("dialog", {
    name: "Google Drive verbinden",
    exact: true,
  });
  await d
    .getByRole("button", { name: "Mit Google anmelden", exact: true })
    .click();
  await expect.poll(() => requested).toBe(true);
  await expect(page.locator("#drive-account-status")).toHaveText(
    "○ Drive nicht verbunden",
  );
  await expect(d.locator(".drive-connection-state")).toHaveText(
    "Nicht mit Google Drive verbunden",
  );
  release();
  await expect(page.locator("#drive-account-status")).toHaveText(
    "✓ Drive verbunden",
  );
  const storage = page.getByRole("dialog", {
    name: "Google-Drive-Speicherort",
    exact: true,
  });
  await storage
    .getByRole("button", { name: "Speicherort speichern", exact: true })
    .click();
  await expect(storage).toHaveCount(0);
  await load(page, draft());
  const e = page.locator(".tiptap");
  await e.press("Control+End");
  await e.pressSequentially("Da");
  await e.press("Shift+Home");
  const before = (await data(page)).blocks;
  await e.press("Tab");
  expect((await data(page)).blocks).toEqual(before);
  await e.press("Enter");
  const after = await data(page);
  expect(after.blocks.at(-1).kind).toBe(3);
  expect(after.blocks.at(-1).runs).toEqual([]);
});
