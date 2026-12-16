import { storeBackup, backupHeaders, readBackup } from "./backup-records";
import type { LocalBackup } from "./workspace";
import { commitWorkspace, commitWorkspacePatch } from "./workspace-commit";
import type { RetainedField } from "./workspace-commit";
export type { RetainedField } from "./workspace-commit";
import { get } from "idb-keyval";

export interface StoreRequest {
  id: number;
  key: string;
  snapshot: object;
  expected?: string;
  commit: string;
  records?: Record<string, object>;
  retainedFields?: Record<string, RetainedField[]>;
  operation?: "backup-add" | "backup-list" | "backup-read";
  backup?: LocalBackup;
  backupId?: string;
}
export type StoreResponse =
  | { id: number; ok: true; commit: string; value?: unknown }
  | { id: number; ok: false; message: string };

class WorkerFailure extends Error {}
let worker: Worker | undefined;
let sequence = 0;
const pending = new Map<
  number,
  {
    resolve: (value: { commit: string; value?: unknown }) => void;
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
    if (response.ok) request.resolve(response);
    else request.reject(new Error(response.message));
  });
  return current;
}

function request(payload: Omit<StoreRequest, "id">) {
  const current = connection();
  const id = ++sequence;
  return new Promise<{ commit: string; value?: unknown }>((resolve, reject) => {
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
  retainedFields?: Record<string, RetainedField[]>,
) {
  if (typeof Worker === "undefined") {
    if (records) await commitWorkspacePatch(key, snapshot, records, expected, commit, retainedFields);
    else await commitWorkspace(key, snapshot, expected, commit);
    return;
  }
  const payload = { key, snapshot, expected, commit, records, retainedFields };
  try {
    if ((await request(payload)).commit !== commit)
      throw new WorkerFailure("Ungültige Speicherbestätigung.");
  } catch (error) {
    if (!(error instanceof WorkerFailure)) throw error;
    // Retry the same frozen snapshot/intent, never an unconditional overwrite.
    try {
      if ((await request(payload)).commit !== commit)
        throw new WorkerFailure("Ungültige Speicherbestätigung.");
    } catch (retryError) {
      // Both acknowledgements can be lost AFTER the same atomic commit. The
      // schema-5 manifest is small; verify that unique intent directly before
      // declaring it uncertain. Never change the expected head or overwrite.
      if (retryError instanceof WorkerFailure && (await get(key))?.commit === commit) return;
      throw retryError;
    }
  }
}

let backupTail: Promise<unknown> = Promise.resolve();
export function backupOperation<T = unknown>(operation: NonNullable<StoreRequest["operation"]>, backup?: LocalBackup, backupId?: string): Promise<T> {
  const frozen = backup ? { ...backup } : undefined;
  const run = () => executeBackupOperation<T>(operation, frozen, backupId);
  if (operation !== "backup-add") return run();
  // Keep author-owned immutable snapshot references while queued, rather than
  // cloning every large backup into the worker at once. Recovery can interleave.
  const result = backupTail.then(run);
  backupTail = result.then(() => undefined, () => undefined);
  return result;
}
async function executeBackupOperation<T>(operation: NonNullable<StoreRequest["operation"]>, backup?: LocalBackup, backupId?: string): Promise<T> {
  if (typeof Worker === "undefined") {
    if (operation === "backup-add") return await storeBackup(backup!) as T;
    if (operation === "backup-list") return await backupHeaders() as T;
    return await readBackup(backupId!) as T;
  }
  const payload = { key: "", snapshot: {}, commit: backup?.id ?? String(++sequence), operation, backup, backupId };
  let response;
  try { response = await request(payload); }
  catch (error) {
    if (!(error instanceof WorkerFailure)) throw error;
    response = await request(payload);
  }
  if (response.commit !== payload.commit) throw new WorkerFailure("Ungültige Sicherungsbestätigung.");
  return response.value as T;
}
