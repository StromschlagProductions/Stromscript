import { test, expect, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { fakeGoogle, ready, connect } from "./helpers/drive";
const fixture = JSON.parse(
  readFileSync("../shared/fixtures/studio-v1.json", "utf8"),
);
async function setup(page: Page) {
  const google = await fakeGoogle(page);
  await ready(page);
  await page.evaluate(async (document) => {
    const { DriveApi } = await import(
      "/Stromscript/src/drive-client.ts" as string
    );
    const { makeRevision } = await import(
      "/Stromscript/src/sync-protocol.ts" as string
    );
    const api = new DriveApi(() => "SYNTHETIC_ACCESS_TOKEN");
    const root = await api.configureStorage({
      mode: "auto",
      parent: "",
      ids: ["root", "marker"],
    });
    const id = "62000000-0000-4000-8000-000000000001";
    const folder = await api.projectFolder(root.id, id, [
      "projects",
      "history",
    ]);
    const revision = makeRevision(id, document, "SYNTHETISCH", []);
    await api.putNew("revision-1", folder, revision);
    const plan = ["projects", "history", "current"];
    await api.publishCurrent(revision, folder, plan);
    (window as any).drive062 = { api, revision, folder, plan, makeRevision };
  }, fixture);
  return google;
}
async function next(page: Page) {
  await page.evaluate(async () => {
    const s = (window as any).drive062;
    const document = structuredClone(s.revision.document);
    document.blocks
      .at(-1)
      .runs.push([" Weitere synthetische Änderung.", false, false]);
    s.revision = s.makeRevision(
      s.revision.documentId,
      document,
      "SYNTHETISCH",
      [s.revision.revisionId],
    );
    s.count = (s.count ?? 1) + 1;
    await s.api.putNew("revision-" + s.count, s.folder, s.revision);
  });
}
async function publish(page: Page) {
  return page.evaluate(async () => {
    const s = (window as any).drive062;
    try {
      const result = await s.api.publishCurrent(s.revision, s.folder, s.plan);
      return { id: result.fileId, status: 200, message: "" };
    } catch (e: any) {
      return { id: "", status: e.status, message: e.message };
    }
  });
}
test("062: create and repeated updates with no v3 HTTP ETag, v2 JSON guard and one stable file", async ({
  page,
}) => {
  const google = await setup(page);
  google.files.get("current")!.meta.appProperties.futureProperty = "KEEP";
  for (let i = 0; i < 3; i++) {
    await next(page);
    expect((await publish(page)).id).toBe("current");
  }
  expect(google.currentWrites).toBe(3);
  expect(google.files.get("current")!.meta.appProperties.futureProperty).toBe(
    "KEEP",
  );
  expect(
    [...google.files.values()].filter(
      (f) => f.meta.appProperties?.ssRole === "current",
    ),
  ).toHaveLength(1);
  expect(google.uploads).toBe(4);
});
test("062: unavailable guard never writes; retry preserves current ID and existing history", async ({
  page,
}) => {
  const google = await setup(page);
  await next(page);
  const original = structuredClone(google.files.get("current")!.revision);
  google.omitGuard(true);
  expect((await publish(page)).message).toContain("keinen sicheren Dateistand");
  expect(google.currentWrites).toBe(0);
  expect(google.files.get("current")!.revision).toEqual(original);
  google.omitGuard(false);
  expect((await publish(page)).id).toBe("current");
  expect(google.uploads).toBe(2);
});
test("062: weak, wildcard and malformed validators cannot authorize a replacement", async ({
  page,
}) => {
  const google = await setup(page);
  await next(page);
  for (const value of ["*", 'W/"weak"', '""', "unquoted", '"bad\nvalue"']) {
    google.guardValue(value);
    expect((await publish(page)).message).toContain(
      "keinen sicheren Dateistand",
    );
  }
  expect(google.currentWrites).toBe(0);
  google.guardValue(undefined);
  expect((await publish(page)).id).toBe("current");
});
test("062: concurrent change rejects atomic update with 412; safe retry and lost-response recovery", async ({
  page,
}) => {
  const google = await setup(page);
  await next(page);
  const original = structuredClone(google.files.get("current")!);
  google.raceNextCurrent();
  expect((await publish(page)).status).toBe(412);
  expect(google.currentWrites).toBe(0);
  expect(google.files.get("current")!.revision).toEqual(original.revision);
  expect(google.files.get("current")!.meta.appProperties).toEqual(
    original.meta.appProperties,
  );
  expect((await publish(page)).id).toBe("current");
  await next(page);
  google.failNextCurrentResponse();
  expect((await publish(page)).status).not.toBe(200);
  expect(google.currentWrites).toBe(2);
  google.omitGuard(true); // Already committed bytes need no second write or validator.
  expect((await publish(page)).id).toBe("current");
  expect(google.currentWrites).toBe(2);
  expect(google.uploads).toBe(3);
});
test("062: external current content and divergent history remain untouched", async ({
  page,
}) => {
  const google = await setup(page);
  await next(page);
  google.files
    .get("current")!
    .revision.blocks.at(-1)
    .runs.push([" EXTERN", false, false]);
  const external = structuredClone(google.files.get("current")!.revision);
  expect((await publish(page)).message).toContain("außerhalb");
  expect(google.files.get("current")!.revision).toEqual(external);
  expect(google.currentWrites).toBe(0);
  await page.evaluate(async () => {
    const s = (window as any).drive062;
    const branch = s.makeRevision(
      s.revision.documentId,
      s.revision.document,
      "SYNTHETISCH",
      s.revision.parents,
    );
    await s.api.putNew("parallel-revision", s.folder, branch);
  });
  expect((await publish(page)).message).toContain("Konflikt");
  expect(google.uploads).toBe(3);
  expect(google.currentWrites).toBe(0);
});
test("062: failed current publication survives reload and saves without reimport or duplicate", async ({
  page,
}) => {
  const google = await fakeGoogle(page);
  await ready(page);
  await connect(page);
  const editor = page.locator(".tiptap");
  await editor.click();
  await editor.press("End");
  await editor.type("SYNTHETISCHER SPEICHERTEST");
  await editor.press("Control+s");
  const d = page.getByRole("dialog", { name: "Speichern unter", exact: true });
  await d.getByRole("button", { name: "Speichern", exact: true }).click();
  await expect(page.locator("#sync-status")).toContainText(
    "Auf Drive gespeichert",
  );
  const current = [...google.files.values()].find(
    (f) => f.meta.appProperties?.ssRole === "current",
  )!;
  const id = current.meta.id,
    docId = current.meta.appProperties.ssDocument;
  google.omitGuard(true);
  await editor.press("End");
  await editor.type(" LOKALE FORTSETZUNG");
  await editor.press("Control+s");
  await expect(page.locator("#sync-status")).toContainText(
    "keinen sicheren Dateistand",
  );
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  google.omitGuard(false);
  await page.reload();
  await expect(editor).toContainText("LOKALE FORTSETZUNG");
  await connect(page);
  await expect(page.locator("#sync-status")).toContainText(
    "Auf Drive gespeichert",
  );
  const all = [...google.files.values()].filter(
    (f) => f.meta.appProperties?.ssRole === "current",
  );
  expect(all).toHaveLength(1);
  expect(all[0].meta.id).toBe(id);
  expect(all[0].meta.appProperties.ssDocument).toBe(docId);
  expect(JSON.stringify(all[0].revision)).toContain("LOKALE FORTSETZUNG");
  expect(google.uploads).toBe(2);
});
