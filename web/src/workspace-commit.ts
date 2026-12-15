import { update } from "idb-keyval";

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
