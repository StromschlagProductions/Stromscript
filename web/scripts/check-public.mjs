import { chromium, expect } from "@playwright/test";
import { readFile, mkdir, writeFile } from "node:fs/promises";
const url = process.env.STROM_PUBLIC_URL;
if (!url) throw Error("STROM_PUBLIC_URL fehlt");
await mkdir("public-check", { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
});
try {
  const page = await browser.newPage({
      viewport: { width: 1600, height: 1000 },
    }),
    errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.emulateMedia({ colorScheme: "dark" });
  const response = await page.goto(url, {
    waitUntil: "networkidle",
    timeout: 45000,
  });
  if (!response?.ok())
    throw Error(`Öffentliche Seite lieferte HTTP ${response?.status()}`);
  await expect(page).toHaveTitle("STROMSCRIPT");
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await expect(page.locator("#kind option:not([disabled])")).toHaveCount(8);
  await expect(page.locator("#document-tabs")).toBeVisible();
  for (const id of ["casting", "cover", "reports"])
    await expect(page.locator("#" + id + " svg")).toBeVisible();
  const iconResponse = await page.request.get(new URL("favicon.ico", url).href);
  if (
    !iconResponse.ok() ||
    !(await iconResponse.body()).equals(
      await readFile("../assets/stromscript.ico"),
    )
  )
    throw Error(
      "Das öffentliche Favicon stimmt nicht mit dem Windows-Icon überein.",
    );
  await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute(
    "sizes",
    "180x180",
  );
  const manifest = await (
    await page.request.get(new URL("manifest.webmanifest", url).href)
  ).json();
  if (manifest.name !== "STROMSCRIPT" || manifest.icons.length < 2)
    throw Error("Öffentliches Web-App-Manifest fehlt.");
  for (const size of [16, 32, 48, 180, 192, 512]) {
    const response = await page.request.get(
      new URL(`icons/stromscript-${size}.png`, url).href,
    );
    if (!response.ok()) throw Error("Ein öffentliches Web-Icon fehlt.");
    const bytes = await response.body();
    if (bytes.readUInt32BE(16) !== size || bytes.readUInt32BE(20) !== size)
      throw Error("Öffentliches Web-Icon hat eine falsche Größe.");
  }
  const palette = await page
    .locator("main")
    .evaluate((el) => getComputedStyle(el).backgroundColor);
  if (palette !== "rgb(232, 234, 236)")
    throw Error("Öffentliche Arbeitsfläche hat nicht die neutrale 0.5-Palette");
  const toolbarHeight = await page
    .locator(".refinement")
    .evaluate((el) => el.getBoundingClientRect().height);
  if (toolbarHeight > 60)
    throw Error("Öffentliche Symbolleiste ist nicht kompakt");
  await page.evaluate(() => document.fonts.ready);
  const branding = await page.locator(".toolbar-brand").evaluate((el) => {
    const title = el.querySelector("strong"),
      logo = el.querySelector("img");
    const text = getComputedStyle(title),
      bar = el.parentElement.getBoundingClientRect();
    return {
      font: text.fontFamily,
      weight: text.fontWeight,
      fontLoaded: document.fonts.check('700 20px "Selawik"'),
      logoHeight: logo.getBoundingClientRect().height,
      rightGap: bar.right - el.getBoundingClientRect().right,
      followsControls:
        el.getBoundingClientRect().left >=
        el.parentElement.querySelector("#view-mode").getBoundingClientRect()
          .right,
    };
  });
  if (
    !branding.font.includes("Selawik") ||
    branding.weight !== "700" ||
    !branding.fontLoaded ||
    branding.logoHeight !== 40 ||
    branding.rightGap > 20 ||
    !branding.followsControls
  )
    throw Error(
      "Branding ist nicht rechtsbündig in Selawik Bold mit 40px-Logo",
    );
  await expect(page.locator("footer")).toHaveCount(0);
  await expect(page.locator("#navigator-status")).toBeVisible();
  await expect(page.locator("#workspace-separator")).toBeVisible();
  await expect(page.locator(".toolbar-group")).toHaveCount(5);
  const entries = await page
    .locator("script[src]")
    .evaluateAll((nodes) => nodes.map((el) => new URL(el.src).pathname));
  if (
    process.env.STROM_EXPECTED_ENTRY &&
    !entries.includes(process.env.STROM_EXPECTED_ENTRY)
  )
    throw Error(
      "Öffentliches JavaScript stimmt nicht mit dem gerade bereitgestellten Build überein",
    );
  const fixture = await readFile("../shared/fixtures/studio-v1.json");
  await page.locator("#file").setInputFiles({
    name: "Öffentlicher-Test.stromscript",
    mimeType: "application/json",
    buffer: fixture,
  });
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  await expect(page.locator("#drive-account-status")).toContainText(
    "Nicht verbunden",
  );
  await expect(page.locator("#sync-status")).toHaveText(
    "○ Noch nicht gespeichert",
  );
  await expect(page.locator("#project-location")).toContainText(
    "Öffentlicher-Test",
  );
  await expect(page.locator("#save")).toHaveText("Speichern");
  await page.locator(".tiptap").press("Control+s");
  const saveDialog = page.getByRole("dialog", {
    name: "Speichern unter",
    exact: true,
  });
  await expect(saveDialog.getByLabel("Projektname")).toHaveValue(
    "Öffentlicher-Test",
  );
  await expect(saveDialog.getByLabel("Speicherziel")).toHaveValue("drive");
  await page.screenshot({ path: "public-check/Speichern-Web.png" });
  await saveDialog
    .getByRole("button", { name: "Abbrechen", exact: true })
    .click();
  await page.getByText("Datei", { exact: true }).click();
  await page.locator("#open").click();
  const openDialog = page.getByRole("dialog", { name: "Öffnen", exact: true });
  await expect(
    openDialog.getByRole("button", {
      name: "Google-Drive-Projekt öffnen",
      exact: true,
    }),
  ).toBeVisible();
  await page.screenshot({ path: "public-check/Oeffnen-Web.png" });
  await openDialog
    .getByRole("button", { name: "Abbrechen", exact: true })
    .click();
  await page.getByText("Ansicht", { exact: true }).click();
  await page.locator("#page-settings").click();
  const pageDialog = page.getByRole("dialog", {
    name: "Seitenumbrüche",
    exact: true,
  });
  await expect(
    pageDialog.getByLabel("Jede Szene auf einer neuen Seite beginnen"),
  ).not.toBeChecked();
  await page.screenshot({ path: "public-check/Seitenumbrueche-Web.png" });
  await pageDialog
    .getByRole("button", { name: "Abbrechen", exact: true })
    .click();
  await expect(page.locator("#scenes button")).toHaveCount(2);
  await expect(page.locator(".page-number")).toHaveCount(1);
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator(".scene-cast")).toHaveCount(2);
  await expect(page.locator(".scene-cast").first()).toContainText("BESETZUNG");
  await expect(page.locator("#quick-underline")).toBeVisible();
  await page.getByText("Datei", { exact: true }).click();
  await page.getByText("Bearbeiten", { exact: true }).hover();
  await expect(page.locator("nav > details[open]")).toHaveCount(1);
  await expect(page.locator("nav > details[open] > summary")).toHaveText(
    "Bearbeiten",
  );
  await page.keyboard.press("Escape");
  await expect(page.locator("nav > details[open]")).toHaveCount(0);
  await page.locator(".tiptap p").first().click();
  await page.screenshot({ path: "public-check/Web-Live.png" });
  await expect(
    page.locator("#sidebar-tools,#sidebar-collapse,.sidebar-splitter"),
  ).toHaveCount(0);
  const castStyle = await page
    .locator(".scene-cast")
    .first()
    .evaluate((el) => ({
      border: getComputedStyle(el).borderTopStyle,
      background: getComputedStyle(el).backgroundColor,
      color: getComputedStyle(el).color,
      prefixWeight: getComputedStyle(el.querySelector("strong")).fontWeight,
    }));
  expect(castStyle).toEqual({
    border: "none",
    background: "rgba(0, 0, 0, 0)",
    color: "rgb(0, 0, 204)",
    prefixWeight: "700",
  });
  const roleStyle = await page
    .locator('.tiptap p[data-kind="2"]')
    .first()
    .evaluate((el) => ({
      weight: getComputedStyle(el).fontWeight,
      color: getComputedStyle(el).color,
    }));
  expect(roleStyle).toEqual({ weight: "700", color: "rgb(0, 0, 0)" });
  const sidebar = await page
    .locator("aside")
    .evaluate((el) => getComputedStyle(el).backgroundColor);
  expect(sidebar).toBe("rgb(244, 245, 246)");
  const pagesProbe = JSON.parse(
    await readFile("../shared/fixtures/pages-061.json", "utf8"),
  );
  await page.locator("#file").setInputFiles({
    name: "Synthetische-Seitenpruefung.stromscript",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(pagesProbe)),
  });
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert", {
    timeout: 15000,
  });
  for (const profile of ["classic", "compact"]) {
    await page.selectOption("#profile", profile);
    await page.evaluate(() => document.fonts.ready);
    for (const zoom of [100, 125, 150, 200]) {
      await page.locator("#zoom").fill(String(zoom));
      await page.locator("#zoom").press("Tab");
      await page.evaluate(
        () =>
          new Promise((r) =>
            requestAnimationFrame(() => requestAnimationFrame(r)),
          ),
      );
      const surfaces = await page
        .locator(".page-surface")
        .evaluateAll((nodes) =>
          nodes.map((el) => {
            const b = el.getBoundingClientRect();
            return { x: b.x, width: b.width, top: b.top, bottom: b.bottom };
          }),
        );
      if (surfaces.length < 6)
        throw Error("Öffentliche mehrseitige Prüfung unvollständig");
      for (let i = 0; i < surfaces.length; i++) {
        const b = surfaces[i];
        if (
          Math.abs(b.width - (((210 * 96) / 25.4) * zoom) / 100) > 1 ||
          Math.abs(b.x - surfaces[0].x) > 1 ||
          Math.abs(b.bottom - b.top - (((297 * 96) / 25.4) * zoom) / 100) > 1 ||
          (i &&
            Math.abs(b.top - surfaces[i - 1].bottom - (22 * zoom) / 100) > 1)
        )
          throw Error(
            "Öffentliche A4-Seitenflächen sind nicht durchgängig rechteckig",
          );
      }
      await page.locator("main").evaluate(async (main) => {
        for (let y = 0; y <= main.scrollHeight; y += main.clientHeight * 0.8) {
          main.scrollTop = y;
          await new Promise((r) => requestAnimationFrame(r));
        }
      });
      for (const i of [1, 3]) {
        await page
          .locator(".page-surface")
          .nth(i)
          .evaluate((el) => {
            const main = document.querySelector("main");
            main.scrollTop +=
              el.getBoundingClientRect().top -
              main.getBoundingClientRect().top -
              190;
          });
        await page.screenshot({
          path: `public-check/Web-Live-Seiten-${profile}-Zoom${zoom}-Seite${i + 1}.png`,
        });
      }
    }
  }
  await page.selectOption("#profile", "classic");
  await page.locator("#zoom").fill("150");
  await page.locator("#zoom").press("Tab");
  await page.locator("#file").setInputFiles({
    name: "Synthetische-Klammerpruefung.stromscript",
    mimeType: "application/json",
    buffer: Buffer.from(
      JSON.stringify({
        ...pagesProbe,
        blocks: pagesProbe.blocks.slice(0, 2),
      }),
    ),
  });
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  await page.locator(".tiptap").press("Control+End");
  await page.locator(".tiptap").press("Tab");
  await expect(page.locator("#kind")).toHaveValue("4");
  await expect(
    page.locator('.tiptap p[data-kind="4"] .direction-bracket'),
  ).toHaveCount(2);
  await page.screenshot({
    path: "public-check/Web-Live-Leere-Spielanweisung.png",
    caret: "initial",
  });
  await page.locator(".tiptap").press("Enter");
  await expect(page.locator("#kind")).toHaveValue("3");
  await expect(page.locator('.tiptap p[data-kind="4"]')).toHaveCount(0);
  const bigBuffer = await readFile("../shared/fixtures/studio-042.json");
  const big = JSON.parse(bigBuffer);
  const coverFixture = JSON.parse(
    await readFile("../shared/fixtures/cover-043.json", "utf8"),
  );
  big.project.cover = JSON.parse(JSON.stringify(coverFixture.project.cover));
  big.project.cover.enabled = false;
  await page.locator("#file").setInputFiles({
    name: "Synthetisches-Grossprojekt.stromscript",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(big)),
  });
  await expect(page.locator("#scenes button")).toHaveCount(25);
  await page.locator(".status-display summary").click();
  await page.getByLabel("Take und Takezahl", { exact: true }).check();
  await page.locator(".status-display summary").click();
  await expect(page.locator("#navigator-statistics")).toContainText("800");
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: "public-check/Editor-Grossprojekt-Web.png" });
  await page
    .locator("aside")
    .screenshot({ path: "public-check/Szenennavigator-Web.png" });
  await page
    .locator(".scene-cast")
    .first()
    .screenshot({ path: "public-check/Besetzung-Web.png" });
  await page.locator("#casting").click();
  await expect(
    page.getByRole("tab", { name: "Rollen", exact: true }),
  ).toHaveAttribute("aria-selected", "true");
  await expect(page.locator("#role-table tbody tr")).toHaveCount(30);
  await page.screenshot({ path: "public-check/Rollen-Web.png" });
  const uiTypography = await page.evaluate(() => {
    const size = (selector) =>
      parseFloat(getComputedStyle(document.querySelector(selector)).fontSize);
    return {
      title: size(".management-header h2"),
      tab: size(".dialog-tabs button"),
      header: size("#role-table th"),
      role: size("#role-table td:first-child>span:not(.drag-handle)"),
      input: size(".management-tools input"),
      icon: parseFloat(
        getComputedStyle(document.querySelector(".row-action svg")).width,
      ),
    };
  });
  expect(uiTypography).toEqual({
    title: 22,
    tab: 16,
    header: 15,
    role: 17,
    input: 16,
    icon: 20,
  });
  await page.getByRole("tab", { name: "Casting", exact: true }).click();
  await expect(page.locator("#casting-overview tbody tr")).toHaveCount(30);
  const castingTypography = await page
    .locator("#casting-overview tbody td:first-child")
    .first()
    .evaluate((el) => {
      const s = getComputedStyle(el);
      return {
        fontSize: s.fontSize,
        fontWeight: s.fontWeight,
        textTransform: s.textTransform,
      };
    });
  expect(castingTypography).toEqual({
    fontSize: "17px",
    fontWeight: "700",
    textTransform: "uppercase",
  });
  await page.screenshot({ path: "public-check/Casting-Uebersicht-Web.png" });
  await page
    .locator(
      `#casting-overview tr[data-role-id="${big.project.roleOrder[12]}"]`,
    )
    .click();
  await page
    .locator("#casting-table tbody tr")
    .first()
    .getByRole("button")
    .first()
    .click();
  await page.screenshot({ path: "public-check/Casting-Details-Web.png" });
  await page.getByRole("tab", { name: "Koordination", exact: true }).click();
  await page.screenshot({ path: "public-check/Koordination-Web.png" });

  const closeDialog = async () => {
    await page
      .locator("dialog[open]")
      .getByRole("button", { name: "Schließen", exact: true })
      .click();
  };
  await closeDialog();
  for (const [id, file] of [
    ["cover", "Titelblatt-Web"],
    ["reports", "Berichte-Web"],
  ]) {
    await page.locator("#" + id).click();
    if (id === "cover")
      await expect(page.locator(".cover-visual-page")).toBeVisible();
    await page.screenshot({ path: `public-check/${file}.png` });
    await closeDialog();
  }
  await page.getByText("Werkzeuge", { exact: true }).click();
  await page.locator("#locations").click();
  await page.screenshot({ path: "public-check/Schauplaetze-Web.png" });
  await closeDialog();
  await page.getByText("Werkzeuge", { exact: true }).click();
  await page.locator("#format-colors").click();
  await page.screenshot({ path: "public-check/Formatfarben-Web.png" });
  await closeDialog();
  await page.getByText("Ansicht", { exact: true }).click();
  await page.locator("#ui-scale-settings").click();
  await page.screenshot({ path: "public-check/UI-Skalierung-Web.png" });
  await page.locator("#ui-scale-presets").selectOption("150");
  await page.locator("#ui-scale-close").click();
  await page.locator("#casting").click();
  await page.screenshot({ path: "public-check/Rollen-UI150-Web.png" });
  await closeDialog();
  await page.getByText("Ansicht", { exact: true }).click();
  await page.locator("#ui-scale-settings").click();
  await page.locator("#ui-scale-presets").selectOption("100");
  await page.locator("#ui-scale-close").click();
  await page.locator(".tiptap p").first().click({ button: "right" });
  await page
    .locator(".context-menu")
    .screenshot({ path: "public-check/Kontextmenue-Web.png" });
  await page.keyboard.press("Escape");
  await page.getByText("Datei", { exact: true }).click();
  await page.screenshot({ path: "public-check/Menue-Web.png" });
  await page.keyboard.press("Escape");
  for (const n of [100, 125, 150, 200]) {
    await page.getByText("Ansicht", { exact: true }).click();
    await page.locator("#ui-scale-settings").click();
    await page.locator("#ui-scale").fill(String(n));
    await page.locator("#ui-scale").press("Tab");
    const fits = await page.locator(".ui-scale-dialog").evaluate((el) => ({
      width: el.scrollWidth - el.clientWidth,
      height: el.scrollHeight - el.clientHeight,
    }));
    expect(fits.width).toBeLessThan(2);
    expect(fits.height).toBeLessThan(2);
    await page.screenshot({ path: `public-check/Skalierung-UI${n}-Web.png` });
    await page.locator("#ui-scale-close").click();
    expect(
      await page
        .locator(".brand-logo")
        .evaluate((el) => el.getBoundingClientRect().height),
    ).toBe(40);
    await page.screenshot({ path: `public-check/Editor-UI${n}-Web.png` });
  }
  await page.getByText("Ansicht", { exact: true }).click();
  await page.locator("#ui-scale-settings").click();
  await page.locator("#ui-scale").fill("100");
  await page.locator("#ui-scale").press("Tab");
  await page.locator("#ui-scale-close").click();
  await page.getByText("Datei", { exact: true }).click();
  await page.locator("#drive-documents").click();
  await page.screenshot({ path: "public-check/Google-Drive-Web.png" });
  await closeDialog();
  const separator = page.locator("#workspace-separator");
  await separator.press("End");
  expect((await page.locator("main").boundingBox()).width).toBeLessThan(2);
  await page.screenshot({ path: "public-check/Navigator-voll-Web.png" });
  await separator.press("Home");
  expect((await page.locator("aside").boundingBox()).width).toBe(0);
  await page.screenshot({ path: "public-check/Navigator-aus-Web.png" });
  for (let n = 0; n < 26; n++) await separator.press("ArrowLeft");
  await page.selectOption("#profile", "compact");
  await expect(page.locator(".tiptap")).toHaveAttribute(
    "contenteditable",
    "true",
  );
  await expect(page.locator("#font-required")).toHaveCount(0);
  await page.screenshot({
    path: "public-check/Kadaitcha-ohne-Installation-Web.png",
  });
  const compactPDF = page.waitForEvent("download");
  await page.locator("#pdf").click();
  await (await compactPDF).saveAs("public-check/Kadaitcha-Referenz-Web.pdf");
  await page.selectOption("#profile", "classic");
  const largeCastLines = await page.locator(".scene-cast").count();
  await page.locator("#file").setInputFiles({
    name: "Synthetische-Titelblattreferenz.stromscript",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(coverFixture)),
  });
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  const pdfDownload = page.waitForEvent("download");
  await page.locator("#pdf").click();
  await (await pdfDownload).saveAs("public-check/Titelblatt-Referenz-Web.pdf");
  const pickerPage = await browser.newPage();
  const pickerResponse = await pickerPage.goto(
    new URL("picker.html", url).href,
  );
  if (!pickerResponse?.ok())
    throw Error("Die veröffentlichte Windows-Ordnerauswahl fehlt.");
  await expect(pickerPage).toHaveTitle("STROMSCRIPT");
  await expect(pickerPage.locator("#message")).toContainText(
    "Ungültige oder abgelaufene Auswahl-Anfrage",
  );
  await pickerPage.close();
  // Verify writing in the delivered production bundle, not only the dev server.
  const longFixture = structuredClone(pagesProbe);
  longFixture.blocks = Array.from({ length: 12 }, (_, i) =>
    pagesProbe.blocks.map((b, j) => ({
      ...structuredClone(b),
      id: `63000000-0000-4000-8000-${String(i * pagesProbe.blocks.length + j + 1).padStart(12, "0")}`,
    })),
  ).flat();
  longFixture.sourceImport = {
    format: "synthetic-import",
    xml: "x".repeat(1024 * 1024),
  };
  await page
    .locator("#file")
    .setInputFiles({
      name: "SYNTHETISCH-LANG.stromscript",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(longFixture)),
    });
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert", {
    timeout: 60000,
  });
  await page.locator("#zoom").fill("150");
  await page.locator("#zoom").press("Tab");
  await expect(page.locator("#paper")).toHaveAttribute(
    "data-pagination",
    "ready",
    { timeout: 60000 },
  );
  const longPages = Number(
    await page.locator("#paper").getAttribute("data-pages"),
  );
  expect(longPages).toBeGreaterThanOrEqual(200);
  const writing063 = [];
  const dialogue = page.locator('.tiptap p[data-kind="3"]'),
    total = await dialogue.count();
  for (const fraction of [0.25, 0.5, 0.75]) {
    const paragraph = dialogue.nth(Math.floor(total * fraction));
    await paragraph.scrollIntoViewIfNeeded();
    const point = await paragraph.evaluate((el) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      const viewport = document.querySelector("main").getBoundingClientRect();
      const r = [...range.getClientRects()].find(
        (r) =>
          r.width > 30 &&
          r.height > 0 &&
          r.height < 40 &&
          r.top > viewport.top + 5 &&
          r.bottom < viewport.bottom - 5,
      );
      if (!r) throw Error("No visible synthetic text line");
      return { x: r.left + Math.min(70, r.width / 2), y: r.top + r.height / 2 };
    });
    await page.mouse.click(point.x, point.y);
    const before = await paragraph.evaluate((el) => {
      const sel = getSelection(),
        range = document.createRange();
      range.selectNodeContents(el);
      range.setEnd(sel.anchorNode, sel.anchorOffset);
      return { text: el.textContent, offset: range.toString().length };
    });
    const started = Date.now();
    await page.keyboard.type(" flott", { delay: 80 });
    const typeMs = Date.now() - started;
    await expect(paragraph).toHaveText(
      before.text.slice(0, before.offset) +
        " flott" +
        before.text.slice(before.offset),
    );
    await page.waitForTimeout(600);
    const stable = await page.evaluate(() => {
      const sel = getSelection(),
        r = sel.getRangeAt(0).getBoundingClientRect(),
        v = document.querySelector("main").getBoundingClientRect();
      return {
        visible: r.top >= v.top && r.bottom <= v.bottom,
        focused: document.activeElement?.classList.contains("tiptap"),
      };
    });
    expect(stable).toEqual({ visible: true, focused: true });
    await page.screenshot({
      path: `public-check/Web-Live-Langskript-${fraction}.png`,
      caret: "initial",
    });
    await page.keyboard.press("Control+z");
    await expect(paragraph).toHaveText(before.text);
    writing063.push({ fraction, typeMs, ...stable });
  }
  const evidence = {
    longWriting063: {
      pages: longPages,
      syntheticOnly: true,
      results: writing063,
    },
    castingTypography,
    branding,
    uiTypography,
    forcedLightUiInDarkBrowser: true,
    castStyle,
    roleStyle,
    sidebar,
    fixture: { scenes: 25, roles: 30, takes: 800 },
    requestedURL: url,
    finalURL: page.url(),
    status: response.status(),
    title: await page.title(),
    palette,
    toolbarHeight,
    castLines: largeCastLines,
    sidebar: await page
      .locator("aside")
      .evaluate((el) => getComputedStyle(el).backgroundColor),
    saveOpenAndPageDialogsVerified: true,
    disconnectedAndUnsavedStatusVerified: true,
    emptyParenthetical061Verified: true,
    multipageSurfaces061Verified: true,
    pageZoomSweep: [100, 125, 150, 200],
    pageProfiles: ["classic", "compact"],
    menusVerified: true,
    pickerPageVerified: true,
    faviconMatchesWindows: true,
    appleTouchIcon: true,
    underlineAvailable: true,
    entries,
    kindLabels: await page
      .locator("#kind option:not([disabled])")
      .allTextContents(),
    verifiedAt: new Date().toISOString(),
    errors,
  };
  await writeFile(
    "public-check/evidence.json",
    JSON.stringify(evidence, null, 2),
  );
  if (errors.length)
    throw Error(
      "JavaScript-Fehler auf der öffentlichen Seite: " + errors.join("; "),
    );
  console.log(JSON.stringify(evidence));
} finally {
  await browser.close();
}
