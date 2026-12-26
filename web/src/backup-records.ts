import { createStore, get } from "idb-keyval";
import { repairParagraphIds, validate } from "./model";
import type { LocalBackup } from "./workspace";
export type BackupHeader = Omit<LocalBackup, "document">;
interface Index { version: 1; items: BackupHeader[] }
const store = createStore("keyval-store", "keyval");
const indexKey = "stromscript-backups-i21";
const recordKey = (id: string) => `${indexKey}:record:${id}`;
const header = ({ id, entryId, name, at, reason, pinned }: LocalBackup): BackupHeader =>
  ({ id, entryId, name, at, reason, pinned });

/** Migration, pruning and append are one transaction. Legacy bytes are retained
 * untouched. This module runs in the storage worker whenever workers exist. */
async function indexed<T>(operation: (items: BackupHeader[], objectStore: IDBObjectStore) => T, write = false): Promise<T> {
  return store("readwrite", objectStore => new Promise<T>((resolve, reject) => {
    const tx = objectStore.transaction;
    let result: T, error: unknown;
    tx.oncomplete = () => resolve(result);
    tx.onerror = tx.onabort = () => reject(error ?? tx.error ?? Error("Sicherungstransaktion abgebrochen."));
    const run = (index?: Index, legacy?: LocalBackup[]) => {
      try {
        if (index && (index.version !== 1 || !Array.isArray(index.items))) throw Error("Unbekannte Sicherungsablage.");
        if (!index && legacy !== undefined && !Array.isArray(legacy)) throw Error("Beschädigte alte Sicherungsablage bleibt unverändert erhalten.");
        if (!index) {
          const ids = new Set<string>();
          for (const backup of legacy ?? []) {
            if (!backup || typeof backup.id !== "string" || ids.has(backup.id)) throw Error("Beschädigte Sicherungsreferenz.");
            validate(backup.document); ids.add(backup.id);
          }
          for (const backup of legacy ?? []) objectStore.put(backup, recordKey(backup.id));
        }
        const items = index?.items ?? (legacy ?? []).map(header);
        result = operation(items, objectStore);
        if (!index || write) objectStore.put({ version: 1, items }, indexKey);
      } catch (failure) { error = failure; tx.abort(); }
    };
    const read = objectStore.get(indexKey);
    read.onsuccess = () => {
      if (read.result) run(read.result);
      else {
        const old = objectStore.get("stromscript-backups-05");
        old.onsuccess = () => run(undefined, old.result);
      }
    };
  }));
}
export async function storeBackup(backup: LocalBackup): Promise<void> {
  validate(backup.document);
  await indexed((items, objectStore) => {
    // Lost acknowledgements retry the SAME ID; never duplicate or replace it.
    if (items.some(item => item.id === backup.id)) return;
    items.push(header(backup));
    const ordinary = items.filter(item => item.entryId === backup.entryId && !item.pinned);
    const remove = new Set(ordinary.slice(0, Math.max(0, ordinary.length - 20)).map(item => item.id));
    for (const id of remove) objectStore.delete(recordKey(id));
    const retained = items.filter(item => !remove.has(item.id));
    objectStore.put(backup, recordKey(backup.id));
    // Keep the migration caller's index reference in sync with this operation.
    items.length = 0;
    for (const item of retained) items.push(item);
  }, true);
}
export const backupHeaders = () => indexed(items => items);
export async function readBackup(id: string): Promise<LocalBackup> {
  await indexed(() => undefined);
  const backup = await get<LocalBackup>(recordKey(id));
  if (!backup || backup.id !== id) throw Error("Die gewählte Sicherung ist nicht verfügbar.");
  backup.document = repairParagraphIds(backup.document);
  validate(backup.document);
  return backup;
}
