import { test, expect, type Page } from "@playwright/test";
import { readFileSync, mkdirSync } from "node:fs";
import {
  canonical,
  makeRevision,
  metadata,
  heads,
  decide,
  decodeRevision,
  infoFromFile,
} from "../src/sync-protocol";
const fixture = JSON.parse(
  readFileSync("../shared/fixtures/cover-043.json", "utf8"),
);
const id = "50000000-0000-4000-8000-000000000001";
function revision(
  parents: string[] = [],
  name = "SYNTHETISCHES DRIVE-PROJEKT",
) {
  return makeRevision(id, fixture, name, parents);
}
const common = JSON.parse(
  readFileSync("../shared/fixtures/sync-v1.json", "utf8"),
);
test("Gemeinsamer Drive-Vertrag stimmt mit den nativen Konfliktfällen überein", () => {
  for (const c of common.cases) {
    if (c.error) expect(() => heads(c.revisions, common.documentId)).toThrow();
    else {
      const tips = heads(c.revisions, common.documentId);
      expect(tips.map((r) => r.revisionId)).toEqual(c.heads);
      expect(decide(c.base, c.dirty, tips)).toBe(c.decision);
    }
  }
});
test("Unveränderliche Revisionen erkennen parallele Zweige, Auflösung, fehlende Eltern und doppelte Identitäten", () => {
  const a = revision(),
    b = revision([a.revisionId]),
    c = revision([a.revisionId]);
  const info = (r: any, fileId: string) =>
    infoFromFile({ id: fileId, ...metadata(r) });
  const graph = [info(a, "file-a"), info(b, "file-b"), info(c, "file-c")];
  expect(
    heads(graph, id)
      .map((r) => r.revisionId)
      .sort(),
  ).toEqual([b.revisionId, c.revisionId].sort());
  expect(decide(a.revisionId, true, heads(graph, id))).toBe("conflict");
  const resolved = revision([b.revisionId, c.revisionId]);
  graph.push(info(resolved, "file-resolved"));
  expect(heads(graph, id)).toEqual([info(resolved, "file-resolved")]);
  expect(decide(resolved.revisionId, false, heads(graph, id))).toBe(
    "unchanged",
  );
  expect(() => heads([info(b, "file-b")], id)).toThrow(/unvollständig/);
  expect(() =>
    heads([...graph, { ...info(b, "file-b"), name: "Andere Metadaten" }], id),
  ).toThrow(/widersprüchlich/);
  const loopA = { ...info(a, "file-a"), parents: [b.revisionId] },
    loopB = info(b, "file-b");
  expect(() => heads([loopA, loopB], id)).toThrow(/Zyklisch/);
  const decoded = decodeRevision(canonical(a), info(a, "file-a"));
  expect(decoded.document.project).toEqual(fixture.project);
  expect(decoded.document.blocks).toEqual(fixture.blocks);
  expect(() =>
    decodeRevision(canonical({ ...a, parents: [a.revisionId] })),
  ).toThrow();
});
type Stored = { meta: any; revision?: any };
async function fakeGoogle(page: Page) {
  const files = new Map<string, Stored>();
  let count = 0,
    folders = 0,
    uploads = 0,
    failUpload = false,
    account = "synthetic-account-a";
  await page.route("https://accounts.google.com/gsi/client", (route) =>
    route.fulfill({
      contentType: "application/javascript",
      body: `window.google={accounts:{oauth2:{initTokenClient:(o)=>{window.syntheticOAuth=o;return{requestAccessToken:()=>o.callback({access_token:'SYNTHETIC_ACCESS_TOKEN',expires_in:3600,scope:'https://www.googleapis.com/auth/drive.file'})}}}}};`,
    }),
  );
  await page.route("https://www.googleapis.com/**", async (route) => {
    const request = route.request(),
      u = new URL(request.url()),
      method = request.method();
    const send = (v: any, status = 200, headers: Record<string, string> = {}) =>
      route.fulfill({
        status,
        contentType: "application/json",
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Headers":
            "authorization,content-type,x-upload-content-type,x-upload-content-length",
          "Access-Control-Allow-Methods": "GET,POST,PUT,OPTIONS",
          "Access-Control-Expose-Headers": "Location",
          ...headers,
        },
        body: JSON.stringify(v),
      });
    if (method === "OPTIONS") return send({}, 200);
    expect(request.headers().authorization).toBe(
      "Bearer SYNTHETIC_ACCESS_TOKEN",
    );
    if (u.pathname.endsWith("/about"))
      return send({
        user: { permissionId: account, displayName: "Synthetisches Testkonto" },
      });
    if (u.pathname.endsWith("/generateIds"))
      return send({ ids: [`generated-${++count}`] });
    if (u.pathname === "/drive/v3/files" && method === "GET") {
      const q = u.searchParams.get("q") ?? "";
      const mime = q.match(/mimeType='([^']+)'/),
        parent = q.match(/'([^']+)' in parents/);
      const props = [...q.matchAll(/key='([^']+)' and value='([^']+)'/g)];
      return send({
        files: [...files.values()]
          .filter(
            (f) =>
              (!mime || f.meta.mimeType === mime[1]) &&
              (!parent || (f.meta.parents ?? ["root"]).includes(parent[1])) &&
              props.every((m) => f.meta.appProperties?.[m[1]] === m[2]),
          )
          .map((f) => f.meta),
      });
    }
    if (u.pathname === "/drive/v3/files" && method === "POST") {
      const value = request.postDataJSON();
      const isFolder = value.mimeType === "application/vnd.google-apps.folder";
      if (isFolder) folders++;
      const meta = {
        ...value,
        id: value.id || `folder-${folders}`,
        createdTime: new Date(
          Date.UTC(2026, 0, 1, 0, 0, files.size),
        ).toISOString(),
        ...(isFolder ? { capabilities: { canAddChildren: true } } : {}),
      };
      expect(files.has(meta.id)).toBe(false);
      files.set(meta.id, { meta });
      return send(meta);
    }
    if (u.pathname === "/upload/drive/v3/files" && method === "POST") {
      const meta = request.postDataJSON();
      expect(files.has(meta.id)).toBe(false);
      files.set(meta.id, { meta });
      return send({}, 200, {
        Location: `https://www.googleapis.com/upload/drive/v3/files?upload_id=${meta.id}`,
      });
    }
    if (u.pathname === "/upload/drive/v3/files" && method === "PUT") {
      uploads++;
      const key = u.searchParams.get("upload_id")!,
        record = files.get(key)!;
      record.revision = request.postDataJSON();
      if (failUpload) {
        failUpload = false;
        return route.abort("failed");
      }
      return send(record.meta);
    }
    const fileId = decodeURIComponent(u.pathname.split("/").at(-1)!);
    const f = files.get(fileId);
    if (method === "GET")
      return !f || (u.searchParams.get("alt") === "media" && !f.revision)
        ? send({}, 404)
        : send(u.searchParams.get("alt") === "media" ? f.revision : f.meta);
    throw Error(`Unzulässige Anfrage ${method} ${u.pathname}`);
  });
  return {
    files,
    get folders() {
      return folders;
    },
    get uploads() {
      return uploads;
    },
    failNextUpload() {
      failUpload = true;
    },
    setAccount(v: string) {
      account = v;
    },
  };
}
async function ready(page: Page) {
  await page.goto("./");
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
}
async function connect(page: Page) {
  await page.getByText("Datei", { exact: true }).click();
  await page.locator("#drive-connect").click();
  await page
    .getByRole("dialog", { name: "Google Drive verbinden", exact: true })
    .getByRole("button", { name: "Mit Google anmelden", exact: true })
    .click();
  await expect(
    page.getByRole("dialog", { name: "Google Drive verbinden", exact: true }),
  ).toHaveCount(0);
  const storage = page.getByRole("dialog", {
    name: "Google-Drive-Speicherort",
    exact: true,
  });
  // First setup is an explicit choice; reconnects reuse the account's stored location.
  const configured = await page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const r = indexedDB.open("keyval-store");
      r.onsuccess = () => resolve(r.result);
      r.onerror = () => reject(r.error);
    });
    const get = (k: string) =>
      new Promise<any>((resolve, reject) => {
        const r = db.transaction("keyval").objectStore("keyval").get(k);
        r.onsuccess = () => resolve(r.result);
        r.onerror = () => reject(r.error);
      });
    try {
      const a = await get("stromscript-drive-account-05");
      return !!(a && (await get(`stromscript-storage-05:${a.permissionId}`)));
    } finally {
      db.close();
    }
  });
  if (!configured) {
    await expect(storage).toBeVisible();
    await storage
      .getByRole("button", { name: "Speicherort speichern", exact: true })
      .click();
    await expect(storage).toHaveCount(0);
  }
}
async function manager(page: Page) {
  await page.getByText("Datei", { exact: true }).click();
  await page.locator("#drive-documents").click();
  return page.getByRole("dialog", {
    name: "Google Drive – gemeinsame Dokumente",
    exact: true,
  });
}
async function manualSync(page: Page) {
  await page.getByText("Datei", { exact: true }).click();
  await page.locator("#drive-sync").click();
}
test("Drive übernimmt vollständiges Projekt, bestätigt Daten, verwendet Ordner erneut und speichert keine Tokens", async ({
  page,
}) => {
  const google = await fakeGoogle(page);
  await ready(page);
  await page.locator("#file").setInputFiles({
    name: "Synthetisches Projekt.stromscript",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(fixture)),
  });
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  await connect(page);
  const d = await manager(page);
  await d
    .getByRole("button", {
      name: "Aktuelles lokales Dokument nach Drive übernehmen",
      exact: true,
    })
    .click();
  await expect(page.locator("#sync-status")).toHaveText("Synchronisiert");
  expect(google.folders).toBe(4);
  expect(google.uploads).toBe(1);
  const first = [...google.files.values()].find((f) => f.revision)!.revision;
  expect(first.document.project).toEqual(
    expect.objectContaining({ cover: fixture.project.cover }),
  );
  expect(first.document.blocks).toEqual(fixture.blocks);
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Schließen", exact: true })
    .click();
  await page.locator(".tiptap").press("Control+End");
  await page.locator(".tiptap").pressSequentially(" NEUER SYNTHETISCHER STAND");
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  await manualSync(page);
  await expect(page.locator("#sync-status")).toHaveText("Synchronisiert");
  expect(google.folders).toBe(4);
  expect(google.uploads).toBe(2);
  expect([...google.files.values()].filter((f) => f.revision)).toHaveLength(2);
  const storage = await page.evaluate(async () => {
    const { get } = await import(
      "/Stromscript/node_modules/.vite/deps/idb-keyval.js" as string
    );
    return JSON.stringify({
      local: { ...localStorage },
      workspace: await get("stromscript-workspace-04"),
      account: await get("stromscript-drive-account-05"),
    });
  });
  expect(storage).not.toContain("SYNTHETIC_ACCESS_TOKEN");
  await page.reload();
  await expect(page.locator("#sync-status")).toHaveText(
    "Google-Anmeldung erforderlich",
  );
  await connect(page);
  await expect(page.locator("#sync-status")).toHaveText("Synchronisiert");
  expect(google.uploads).toBe(2);
});
test("Uploadunterbrechung behält dauerhafte Revision; Wiederholung erzeugt keine doppelte Datei", async ({
  page,
}) => {
  const google = await fakeGoogle(page);
  await ready(page);
  await connect(page);
  google.failNextUpload();
  const d = await manager(page);
  await d
    .getByRole("button", {
      name: "Aktuelles lokales Dokument nach Drive übernehmen",
      exact: true,
    })
    .click();
  await expect(page.locator("#sync-status")).toContainText("nicht erreichbar");
  expect(google.uploads).toBe(1);
  await page.reload();
  await connect(page);
  await expect(page.locator("#sync-status")).toHaveText("Synchronisiert");
  expect(google.uploads).toBe(1);
  expect([...google.files.values()].filter((f) => f.revision)).toHaveLength(1);
});
test("Andere entfernte Fassung plus lokale Änderungen bleiben als Konflikt vollständig erhalten", async ({
  page,
}) => {
  const google = await fakeGoogle(page);
  await ready(page);
  await connect(page);
  const d = await manager(page);
  await d
    .getByRole("button", {
      name: "Aktuelles lokales Dokument nach Drive übernehmen",
      exact: true,
    })
    .click();
  await expect(page.locator("#sync-status")).toHaveText("Synchronisiert");
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Schließen", exact: true })
    .click();
  const first = [...google.files.values()].find((f) => f.revision)!.revision;
  const other = makeRevision(
    first.documentId,
    first.document,
    "Synthetischer entfernter Stand",
    [first.revisionId],
  );
  other.document.blocks[0].runs = [
    ["ENTFERNTE SYNTHETISCHE FASSUNG", false, false],
  ];
  google.files.set("remote-change", {
    meta: { id: "remote-change", ...metadata(other) },
    revision: other,
  });
  await page
    .locator(".tiptap")
    .pressSequentially("LOKALE SYNTHETISCHE FASSUNG");
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  await manualSync(page);
  await expect(page.locator("#sync-status")).toHaveText(
    "Synchronisationskonflikt",
  );
  await expect(page.locator(".tiptap")).toContainText(
    "LOKALE SYNTHETISCHE FASSUNG",
  );
  expect(google.uploads).toBe(1);
  const ui = await manager(page);
  await ui
    .getByRole("button", { name: "Konfliktfassungen prüfen", exact: true })
    .first()
    .click();
  await expect(page.getByRole("dialog")).toContainText(
    "Keine Fassung wurde automatisch überschrieben",
  );
});

test("Speicherortwahl verwendet den offiziellen Picker, erhält fremde Ordner und bindet Projektversionen dauerhaft", async ({
  page,
}) => {
  const google = await fakeGoogle(page);
  await page.addInitScript(() =>
    localStorage.setItem(
      "stromscript-picker-api-key",
      "obsolete-local-setting",
    ),
  );
  const foreign = {
    id: "foreign-folder",
    name: "MEIN VORHANDENER ORDNER",
    mimeType: "application/vnd.google-apps.folder",
    parents: ["root"],
    capabilities: { canAddChildren: true },
  };
  google.files.set(foreign.id, { meta: structuredClone(foreign) });
  await page.route("https://apis.google.com/js/api.js", (route) =>
    route.fulfill({
      contentType: "application/javascript",
      body: `window.gapi={load:(_,o)=>{
    const p={ViewId:{FOLDERS:'folders'},Action:{CANCEL:'cancel',PICKED:'picked'}};
    p.DocsView=class{constructor(id){window.pickerView={id}}setIncludeFolders(v){window.pickerView.include=v;return this}setSelectFolderEnabled(v){window.pickerView.select=v;return this}setMimeTypes(v){window.pickerView.mime=v;return this}};
    p.PickerBuilder=class{setAppId(v){window.pickerAppId=v;return this}setDeveloperKey(v){return this}setOAuthToken(v){return this}setOrigin(v){return this}setLocale(v){return this}setTitle(v){return this}addView(v){return this}setCallback(cb){this.cb=cb;return this}build(){const cb=this.cb;return{dispose(){},setVisible(){setTimeout(()=>cb({action:'picked',docs:[{id:'foreign-folder'}]}),0)}}}};
    window.google.picker=p;o.callback();}};`,
    }),
  );
  await ready(page);
  await connect(page);
  let d = await manager(page);
  await d
    .getByRole("button", {
      name: "Aktuelles lokales Dokument nach Drive übernehmen",
      exact: true,
    })
    .click();
  await expect(page.locator("#sync-status")).toHaveText("Synchronisiert");
  const first = [...google.files.values()].find((f) => f.revision)!;
  const oldFolder = first.meta.parents[0];
  await d
    .getByRole("button", {
      name: "Speicherort einrichten / ändern …",
      exact: true,
    })
    .click();
  const storage = page.getByRole("dialog", {
    name: "Google-Drive-Speicherort",
    exact: true,
  });
  await page.setViewportSize({ width: 900, height: 1000 });
  await page.evaluate(() =>
    document.documentElement.style.setProperty("--ui-scale", "2"),
  );
  await expect
    .poll(() => storage.evaluate((e) => e.scrollWidth - e.clientWidth))
    .toBeLessThanOrEqual(1);
  if (process.env.STROM_SHOTS) {
    mkdirSync(process.env.STROM_SHOTS, { recursive: true });
    await storage.screenshot({
      path: process.env.STROM_SHOTS + "/Google-Speicherort-UI200-Web.png",
    });
  }
  await page.evaluate(() =>
    document.documentElement.style.setProperty("--ui-scale", "1"),
  );
  await page.setViewportSize({ width: 1600, height: 1000 });
  if (process.env.STROM_SHOTS) {
    mkdirSync(process.env.STROM_SHOTS, { recursive: true });
    await storage.screenshot({
      path: process.env.STROM_SHOTS + "/Google-Speicherort-Web.png",
    });
  }
  await storage
    .getByLabel("Speicherort", { exact: true })
    .selectOption("existing");
  await expect(
    storage.getByText("Picker-Konfiguration", { exact: true }),
  ).toHaveCount(0);
  await expect(storage.getByRole("textbox")).toHaveCount(0);
  expect(
    await page.evaluate(async () => {
      const { pickerKey } = await import(
        "/Stromscript/src/drive-picker.ts" as string
      );
      return /^AIza[A-Za-z0-9_-]{35}$/.test(pickerKey());
    }),
  ).toBe(true);
  await storage
    .getByRole("button", {
      name: "Ordner mit Google Picker auswählen",
      exact: true,
    })
    .click();
  await expect(storage).toBeVisible();
  await expect(storage).toContainText("Ausgewählt: MEIN VORHANDENER ORDNER");
  expect(
    await page.evaluate(() => ({
      view: (window as any).pickerView,
      app: (window as any).pickerAppId,
    })),
  ).toEqual({
    view: {
      id: "folders",
      include: true,
      select: true,
      mime: "application/vnd.google-apps.folder",
    },
    app: "241094215529",
  });
  await storage
    .getByRole("button", { name: "Speicherort speichern", exact: true })
    .click();
  await expect(storage).toHaveCount(0);
  expect(google.files.get(foreign.id)!.meta).toEqual(foreign);
  d = page.getByRole("dialog", {
    name: "Google Drive – gemeinsame Dokumente",
    exact: true,
  });
  await d
    .getByRole("button", { name: "Aktuelles Dokument umbenennen", exact: true })
    .click({ trial: true });
  page.once("dialog", (dialog) => dialog.accept("NEUER SYNTHETISCHER NAME"));
  await d
    .getByRole("button", { name: "Aktuelles Dokument umbenennen", exact: true })
    .click();
  await expect
    .poll(() => [...google.files.values()].filter((f) => f.revision).length)
    .toBe(2);
  expect(
    [...google.files.values()]
      .filter((f) => f.revision)
      .map((f) => f.meta.parents[0]),
  ).toEqual([oldFolder, oldFolder]);
  d = page.getByRole("dialog", {
    name: "Google Drive – gemeinsame Dokumente",
    exact: true,
  });
  await d
    .getByRole("button", { name: "Neues Drive-Dokument", exact: true })
    .click();
  await expect
    .poll(() => [...google.files.values()].filter((f) => f.revision).length)
    .toBe(3);
  const last = [...google.files.values()].filter((f) => f.revision).at(-1)!;
  const versions = google.files.get(last.meta.parents[0])!.meta,
    project = google.files.get(versions.parents[0])!.meta,
    projects = google.files.get(project.parents[0])!.meta;
  expect(projects.parents).toEqual([foreign.id]);
  expect(google.files.get(foreign.id)!.meta).toEqual(foreign);
  // Read back the account-wide preference with a fresh API instance, independent of local settings.
  const found = await page.evaluate(async () => {
    const { DriveApi } = await import(
      "/Stromscript/src/drive-client.ts" as string
    );
    return new DriveApi(() => "SYNTHETIC_ACCESS_TOKEN").storage();
  });
  expect(found).toEqual({ id: foreign.id, name: foreign.name });
});

test("Picker-Rückkanal akzeptiert ausschließlich die native lokale Rückgabeadresse", async ({
  page,
}) => {
  let requests = 0;
  await page.route("https://accounts.google.com/**", (route) => {
    requests++;
    return route.abort();
  });
  const args = new URLSearchParams({
    callback: "https://example.com/collect",
    state: "A".repeat(43),
    account: "synthetic",
  });
  await page.goto("./picker.html#" + args);
  await expect(page.locator("#message")).toContainText(
    "Ungültige oder abgelaufene Auswahl-Anfrage",
  );
  await expect(page.locator("#connect")).toBeDisabled();
  expect(requests).toBe(0);
  expect(await page.evaluate(() => location.hash)).toBe("");
  await page.goto("./picker.html");
  await expect(page.locator("#message")).toContainText(
    "Ungültige oder abgelaufene Auswahl-Anfrage",
  );
  await expect(page.locator("#connect")).toBeDisabled();
  expect(requests).toBe(0);
});
