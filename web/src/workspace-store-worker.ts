import { commitWorkspace } from "./workspace-commit";
import type { StoreRequest, StoreResponse } from "./workspace-store";

self.addEventListener("message", async (event: MessageEvent<StoreRequest>) => {
  const { id, key, snapshot, expected, commit } = event.data;
  let response: StoreResponse;
  try {
    await commitWorkspace(key, snapshot, expected, commit);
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
