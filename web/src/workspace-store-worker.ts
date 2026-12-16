import { storeBackup, backupHeaders, readBackup } from "./backup-records";
import { commitWorkspace, commitWorkspacePatch } from "./workspace-commit";
import type { StoreRequest, StoreResponse } from "./workspace-store";

self.addEventListener("message", async (event: MessageEvent<StoreRequest>) => {
  const { id, key, snapshot, expected, commit, records, retainedFields } = event.data;
  let response: StoreResponse;
  try {
    const { operation, backup, backupId } = event.data;
    if (operation) {
      const value = operation === "backup-add" ? await storeBackup(backup!) :
        operation === "backup-list" ? await backupHeaders() : await readBackup(backupId!);
      self.postMessage({ id, ok: true, commit, value } satisfies StoreResponse);
      return;
    }
    if (records) await commitWorkspacePatch(key, snapshot, records, expected, commit, retainedFields);
    else await commitWorkspace(key, snapshot, expected, commit);
    response = { id, ok: true, commit };
  } catch (error) {
    response = {
      id,
      ok: false,
      message:
        error instanceof Error
          ? error.message
          : "Lokale Speicherung fehlgeschlagen.",
    };
  }
  self.postMessage(response);
});
