import type { Entry } from "./workspace";
type Probe = { document: Entry["document"]; name: string; pending: boolean; hash?: string };
const probes = new WeakMap<Entry, Probe>();
export async function snapshotHash(value: string) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return "sha256:" + [...new Uint8Array(bytes)].map(byte => byte.toString(16).padStart(2, "0")).join("");
}
export function rememberFileReceipt(entry: Entry, hash: string, written: string, current: string) {
  if (written === current) probes.set(entry, { document: entry.document, name: entry.name, hash, pending: false });
}
/** Unknown/newer text stays unconfirmed. One digest per entry at a time;
 * intermediate edits coalesce, and a late hash cannot confirm a newer snapshot. */
export function fileUnconfirmed(entry: Entry, canonical: () => string): boolean {
  const file = entry.file;
  if (!file) return false;
  if (entry.localPending) return true;
  if (!file.snapshotHash) return file.savedSignature ? canonical() !== file.savedSignature : !!entry.drive || !!entry.changed;
  const old = probes.get(entry);
  if (old?.document === entry.document && old.name === entry.name && old.hash) return old.hash !== file.snapshotHash;
  if (old?.pending) return true;
  const probe: Probe = { document: entry.document, name: entry.name, pending: true }; probes.set(entry, probe);
  void snapshotHash(canonical()).then(hash => { probe.hash = hash; }, () => {}).finally(() => {
    probe.pending = false;
    if (probes.get(entry) === probe && probe.hash) window.dispatchEvent(new Event("strom-storage-changed"));
  });
  return true;
}
