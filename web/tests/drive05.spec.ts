import { test, expect, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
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
      const folder = q.includes(
        "mimeType='application/vnd.google-apps.folder'",
      );
      const doc = q.match(/key='ssDocument' and value='([^']+)'/);
      return send({
        files: [...files.values()]
          .filter((f) =>
            folder
              ? f.meta.mimeType === "application/vnd.google-apps.folder"
              : !!f.revision && (!doc || f.revision.documentId === doc[1]),
          )
          .map((f) => f.meta),
      });
    }
    if (u.pathname === "/drive/v3/files" && method === "POST") {
      folders++;
      const meta = {
        ...request.postDataJSON(),
        id: `folder-${folders}`,
        createdTime: "2026-01-01T00:00:00Z",
      };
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
      return !f?.revision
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
  expect(google.folders).toBe(1);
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
  expect(google.folders).toBe(1);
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
