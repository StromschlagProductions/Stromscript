import { test, expect } from "@playwright/test";
import { ready } from "./helpers/drive";

test("063 local worker keeps complete snapshots and atomically rejects stale/parallel writers", async ({
  page,
}) => {
  await ready(page);
  const result = await page.evaluate(async () => {
    const { writeWorkspace } = await import(
      "/Stromscript/src/workspace-store.ts" as string
    );
    const { get } = await import(
      "/Stromscript/node_modules/idb-keyval/dist/index.js" as string
    );
    const key = "synthetic-store063-atomic";
    const snapshot = {
      version: 4,
      documents: {
        synthetic: {
          document: {
            documentId: "SYNTHETISCH",
            sourceImport: { xml: "x".repeat(1024 * 1024) },
          },
          drive: { pending: { revision: { revisionId: "synthetic-pending" } } },
          futureField: { versions: ["synthetic-history"] },
        },
      },
    };
    await writeWorkspace(key, snapshot, undefined, "synthetic-A");
    await writeWorkspace(key, snapshot, "synthetic-A", "synthetic-B");
    let stale = false;
    try {
      await writeWorkspace(
        key,
        { wrong: true },
        "synthetic-A",
        "synthetic-stale",
      );
    } catch {
      stale = true;
    }
    const before = await get(key);
    const parallel = await Promise.allSettled([
      writeWorkspace(
        key,
        { ...snapshot, winner: 1 },
        "synthetic-B",
        "synthetic-C",
      ),
      writeWorkspace(
        key,
        { ...snapshot, winner: 2 },
        "synthetic-B",
        "synthetic-D",
      ),
    ]);
    const saved = await get(key);
    return {
      stale,
      before: before.commit,
      exactBefore:
        JSON.stringify(before.documents) === JSON.stringify(snapshot.documents),
      accepted: parallel.filter((r) => r.status === "fulfilled").length,
      rejected: parallel.filter((r) => r.status === "rejected").length,
      commit: saved.commit,
      exactAfter:
        JSON.stringify(saved.documents) === JSON.stringify(snapshot.documents),
    };
  });
  expect(result).toMatchObject({
    stale: true,
    before: "synthetic-B",
    exactBefore: true,
    accepted: 1,
    rejected: 1,
    exactAfter: true,
  });
  expect(["synthetic-C", "synthetic-D"]).toContain(result.commit);
  await page.reload();
  await ready(page);
  expect(
    await page.evaluate(async () => {
      const { get } = await import(
        "/Stromscript/node_modules/idb-keyval/dist/index.js" as string
      );
      const { writeWorkspace } = await import(
        "/Stromscript/src/workspace-store.ts" as string
      );
      const key = "synthetic-store063-atomic",
        saved = await get(key);
      await writeWorkspace(
        key,
        { ...saved, resumed: true },
        saved.commit,
        "synthetic-E",
      );
      const next = await get(key);
      return {
        commit: next.commit,
        resumed: next.resumed,
        pending: next.documents.synthetic.drive.pending.revision.revisionId,
        history: next.documents.synthetic.futureField.versions,
      };
    }),
  ).toEqual({
    commit: "synthetic-E",
    resumed: true,
    pending: "synthetic-pending",
    history: ["synthetic-history"],
  });
});

test("063 lost worker acknowledgement retries the identical committed intent", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const NativeWorker = window.Worker;
    (window as any).workerIntents063 = [];
    window.Worker = class extends NativeWorker {
      constructor(url: string | URL, options?: WorkerOptions) {
        super(url, options);
        if (String(url).includes("workspace-store-worker")) {
          this.addEventListener(
            "message",
            (event) => {
              if ((window as any).dropAck063 && event.data.ok) {
                (window as any).dropAck063 = false;
                event.stopImmediatePropagation();
                this.dispatchEvent(
                  new ErrorEvent("error", {
                    message: "SYNTHETISCHER Antwortverlust",
                    cancelable: true,
                  }),
                );
              }
            },
            { capture: true },
          );
        }
      }
      postMessage(message: any) {
        if (message.key === "synthetic-store063-lost")
          (window as any).workerIntents063.push(message.commit);
        super.postMessage(message);
      }
    };
  });
  await ready(page);
  const result = await page.evaluate(async () => {
    const { get } = await import(
      "/Stromscript/node_modules/idb-keyval/dist/index.js" as string
    );
    const { writeWorkspace } = await import(
      "/Stromscript/src/workspace-store.ts" as string
    );
    (window as any).dropAck063 = true;
    await writeWorkspace(
      "synthetic-store063-lost",
      { project: "synthetic-identity", pending: "synthetic-upload" },
      undefined,
      "synthetic-intent",
    );
    return {
      saved: await get("synthetic-store063-lost"),
      intents: (window as any).workerIntents063,
    };
  });
  expect(result).toEqual({
    saved: {
      project: "synthetic-identity",
      pending: "synthetic-upload",
      commit: "synthetic-intent",
    },
    intents: ["synthetic-intent", "synthetic-intent"],
  });
});
