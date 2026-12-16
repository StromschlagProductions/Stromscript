import { update, createStore, get, getMany } from "idb-keyval";

// The existing workspace key and transaction remain unchanged. Reading the old
// value and writing the complete snapshot happen in one read/write transaction.
export async function commitWorkspace(
  key: string,
  snapshot: object,
  expected: string | undefined,
  commit: string,
) {
  await update(key, (stored) => {
    // A worker can lose its acknowledgement after the transaction committed.
    // Retrying the identical, unique intent must not overwrite newer data.
    if (stored?.commit === commit) return stored;
    if (stored?.commit !== expected)
      throw Error(
        "Ablage in einem anderen Browserfenster geändert. Bitte zuerst exportieren.",
      );
    return { ...snapshot, commit };
  });
}

const splitStore = createStore("keyval-store", "keyval");
export const entryKey = (key: string, id: string) => `${key}:entry:${id}`;
export type RetainedField = "savedDocument" | "savedSignature" | "driveAcknowledged" | "pendingDocument";

/** Schema 5: small manifest + changed entries, in the SAME CAS transaction.
 * Existing schema-4 data remains available in the pre-migration backup. */
export async function commitWorkspacePatch(
  key: string, manifest: object, records: Record<string, object>,
  expected: string | undefined, commit: string,
  retainedFields: Record<string, RetainedField[]> = {},
) {
  return splitStore("readwrite", store => new Promise<void>((resolve, reject) => {
    let failure: unknown;
    const tx = store.transaction;
    const abort = (error: unknown) => { failure ??= error; try { tx.abort(); } catch { /* already aborting */ } };
    tx.oncomplete = () => resolve();
    tx.onabort = tx.onerror = () => reject(failure ?? tx.error ?? Error("Lokale Transaktion abgebrochen."));
    const request = store.get(key);
    request.onerror = () => abort(request.error);
    request.onsuccess = () => {
      const current = request.result;
      if (current?.commit === commit) return;
      if (current?.commit !== expected) {
        abort(Error("Ablage in einem anderen Browserfenster geändert. Bitte zuerst exportieren.")); return;
      }
      const allowed = new Set(["savedDocument", "savedSignature", "driveAcknowledged", "pendingDocument"]);
      if (!retainedFields || typeof retainedFields !== "object" || Array.isArray(retainedFields) || Object.entries(retainedFields).some(([id, fields]) => !Object.hasOwn(records, id) ||
          !Array.isArray(fields) || new Set(fields).size !== fields.length || fields.some(field => !allowed.has(field)))) {
        abort(Error("Ungültige lokale Fortschreibung.")); return;
      }
      const retained = (manifest as { documents?: Record<string, unknown> }).documents ?? {};
      if (current?.version === 5) for (const id of Object.keys(current.documents))
        if (!(id in retained)) store.delete(entryKey(key, id));
      for (const [id, record] of Object.entries(records)) {
        const fields = retainedFields[id] ?? [];
        if (!fields.length) { store.put(record, entryKey(key, id)); continue; }
        const read = store.get(entryKey(key, id));
        read.onerror = () => abort(read.error);
        read.onsuccess = () => {
          try {
            const previous = read.result, value = { ...record } as any;
            if (!previous || !retained[id]) throw Error("Lokaler Ausgangsdatensatz fehlt; Fortschreibung abgebrochen.");
            for (const field of fields) {
              if (field === "savedDocument" || field === "savedSignature") {
                if (field in value || previous[field] === undefined) throw Error("Widersprüchliche lokale Fortschreibung.");
                value[field] = previous[field];
              } else if (field === "driveAcknowledged") {
                if (!value.drive || "acknowledged" in value.drive || typeof previous.drive?.acknowledged !== "string") throw Error("Widersprüchliche Drive-Fortschreibung.");
                value.drive = { ...value.drive, acknowledged: previous.drive.acknowledged };
              } else if (field === "pendingDocument") {
                if (!value.drive?.pending?.revision || "document" in value.drive.pending.revision || !previous.drive?.pending?.revision?.document) throw Error("Widersprüchliche Upload-Fortschreibung.");
                value.drive = { ...value.drive, pending: { ...value.drive.pending,
                  revision: { ...value.drive.pending.revision, document: previous.drive.pending.revision.document } } };
              } else throw Error("Unbekannte lokale Fortschreibung.");
            }
            store.put(value, entryKey(key, id));
          } catch (error) { abort(error); }
        };
      }
      store.put({ ...manifest, version: 5, commit }, key);
    };
  }));
}

/** Only open records are materialized. Verify the manifest again to reject a
 * mixed read if another window committed between our transactions. */
export async function readWorkspace(key: string) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const manifest = await get(key);
    if (!manifest || manifest.version !== 5) return manifest;
    const values = await getMany(manifest.order.map((id: string) => entryKey(key, id)));
    if ((await get(key))?.commit !== manifest.commit) continue;
    const documents: Record<string, any> = {}, closed: Record<string, any> = {};
    manifest.order.forEach((id: string, i: number) => { documents[id] = values[i]; });
    for (const [id, header] of Object.entries(manifest.documents))
      if (!manifest.order.includes(id)) closed[id] = header;
    return { ...manifest, version: 4, documents, closed, split: true };
  }
  throw Error("Lokale Ablage wurde während des Ladens geändert. Bitte erneut öffnen.");
}

export async function readEntry(key: string, id: string) {
  return get(entryKey(key, id));
}
