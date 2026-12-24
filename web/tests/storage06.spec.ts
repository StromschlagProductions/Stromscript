import { writingDevice } from "../writing-device";
import { test, expect, type Page } from "@playwright/test";
import { readFileSync, mkdirSync } from "node:fs";
import {
  fakeGoogle,
  ready,
  connect,
  manager,
  manualSync,
  type Stored,
} from "./helpers/drive";
import { makeRevision, metadata, canonical } from "../src/sync-protocol";
const fixture = JSON.parse(
  readFileSync("../shared/fixtures/studio-v1.json", "utf8"),
);
async function importScript(page: Page, name = "CALVARIA.fountain") {
  await page.locator("#file").setInputFiles({
    name,
    mimeType: "text/plain",
    buffer: Buffer.from(
      ".INT. SYNTHETISCHER TES RAUM – NACHT\n\n@MARA\n\nNur synthetischer Prüftext.\n",
    ),
  });
  await expect(page.getByRole("tab", { selected: true })).toContainText(
    name.replace(/\.[^.]+$/, ""),
  );
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
}
async function save(page: Page, first = false) {
  await expect(page.locator("#save")).toBeEnabled();
  await page.locator(".tiptap").press("Control+s");
  if (first) {
    const d = page.getByRole("dialog", {
      name: "Speichern unter",
      exact: true,
    });
    await expect(d.getByLabel("Geräteabgleich")).toBeChecked();
    await d.getByRole("button", { name: "Speichern", exact: true }).click();
  }
}
test("Import → Strg+S → Drive; native aktuelle Datei, Kopie ohne neue Zuordnung, schließen und auf anderem Gerät öffnen", async ({
  page,
  browser,
}) => {
  const files = new Map<string, Stored>();
  const google = await fakeGoogle(page, files);
  await ready(page);
  await importScript(page);
  await save(page, true);
  const login = page.getByRole("dialog", {
    name: "Google Drive verbinden",
    exact: true,
  });
  await login
    .getByRole("button", { name: "Mit Google anmelden", exact: true })
    .click();
  await expect(page.locator("#sync-status")).not.toContainText(
    "Auf Drive gespeichert",
  );
  const storage = page.getByRole("dialog", {
    name: "Google-Drive-Speicherort",
    exact: true,
  });
  await storage
    .getByRole("button", { name: "Speicherort speichern", exact: true })
    .click();
  await expect(page.locator("#sync-status")).toContainText(
    "Auf Drive gespeichert",
  );
  await expect(page.locator("#drive-account-status")).toHaveText(
    "✓ Drive verbunden",
  );
  const current = [...files.values()].filter(
    (f) => f.meta.appProperties?.ssRole === "current",
  );
  expect(current).toHaveLength(1);
  expect(current[0].meta.name).toBe("CALVARIA.stromscript");
  expect(current[0].revision.format).toBe("stromscript");
  expect(current[0].revision.application).toBeUndefined();
  expect(files.get(current[0].meta.parents[0])!.meta.name).toBe("Projekte");
  expect(google.uploads).toBe(1);
  await page.getByText("Datei", { exact: true }).click();
  const downloaded = page.waitForEvent("download");
  await page.locator("#download-copy").click();
  const copy = await downloaded;
  expect(copy.suggestedFilename()).toBe("CALVARIA.stromscript");
  const stream = await copy.createReadStream();
  const chunks = [];
  for await (const chunk of stream!) chunks.push(chunk);
  expect(JSON.parse(Buffer.concat(chunks).toString())).toEqual(
    current[0].revision,
  );
  await page
    .getByRole("button", { name: "CALVARIA schließen", exact: true })
    .click();
  await expect(
    page.getByRole("dialog", { name: "Änderungen speichern", exact: true }),
  ).toHaveCount(0);
  const other = await browser.newContext({storageState:writingDevice});
  const second = await other.newPage();
  await fakeGoogle(second, files);
  await ready(second);
  await connect(second);
  const d = await manager(second);
  await d
    .getByRole("heading", { name: "CALVARIA", exact: true })
    .locator("..")
    .getByRole("button", { name: "Öffnen", exact: true })
    .click();
  await expect(second.locator(".tiptap")).toContainText(
    "Nur synthetischer Prüftext.",
  );
  await expect(second.locator("#sync-status")).toContainText(
    "Auf Drive gespeichert",
  );
  expect(
    [...files.values()].filter(
      (f) => f.meta.appProperties?.ssRole === "current",
    ),
  ).toHaveLength(1);
  await other.close();
});
test("Lokale Zielwahl, unabhängige Downloadkopie, Speichern/Verwerfen/Abbrechen und letzte Projekte", async ({
  page,
}) => {
  await ready(page);
  await importScript(page, "LOKALES TESTPROJEKT.txt");
  await page.locator(".tiptap").press("Control+s");
  const d = page.getByRole("dialog", { name: "Speichern unter", exact: true });
  await d.getByLabel("Geräteabgleich").uncheck();
  await d.getByRole("button", { name: "Speichern", exact: true }).click();
  await expect(page.locator("#sync-status")).toHaveText("✓ Lokal gesichert");
  await expect(page.locator("#drive-account-status")).toContainText(
    "Nicht verbunden",
  );
  await page.locator(".tiptap").press("Control+End");
  await page.locator(".tiptap").pressSequentially(" AUTOMATISCH LOKAL");
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  await expect(page.locator("#sync-status")).toHaveText("✓ Lokal gesichert");
  await page.locator(".tiptap").pressSequentially(" UNGESICHERT");
  await expect(page.locator(".tiptap")).toContainText("UNGESICHERT");
  await expect(page.locator("#sync-status")).toHaveText("✓ Lokal gesichert");
  await page.locator(".tiptap").pressSequentially(" BEI ABBRUCH BEHALTEN");
  await page
    .getByRole("button", { name: "LOKALES TESTPROJEKT schließen", exact: true })
    .click();
  const close = page.getByRole("dialog", {
    name: "Änderungen speichern",
    exact: true,
  });
  await close.getByRole("button", { name: "Abbrechen", exact: true }).click();
  await expect(page.locator(".tiptap")).toContainText("UNGESICHERT");
  await expect(page.locator("#sync-status")).toHaveText("✓ Lokal gesichert");
  await page.locator(".tiptap").pressSequentially(" ZU VERWERFEN");
  await page
    .getByRole("button", { name: "LOKALES TESTPROJEKT schließen", exact: true })
    .click();
  await close.getByRole("button", { name: "Verwerfen", exact: true }).click();
  await page.getByText("Datei", { exact: true }).click();
  await page.locator("#recent-projects").click();
  await page
    .getByRole("group", { name: "Letzte Projekte", exact: true })
    .getByRole("button", { name: /LOKALES TESTPROJEKT/ })
    .click();
  await expect(page.locator(".tiptap")).not.toContainText("ZU VERWERFEN");
  await expect(page.locator(".tiptap")).toContainText(
    "Nur synthetischer Prüftext.",
  );
  await page.locator(".tiptap").press("Control+End");
  await page.locator(".tiptap").pressSequentially(" BESTÄTIGT");
  await page
    .getByRole("button", { name: "LOKALES TESTPROJEKT schließen", exact: true })
    .click();
  await close.getByRole("button", { name: "Speichern", exact: true }).click();
  await expect(close).toHaveCount(0);
  await page.reload();
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
});
test("Fehlgeschlagene Drive-Speicherung schließt keinen Reiter und wird niemals als grüne Sicherung dargestellt", async ({
  page,
}) => {
  const google = await fakeGoogle(page);
  await ready(page);
  await connect(page);
  await importScript(page);
  await save(page, true);
  await expect(page.locator("#sync-status")).toContainText(
    "Auf Drive gespeichert",
  );
  google.denyWrites(true);
  await page.locator(".tiptap").press("Control+End");
  await page.locator(".tiptap").pressSequentially(" BLEIBT ERHALTEN");
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  await page
    .getByRole("button", { name: "CALVARIA schließen", exact: true })
    .click();
  await page
    .getByRole("dialog", { name: "Änderungen speichern", exact: true })
    .getByRole("button", { name: "Speichern", exact: true })
    .click();
  const fail = page.getByRole("dialog", {
    name: "Speichern nicht abgeschlossen",
    exact: true,
  });
  await expect(fail).toBeVisible();
  await fail.getByRole("button", { name: "Schließen", exact: true }).click();
  await expect(page.getByRole("tab", { selected: true })).toContainText(
    "CALVARIA",
  );
  await expect(page.locator(".tiptap")).toContainText("BLEIBT ERHALTEN");
  await expect(page.locator("#sync-status")).not.toContainText(
    "Auf Drive gespeichert",
  );
  google.denyWrites(false);
  await save(page);
  await expect(page.locator("#sync-status")).toContainText(
    "Auf Drive gespeichert",
  );
});
test("Änderungen während eines gehaltenen Uploads und Offline-Neustart bleiben vollständig erhalten", async ({
  page,
  context,
}) => {
  const google = await fakeGoogle(page);
  await ready(page);
  await connect(page);
  await importScript(page);
  await save(page, true);
  await expect(page.locator("#sync-status")).toContainText(
    "Auf Drive gespeichert",
  );
  google.holdNextUpload();
  await page.locator(".tiptap").press("Control+End");
  await page.locator(".tiptap").pressSequentially(" VOR UPLOAD");
  await save(page);
  await expect.poll(() => google.held).toBe(true);
  await page.locator(".tiptap").pressSequentially(" WÄHREND UPLOAD");
  google.releaseUpload();
  await expect(page.locator("#sync-status")).toContainText(
    "Auf Drive gespeichert",
  );
  const current = () =>
    [...google.files.values()].find(
      (f) => f.meta.appProperties?.ssRole === "current",
    )!.revision;
  expect(JSON.stringify(current())).toContain("WÄHREND UPLOAD");
  await context.setOffline(true);
  await page.locator(".tiptap").pressSequentially(" OFFLINE BLEIBT");
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  await expect(page.locator("#sync-status")).toContainText("Drive ausstehend");
  await context.setOffline(false);
  await page.reload();
  await expect(page.locator(".tiptap")).toContainText("OFFLINE BLEIBT");
  await expect(page.locator("#drive-account-status")).toContainText(
    "Nicht verbunden",
  );
  await expect(page.locator("#sync-status")).not.toContainText(
    "Auf Drive gespeichert",
  );
  await connect(page);
  await manualSync(page);
  await expect(page.locator("#sync-status")).toContainText(
    "Auf Drive gespeichert",
  );
  expect(JSON.stringify(current())).toContain("OFFLINE BLEIBT");
});
test("Alte UUID-Ordner werden nach verlorener Umstellungsantwort fortgesetzt; native Dateien und Historien bleiben erhalten", async ({
  page,
}) => {
  const google = await fakeGoogle(page);
  const id = "60000000-0000-4000-8000-000000000001";
  const a = makeRevision(id, fixture, "ALTES HÖRSPIEL", []),
    b = makeRevision(id, fixture, "ALTES HÖRSPIEL", [a.revisionId]);
  const folder = (id: string, name: string, role: string, parent: string) => ({
    id,
    name,
    mimeType: "application/vnd.google-apps.folder",
    parents: [parent],
    appProperties: { ssApp: "stromscript", ssRole: role },
    capabilities: { canAddChildren: true },
  });
  for (const meta of [
    folder("old-root", "STROMSCRIPT", "workspace", "root"),
    folder("old-projects", "Projekte", "projects", "old-root"),
    folder("old-project", id, "project", "old-projects"),
    folder("old-versions", "Versionen", "revisions", "old-project"),
  ])
    google.files.set(meta.id, { meta });
  for (const [n, r] of [a, b].entries())
    google.files.set("old-" + n, {
      meta: {
        id: "old-" + n,
        parents: ["old-versions"],
        ...metadata(r),
        name: r.name + " – " + r.revisionId + ".stromscript",
      },
      revision: structuredClone(r),
    });
  await ready(page);
  await connect(page);
  const d = await manager(page);
  google.failNextMove();
  await d
    .getByRole("heading", { name: "ALTES HÖRSPIEL", exact: true })
    .locator("..")
    .getByRole("button", { name: "Öffnen", exact: true })
    .click();
  await expect(page.locator("#sync-status")).toContainText("fehlgeschlagen");
  await manualSync(page);
  await expect(page.locator("#sync-status")).toContainText(
    "Auf Drive gespeichert",
  );
  expect(google.files.get("old-0")!.revision).toEqual(a);
  expect(google.files.get("old-1")!.revision).toEqual(b);
  expect(google.files.get("old-project")!.meta.parents).not.toContain(
    "old-projects",
  );
  const inProjects = [...google.files.values()].filter((f) =>
    f.meta.parents?.includes("old-projects"),
  );
  expect(inProjects).toHaveLength(1);
  expect(inProjects[0].meta.name).toBe("ALTES HÖRSPIEL.stromscript");
  expect(inProjects[0].revision).toEqual({...b.document,stromscriptNameCase:{schema:"stromscript/name-case",version:1,state:"complete"}});
  expect(
    [...google.files.values()].filter(
      (f) => f.meta.appProperties?.ssRole === "current",
    ),
  ).toHaveLength(1);
  expect(google.files.get("old-0")!.meta.name).not.toContain(a.revisionId);
});
test("Namenskollision schützt fremde Datei; Umbenennen behält aktuelle Datei-ID und alle Fassungen", async ({
  page,
}) => {
  const google = await fakeGoogle(page);
  await ready(page);
  await connect(page);
  await importScript(page);
  await save(page, true);
  await expect(page.locator("#sync-status")).toContainText(
    "Auf Drive gespeichert",
  );
  const current = [...google.files.values()].find(
    (f) => f.meta.appProperties?.ssRole === "current",
  )!;
  const originalId = current.meta.id;
  const foreign = {
    id: "foreign-file",
    name: "BELEGT.stromscript",
    mimeType: "application/json",
    parents: [current.meta.parents[0]],
  };
  google.files.set(foreign.id, {
    meta: structuredClone(foreign),
    revision: { unrelated: true },
  });
  await expect(page.locator("#save")).toBeEnabled();
  await page.locator(".tiptap").press("Control+Shift+s");
  const d = page.getByRole("dialog", { name: "Speichern unter", exact: true });
  await d.getByLabel("Projektname").fill("BELEGT");
  await d.getByRole("button", { name: "Speichern", exact: true }).click();
  await expect(
    page.getByRole("dialog", {
      name: "Speichern nicht abgeschlossen",
      exact: true,
    }),
  ).toBeVisible();
  expect(google.files.get("foreign-file")).toEqual({
    meta: foreign,
    revision: { unrelated: true },
  });
  expect(current.meta.name).toBe("CALVARIA.stromscript");
  await page
    .getByRole("dialog", { name: "Speichern nicht abgeschlossen", exact: true })
    .getByRole("button", { name: "Schließen", exact: true })
    .click();
  await expect(page.locator("#save")).toBeEnabled();
  await page.locator(".tiptap").press("Control+Shift+s");
  await d.getByLabel("Projektname").fill("FREIER NAME");
  await d.getByRole("button", { name: "Speichern", exact: true }).click();
  await expect(page.locator("#sync-status")).toContainText(
    "Auf Drive gespeichert",
  );
  expect(current.meta.id).toBe(originalId);
  expect(current.meta.name).toBe("FREIER NAME.stromscript");
  expect(google.uploads).toBeGreaterThanOrEqual(2);
});
test("Kontostatus nach Abmeldung und erneuter Browseröffnung täuscht keine aktive Verbindung vor", async ({
  page,
}) => {
  const google = await fakeGoogle(page);
  await ready(page);
  await connect(page);
  await expect(page.locator("#drive-account-status")).toHaveText(
    "✓ Drive verbunden",
  );
  await expect(page.locator("#sync-status")).toHaveText(
    "◷ Auf diesem Gerät gesichert · noch nicht in Drive oder als Datei",
  );
  const d = await manager(page);
  page.once("dialog", (a) => a.accept());
  await d
    .getByRole("button", {
      name: "Verbindung auf diesem Gerät trennen",
      exact: true,
    })
    .click();
  await expect(page.locator("#drive-account-status")).toHaveText(
    "○ Nicht verbunden",
  );
  await page.reload();
  await expect(page.locator("#drive-account-status")).toHaveText(
    "○ Nicht verbunden",
  );
  expect(google.uploads).toBe(0);
});
test("Tabwechsel während der ersten Drive-Zuordnung schreibt keine fremde Dokumentidentität in den aktiven Reiter", async ({
  page,
}) => {
  const google = await fakeGoogle(page);
  await ready(page);
  await connect(page);
  await importScript(page, "ERSTES.fountain");
  const result = await page.evaluate(async () => {
    const w = await import("/Stromscript/src/workspace.ts" as string),
      d = await import("/Stromscript/src/drive-workspace.ts" as string),
      m = await import("/Stromscript/src/model.ts" as string);
    const first = w.activeEntry();
    w.addDocument(
      {
        format: "stromscript",
        version: 1,
        blocks: [
          {
            id: m.newId(),
            kind: 1,
            runs: [["ZWEITES SYNTHETISCHES DOKUMENT", false, false]],
          },
        ],
      },
      "ZWEITES",
    );
    const second = w.activeEntry();
    w.activate(first.id);
    const saving = d.saveToDrive(first);
    queueMicrotask(() => w.activate(second.id));
    await saving;
    w.capture();
    return {
      active: w.activeEntry().id,
      second: second.id,
      firstDrive: first.drive?.documentId,
      secondIdentity: second.document.documentId,
      secondDrive: second.drive,
    };
  });
  expect(result.active).toBe(result.second);
  expect(result.secondIdentity).not.toBe(result.firstDrive);
  expect(result.secondDrive).toBeUndefined();
  await expect(page.locator(".tiptap")).toHaveText(
    "ZWEITES SYNTHETISCHES DOKUMENT",
  );
  const current = [...google.files.values()].find(
    (f) => f.meta.appProperties?.ssRole === "current",
  )!;
  expect(current.meta.name).toBe("ERSTES.stromscript");
  expect(JSON.stringify(current.revision)).toContain(
    "Nur synthetischer Prüftext.",
  );
});
test("Verwerfen stoppt einen noch nicht gestarteten Drive-Upload; erneutes Öffnen lädt den bestätigten Cloud-Stand", async ({
  page,
}) => {
  const google = await fakeGoogle(page);
  await ready(page);
  await connect(page);
  await importScript(page);
  await save(page, true);
  await expect(page.locator("#sync-status")).toContainText(
    "Auf Drive gespeichert",
  );
  await expect(page.locator("#save")).toBeEnabled();
  await page.locator(".tiptap").press("Control+End");
  await page.locator(".tiptap").pressSequentially(" NUR VERWORFENE ÄNDERUNG");
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  await page
    .getByRole("button", { name: "CALVARIA schließen", exact: true })
    .click();
  await page
    .getByRole("dialog", { name: "Änderungen speichern", exact: true })
    .getByRole("button", { name: "Verwerfen", exact: true })
    .click();
  await manualSync(page);
  expect(google.uploads).toBe(1);
  const current = [...google.files.values()].find(
    (f) => f.meta.appProperties?.ssRole === "current",
  )!;
  expect(JSON.stringify(current.revision)).not.toContain(
    "NUR VERWORFENE ÄNDERUNG",
  );
  await page.getByText("Datei", { exact: true }).click();
  await page.locator("#recent-projects").click();
  await page
    .getByRole("group", { name: "Letzte Projekte", exact: true })
    .getByRole("button", { name: /CALVARIA/ })
    .click();
  await expect(page.locator(".tiptap")).toContainText(
    "Nur synthetischer Prüftext.",
  );
  await expect(page.locator(".tiptap")).not.toContainText(
    "NUR VERWORFENE ÄNDERUNG",
  );
  await expect(page.locator("#sync-status")).toContainText(
    "Auf Drive gespeichert",
  );
  expect(google.uploads).toBe(1);
});
