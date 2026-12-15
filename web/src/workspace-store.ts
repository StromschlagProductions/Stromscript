import { commitWorkspace, commitWorkspacePatch } from "./workspace-commit";

export interface StoreRequest {
  id: number;
  key: string;
  snapshot: object;
  expected?: string;
  commit: string;
  records?: Record<string, object>;
}
export type StoreResponse =
  | { id: number; ok: true; commit: string }
  | { id: number; ok: false; message: string };

class WorkerFailure extends Error {}
let worker: Worker | undefined;
let sequence = 0;
const pending = new Map<
  number,
  {
    resolve: (value: string) => void;
    reject: (error: Error) => void;
    timer: ReturnType<typeof setTimeout>;
  }
>();

function connection() {
  if (worker) return worker;
  let current: Worker;
  try {
    current = new Worker(
      new URL("./workspace-store-worker.ts", import.meta.url),
      {
        type: "module",
      },
    );
  } catch {
    throw new WorkerFailure("Lokaler Speicherprozess konnte nicht starten.");
  }
  worker = current;
  const failed = () => {
    if (worker !== current) return;
    worker = undefined;
    current.terminate();
    for (const request of pending.values()) {
      clearTimeout(request.timer);
      request.reject(
        new WorkerFailure("Lokaler Speicherprozess wurde unterbrochen."),
      );
    }
    pending.clear();
  };
  current.addEventListener("error", (event) => {
    event.preventDefault();
    failed();
  });
  current.addEventListener("messageerror", failed);
  current.addEventListener("message", (event: MessageEvent<StoreResponse>) => {
    if (worker !== current) return;
    const response = event.data;
    const request = pending.get(response.id);
    if (!request) return;
    pending.delete(response.id);
    clearTimeout(request.timer);
    if (response.ok) request.resolve(response.commit);
    else request.reject(new Error(response.message));
  });
  return current;
}

function request(payload: Omit<StoreRequest, "id">) {
  const current = connection();
  const id = ++sequence;
  return new Promise<string>((resolve, reject) => {
    const timer = setTimeout(() => {
      // Termination aborts an unfinished transaction. An already committed
      // intent is recognized by its commit ID when retried below.
      current.dispatchEvent(new Event("messageerror"));
    }, 30000);
    pending.set(id, { resolve, reject, timer });
    try {
      current.postMessage({ ...payload, id });
    } catch (error) {
      pending.delete(id);
      clearTimeout(timer);
      reject(error);
    }
  });
}

export async function writeWorkspace(
  key: string,
  snapshot: object,
  expected: string | undefined,
  commit: string,
  records?: Record<string, object>,
) {
  if (typeof Worker === "undefined") {
    if (records) await commitWorkspacePatch(key, snapshot, records, expected, commit);
    else await commitWorkspace(key, snapshot, expected, commit);
    return;
  }
  const payload = { key, snapshot, expected, commit, records };
  try {
    if ((await request(payload)) !== commit)
      throw new WorkerFailure("Ungültige Speicherbestätigung.");
  } catch (error) {
    if (!(error instanceof WorkerFailure)) throw error;
    // Retry the same frozen snapshot/intent, never an unconditional overwrite.
    if ((await request(payload)) !== commit)
      throw new WorkerFailure("Ungültige Speicherbestätigung.");
  }
}
