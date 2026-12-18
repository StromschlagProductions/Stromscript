import studio from "../../shared/studio.json" with { type: "json" };
import { registryName } from "./roles";
export const kinds = studio.labels;
export const uiKinds = studio.uiKinds;
export const next = studio.enter;
export const tabNext = studio.tab;
export const normalize = (s: string) =>
  s
    .normalize("NFC")
    .trim()
    .replace(/\s+/g, " ")
    .toLocaleLowerCase("de")
    .replace(/ς/g, "σ")
    .normalize("NFC");
export type Run = [string, boolean, boolean, boolean?];
export interface Block {
  [field: string]: unknown;
  id: string;
  kind: number;
  role?: string;
  runs: Run[];
}
export interface Document {
  format: "stromscript";
  version: 1 | 2;
  project?: Project;
  [field: string]: unknown;
  blocks: Block[];
  speakers?: Record<string, string>;
}
const uuid = (s: unknown) =>
  typeof s === "string" &&
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);
export function validate(data: unknown): Document {
  const d = data as Document;
  if (
    !d ||
    d.format !== "stromscript" ||
    ![1, 2].includes(d.version) ||
    !Array.isArray(d.blocks) ||
    !d.blocks.length ||
    d.blocks.length > 100000
  )
    throw Error("Unbekanntes Dokumentformat.");

  const ids = new Set<string>();
  for (const b of d.blocks) {
    if (
      !b ||
      !uuid(b.id) ||
      ids.has(b.id) ||
      !Number.isInteger(b.kind) ||
      b.kind < 0 ||
      b.kind > 10 ||
      !Array.isArray(b.runs) ||
      b.runs.some(
        (r) =>
          !Array.isArray(r) ||
          ![3, 4].includes(r.length) ||
          (r.length === 4 && typeof r[3] !== "boolean") ||
          typeof r[0] !== "string" ||
          /[\n\r\u2029]/.test(r[0]) ||
          typeof r[1] !== "boolean" ||
          typeof r[2] !== "boolean",
      )
    )
      throw Error("Ungültige Absätze oder Textläufe.");
    ids.add(b.id);
    if (b.kind === 2 && normalize(b.runs.map((r) => r[0]).join(""))) {
      // Different existing UUIDs may intentionally share a visible label,
      // including after German uppercase expands ß to SS. Never merge by name.
      if (!uuid(b.role))
        throw Error("Ungültige Rollenreferenz.");
    }
  }
  if (
    "speakers" in d &&
    (!d.speakers ||
      typeof d.speakers !== "object" ||
      Array.isArray(d.speakers) ||
      Object.entries(d.speakers).some(
        ([id, name]) => !uuid(id) || typeof name !== "string",
      ))
  )
    throw Error("Ungültige Sprecherzuordnung.");
  if (d.project !== undefined) {
    const p = d.project;
    if (!p || typeof p !== "object" || Array.isArray(p))
      throw Error("Ungültige Projektdaten.");
    if (p.development !== undefined) {
      const state = p.development;
      if (!state || typeof state !== "object" || !["save-cat", "hero"].includes(state.guide) ||
          !Number.isSafeInteger(state.revision) || state.revision < 0 ||
          typeof state.notes !== "string" || (state.draft !== undefined && typeof state.draft !== "string") || !Array.isArray(state.messages) || state.messages.length > 10000 ||
          state.messages.some(m => !m || !uuid(m.id) || !["author", "george", "steven"].includes(m.role) ||
            typeof m.text !== "string" || !Number.isSafeInteger(m.revision) || m.revision < 0) ||
          (state.derivedNotes !== undefined && (!Array.isArray(state.derivedNotes) || state.derivedNotes.length > 10000 ||
            state.derivedNotes.some(n => !n || !uuid(n.id) || !uuid(n.sourceId) || typeof n.text !== "string" ||
              !Number.isSafeInteger(n.version) || !Number.isSafeInteger(n.sourceRevision) ||
              !["candidate", "confirmed", "needs_review", "retracted"].includes(n.state)))))
        throw Error("Ungültiger Entwicklungsstand.");
    }
    for (const field of [
      "roles",
      "people",
      "final",
      "coordination",
      "layout",
    ] as const)
      if (
        p[field] !== undefined &&
        (!p[field] || typeof p[field] !== "object" || Array.isArray(p[field]))
      )
        throw Error("Ungültige Projektstruktur.");
    for (const [id, r] of Object.entries(p.roles ?? {}))
      if (!uuid(id) || !r || typeof r.name !== "string")
        throw Error("Ungültiges Rollenregister.");
    for (const [id, r] of Object.entries(p.people ?? {}))
      if (!uuid(id) || !r || typeof r.alias !== "string")
        throw Error("Ungültige Personen.");
    if (
      p.applications !== undefined &&
      (!Array.isArray(p.applications) ||
        p.applications.some(
          (a) =>
            !a || !uuid(a.id) || !p.roles?.[a.role] || !p.people?.[a.person],
        ))
    )
      throw Error("Ungültige Bewerbungen.");
    if (
      p.credits !== undefined &&
      (!Array.isArray(p.credits) ||
        p.credits.some(
          (c) =>
            !c ||
            typeof c.task !== "string" ||
            typeof c.person !== "string" ||
            !c.state ||
            typeof c.state !== "object",
        ))
    )
      throw Error("Ungültige Credits.");
    if (
      p.cover &&
      (typeof p.cover.enabled !== "boolean" ||
        !Array.isArray(p.cover.items) ||
        p.cover.items.some(
          (i) =>
            !i ||
            !uuid(i.id) ||
            !["text", "image"].includes(i.type) ||
            ![i.x, i.y, i.width, i.height].every(Number.isFinite) ||
            i.width <= 0 ||
            i.height <= 0 ||
            Math.abs(i.x) > 10000 ||
            Math.abs(i.y) > 10000 ||
            i.width > 10000 ||
            i.height > 10000 ||
            (i.type === "text" &&
              (![
                "Courier Prime",
                "Helvetica",
                "Arial",
                "Times Roman",
                "Times New Roman",
                "Sans Serif",
                "Serif",
              ].includes(i.font ?? "Courier Prime") ||
                !["left", "center", "right"].includes(i.align ?? "left") ||
                typeof i.text !== "string" ||
                !Number.isFinite(i.size) ||
                i.size! < 6 ||
                i.size! > 96)) ||
            (i.type === "image" &&
              (typeof i.src !== "string" ||
                !/^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(
                  i.src,
                ))),
        ))
    )
      throw Error("Ungültiges Titelblatt.");
  }
  return d;
}
export interface RoleInfo {
  name: string;
  color?: string;
  description?: string;
  age?: string;
  voice?: string;
}
export interface Person {
  alias: string;
  realName?: string;
  samples?: string;
}
export interface Application {
  id: string;
  role: string;
  person: string;
  notes?: string;
  favorite?: boolean;
}
export interface Coordination {
  contacted?: boolean;
  confirmed?: boolean;
  sent?: boolean;
  submitted?: boolean;
  deadline?: string;
  retakes?: string;
  notes?: string;
}
export interface CoverItem {
  [key: string]: unknown;
  name?: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  color?: string;
  aspectRatio?: number;
  id: string;
  type: "text" | "image";
  x: number;
  y: number;
  width: number;
  height: number;
  text?: string;
  src?: string;
  size?: number;
  font?: string;
  align?: "left" | "center" | "right";
}
export interface CoverData {
  [key: string]: unknown;
  enabled: boolean;
  items: CoverItem[];
  templateInitialized?: boolean;
}
export interface CastingTextData {
  intro?: string; genre?: string; duration?: string; production?: string; editing?: string;
  conditions?: string; contact?: string; deadline?: string; coverUrl?: string;
  roleIds?: string[]; takeIds?: string[]; drafts?: Partial<Record<"bbcode" | "html" | "text", string>>;
}
export interface Project {
  development?: { guide: string; messages: { id: string; role: "author" | "george" | "steven"; text: string; revision: number }[]; notes: string; draft?: string; revision: number; derivedNotes?: { id: string; text: string; sourceId: string; sourceRevision: number; version: number; state: "candidate" | "confirmed" | "needs_review" | "retracted" }[] };
  castingText?: CastingTextData;
  id?: string;
  roleOrder?: string[];
  roleExtensions?: string[];
  revision?: number;
  roles?: Record<string, RoleInfo>;
  people?: Record<string, Person>;
  applications?: Application[];
  final?: Record<string, string>;
  coordination?: Record<string, Coordination>;
  credits?: {
    id: string;
    task: string;
    person: string;
    personId?: string;
    state: Coordination;
  }[];
  cover?: CoverData;
  layout?: Record<string, unknown> & { colors?: Record<number, string> };
}
let original: Document | undefined;
let identityWriter: ((id: string) => void) | undefined;
export function registerIdentityWriter(writer: (id: string) => void) { identityWriter = writer; }
export function setDocumentIdentity(id: string) {
  if (identityWriter) identityWriter(id);
  else if (original) original = { ...original, documentId: id };
}
export let project: Project = {};
export function registeredRoles() {
  return Object.values(project.roles ?? {}).map((r) => r.name);
}
export let speakers: Record<string, string> = {};
/** Compatibility drafts for existing synchronous UI commands. Authoritative metadata
 * lives on the ProseMirror document and is committed through the session host. */
let metadataReference: unknown;
export function bindMetadata(native: Document | undefined) {
  if (!native) {
    metadataReference = undefined; original = undefined;
    project = {}; speakers = {};
    return;
  }
  if (native === metadataReference) return;
  metadataReference = native;
  original = native;
  project = structuredClone(native.project ?? {});
  speakers = { ...native.speakers };
}
export function draftMetadata(native: Document): Document {
  return { ...native,
    ...(native.project || Object.keys(project).length ? { project: structuredClone(project) } : {}),
    ...(native.speakers || Object.keys(speakers).length ? { speakers: { ...speakers } } : {}),
    blocks: [] };
}
export function toEditor(d: Document) {
  const native = { ...d, blocks: [] };
  return {
    type: "doc",
    attrs: { native },
    content: d.blocks.map((b) => ({
      type: "paragraph",
      attrs: {
        kind: b.kind,
        id: b.id,
        role: b.role ?? null,
        roleKey: b.kind === 2 ? normalize(b.runs.map(r => r[0]).join("")) : null,
        extra: Object.fromEntries(
          Object.entries(b).filter(
            ([k]) => !["kind", "id", "role", "runs"].includes(k),
          ),
        ),
      },
      content: b.runs
        .filter((r) => r[0])
        .flatMap((r) =>
          r[0].split("\u2028").flatMap((t, i) => [
            ...(i
              ? [
                  {
                    type: "hardBreak",
                    marks: [
                      ...(r[1] ? [{ type: "bold" }] : []),
                      ...(r[2] ? [{ type: "italic" }] : []),
                      ...(r[3] ? [{ type: "underline" }] : []),
                    ],
                  },
                ]
              : []),
            ...(t
              ? [
                  {
                    type: "text",
                    text: t,
                    marks: [
                      ...(r[1] ? [{ type: "bold" }] : []),
                      ...(r[2] ? [{ type: "italic" }] : []),
                      ...(r[3] ? [{ type: "underline" }] : []),
                    ],
                  },
                ]
              : []),
          ]),
        ),
    })),
  };
}
export function fromEditor(json: any): Document {
  const native: Document = json.attrs?.native ?? original ?? { format: "stromscript", version: 1, blocks: [] };
  const metadata = native.project ?? {};
  const result: Document = {
    ...native,
    format: "stromscript",
    version:
      Object.keys(metadata).length ||
      json.content.some(
        (b: any) =>
          b.attrs.kind === 10 ||
          b.content?.some((n: any) =>
            n.marks?.some((m: any) => m.type === "underline"),
          ),
      )
        ? 2
        : (native.version ?? 1),
    ...(native.project ? { project: structuredClone(metadata) } : {}),
    ...(native.speakers ? { speakers: { ...native.speakers } } : {}),
    blocks: json.content.map((b: any) => {
      const runs: Run[] = (b.content ?? []).map((n: any) => [
        n.type === "hardBreak" ? "\u2028" : (n.text ?? ""),
        !!n.marks?.some((m: any) => m.type === "bold"),
        !!n.marks?.some((m: any) => m.type === "italic"),
        ...(n.marks?.some((m: any) => m.type === "underline")
          ? ([true] as [boolean])
          : []),
      ]);
      const name = normalize(runs.map((r) => r[0]).join(""));
      if (!b.attrs.id || (b.attrs.kind === 2 && name && !b.attrs.role))
        throw Error("Dokumentidentität ist noch nicht normalisiert.");
      const merged: typeof runs = [];
      for (const r of runs) {
        const last = merged.at(-1);
        if (
          last &&
          last[1] === r[1] &&
          last[2] === r[2] &&
          !!last[3] === !!r[3]
        )
          last[0] += r[0];
        else merged.push(r);
      }
      return {
        ...b.attrs.extra,
        id: b.attrs.id,
        kind: b.attrs.kind ?? 0,
        ...(b.attrs.kind === 2 && name ? { role: b.attrs.role } : {}),
        runs: merged,
      };
    }),
  };
  return result;
}

// getRandomValues is also available on legacy HTTP Pages origins.
export function newId() {
  return "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) =>
    (
      Number(c) ^
      (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (Number(c) / 4)))
    ).toString(16),
  );
}

/** Register display names, derived without altering project data. */
export function roleNames(d: Document, extensions: readonly string[] = []) {
  const all = new Map<string, string[]>();
  for (const b of d.blocks) if (b.kind === 2 && b.role) {
    const name = b.runs.map(r => r[0]).join("");
    if (!name.trim()) continue;
    if (!all.has(b.role)) all.set(b.role, []);
    all.get(b.role)!.push(name);
  }
  return new Map([...all].map(([id, names]) => [id, registryName(names, extensions)]));
}
