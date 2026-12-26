import { repairParagraphIds, validate, type Document, newId } from "./model";
import contract from "../../shared/drive-v1.json" with { type: "json" };
export { contract as driveContract };
export interface Revision {
  application: "stromscript-sync";
  schema: 1;
  documentId: string;
  revisionId: string;
  parents: string[];
  name: string;
  deleted: boolean;
  createdAt: string;
  document: Document;
  selection?: { blockId: string; offset: number };
}
export interface RevisionInfo {
  fileId: string;
  documentId: string;
  revisionId: string;
  parents: string[];
  name: string;
  deleted: boolean;
  createdAt: string;
}
export interface Binding {
  accountId: string;
  documentId: string;
  base: string | null;
  folderId?: string;
  folderPlan?: { root: string; ids: string[] };
  acknowledged: string;
  layout06?: {
    ids: string[];
    fileId?: string;
    projectsId?: string;
    root?: string;
  };
  savedAt?: string;
  pending?: { revision: Revision; fileId?: string; folderId?: string };
  conflict?: RevisionInfo[];
}
const uuid = (v: unknown): v is string =>
  typeof v === "string" &&
  /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(v);
export function canonical(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`;
  return `{${Object.entries(value)
    .filter(([, v]) => v !== undefined)
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([k, v]) => `${JSON.stringify(k)}:${canonical(v)}`)
    .join(",")}}`;
}
export function signature(document: Document, name: string) {
  return canonical({ document, name });
}
export function revisionInfo(value: unknown): Omit<RevisionInfo, "fileId"> {
  const r = value as Revision;
  if (
    !r ||
    typeof r !== "object" ||
    !uuid(r.documentId) ||
    !uuid(r.revisionId) ||
    !Array.isArray(r.parents) ||
    r.parents.length > 1000 ||
    r.parents.some((p) => !uuid(p) || p === r.revisionId) ||
    new Set(r.parents).size !== r.parents.length ||
    typeof r.name !== "string" ||
    !r.name.trim() ||
    r.name.length > 1000 ||
    typeof r.deleted !== "boolean" ||
    typeof r.createdAt !== "string" ||
    !Number.isFinite(Date.parse(r.createdAt))
  )
    throw Error(
      "Ungültige Synchronisationsrevision. Lokale Daten bleiben erhalten.",
    );
  return {
    documentId: r.documentId,
    revisionId: r.revisionId,
    parents: [...r.parents],
    name: r.name,
    deleted: r.deleted,
    createdAt: r.createdAt,
  };
}
export function decodeRevision(
  bytes: string,
  expected?: RevisionInfo,
): Revision {
  if (new TextEncoder().encode(bytes).length > contract.maxBytes)
    throw Error("Drive-Projekt ist zu groß.");
  const r = JSON.parse(bytes) as Revision;
  if (r.application !== contract.application || r.schema !== 1)
    throw Error("Unbekanntes Drive-Projektformat.");
  const info = revisionInfo(r);
  r.document = repairParagraphIds(r.document);
  validate(r.document);
  if (
    r.document.documentId !== undefined &&
    r.document.documentId !== r.documentId
  )
    throw Error("Dokumentidentität stimmt nicht überein.");
  if (
    expected &&
    canonical(info) !== canonical((({ fileId, ...rest }) => rest)(expected))
  )
    throw Error("Drive-Inhalt und Revisionsangaben stimmen nicht überein.");
  if (
    r.selection &&
    (!uuid(r.selection.blockId) ||
      !Number.isInteger(r.selection.offset) ||
      r.selection.offset < 0)
  )
    throw Error("Ungültige Schreibposition.");
  return r;
}
export function projectFilename(name: string) {
  const stem = name
    .trim()
    .replace(/\.stromscript$/i, "")
    .replace(/[<>:"/\\|?*\u0000-\u001f]/g, "_")
    .replace(/[. ]+$/g, "")
    .slice(0, 150);
  if (!stem) throw Error("Bitte einen Projektnamen angeben.");
  return stem + ".stromscript";
}
export function metadata(r: Revision) {
  return {
    name: `${projectFilename(r.name).slice(0, -12)} – ${r.createdAt.replace(/[:.]/g, "-")}.stromscript-version.json`,
    mimeType: contract.mimeType,
    description: canonical(revisionInfo(r)),
    appProperties: {
      ssApp: "stromscript",
      ssSchema: "1",
      ssDocument: r.documentId,
      ssRevision: r.revisionId,
    },
  };
}
export function infoFromFile(f: any): RevisionInfo {
  const info = revisionInfo(JSON.parse(f.description));
  if (
    typeof f.id !== "string" ||
    !/^[a-zA-Z0-9_-]+$/.test(f.id) ||
    f.appProperties?.ssDocument !== info.documentId ||
    f.appProperties?.ssRevision !== info.revisionId ||
    f.appProperties?.ssApp !== "stromscript" ||
    f.appProperties?.ssSchema !== "1" ||
    f.mimeType !== contract.mimeType
  )
    throw Error("Drive-Revisionsverzeichnis ist beschädigt.");
  return { fileId: f.id, ...info };
}
export function heads(
  revisions: RevisionInfo[],
  documentId: string,
): RevisionInfo[] {
  const nodes = new Map<string, RevisionInfo>();
  for (const r of revisions.filter((v) => v.documentId === documentId)) {
    revisionInfo(r);
    const old = nodes.get(r.revisionId);
    if (
      old &&
      canonical((({ fileId, ...rest }) => rest)(old)) !==
        canonical((({ fileId, ...rest }) => rest)(r))
    )
      throw Error("Doppelte widersprüchliche Revisions-ID.");
    if (!old || r.fileId < old.fileId) nodes.set(r.revisionId, r);
  }
  const parents = new Set<string>();
  for (const r of nodes.values())
    for (const p of r.parents) {
      if (!nodes.has(p))
        throw Error(
          "Drive-Versionshistorie ist unvollständig. Keine automatische Änderung.",
        );
      parents.add(p);
    }
  // Kahn's algorithm verifies the entire graph, including unreachable cycles.
  const degree = new Map([...nodes].map(([id, r]) => [id, r.parents.length]));
  const children = new Map<string, string[]>();
  for (const [id, r] of nodes)
    for (const p of r.parents)
      children.set(p, [...(children.get(p) ?? []), id]);
  const ready = [...degree].filter(([, n]) => n === 0).map(([id]) => id);
  let visited = 0;
  for (let i = 0; i < ready.length; i++) {
    visited++;
    for (const child of children.get(ready[i]) ?? []) {
      const n = degree.get(child)! - 1;
      degree.set(child, n);
      if (!n) ready.push(child);
    }
  }
  if (visited !== nodes.size) throw Error("Zyklische Drive-Versionshistorie.");
  return [...nodes.values()]
    .filter((r) => !parents.has(r.revisionId))
    .sort((a, b) => a.revisionId.localeCompare(b.revisionId));
}
export type Decision =
  | "create"
  | "upload"
  | "download"
  | "unchanged"
  | "conflict"
  | "missing";
export function decide(
  base: string | null,
  dirty: boolean,
  remote: RevisionInfo[],
): Decision {
  if (!remote.length) return base ? "missing" : "create";
  if (remote.length !== 1) return "conflict";
  if (remote[0].revisionId === base) return dirty ? "upload" : "unchanged";
  return dirty ? "conflict" : "download";
}
export function makeRevision(
  documentId: string,
  document: Document,
  name: string,
  parents: string[],
  deleted = false,
  selection?: Revision["selection"],
): Revision {
  const r: Revision = {
    application: "stromscript-sync",
    schema: 1,
    documentId,
    revisionId: newId(),
    parents: [...new Set(parents)].sort(),
    name: name.trim(),
    deleted,
    createdAt: new Date().toISOString(),
    document: structuredClone(document),
  };
  r.document.documentId = documentId;
  if (selection) r.selection = selection;
  return decodeRevision(JSON.stringify(r));
}
