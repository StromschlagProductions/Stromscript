import studio from "../../shared/studio.json" with { type: "json" };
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
    .toLocaleUpperCase("de")
    .normalize("NFC");
export interface Block {
  id: string;
  kind: number;
  role?: string;
  runs: [string, boolean, boolean][];
}
export interface Document {
  format: "stromscript";
  version: 1;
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
    d.version !== 1 ||
    !Array.isArray(d.blocks) ||
    !d.blocks.length ||
    d.blocks.length > 100000
  )
    throw Error("Unbekanntes Dokumentformat.");
  const roleNames = new Map<string, string>();
  const ids = new Set<string>(),
    roles = new Map<string, string>();
  for (const b of d.blocks) {
    if (
      !b ||
      !uuid(b.id) ||
      ids.has(b.id) ||
      !Number.isInteger(b.kind) ||
      b.kind < 0 ||
      b.kind > 9 ||
      !Array.isArray(b.runs) ||
      b.runs.some(
        (r) =>
          !Array.isArray(r) ||
          r.length !== 3 ||
          typeof r[0] !== "string" ||
          /[\n\r\u2029]/.test(r[0]) ||
          typeof r[1] !== "boolean" ||
          typeof r[2] !== "boolean",
      )
    )
      throw Error("Ungültige Absätze oder Textläufe.");
    ids.add(b.id);
    if (b.kind === 2 && normalize(b.runs.map((r) => r[0]).join(""))) {
      const name = normalize(b.runs.map((r) => r[0]).join(""));
      if (!uuid(b.role) || (roles.has(name) && roles.get(name) !== b.role))
        throw Error("Ungültige Rollenreferenz.");
      if (roleNames.has(b.role!) && roleNames.get(b.role!) !== name)
        throw Error("Mehrdeutige Rollenreferenz.");
      roles.set(name, b.role!);
      roleNames.set(b.role!, name);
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
  return d;
}
export let speakers: Record<string, string> = {};
const roleIds = new Map<string, string>();
export function toEditor(d: Document) {
  speakers = { ...d.speakers };
  roleIds.clear();
  for (const b of d.blocks)
    if (b.kind === 2 && b.role)
      roleIds.set(normalize(b.runs.map((r) => r[0]).join("")), b.role);
  return {
    type: "doc",
    content: d.blocks.map((b) => ({
      type: "paragraph",
      attrs: { kind: b.kind, id: b.id, role: b.role ?? null },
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
  const roles = roleIds;
  return {
    format: "stromscript",
    version: 1,
    ...(Object.keys(speakers).length ? { speakers: { ...speakers } } : {}),
    blocks: json.content.map((b: any) => {
      const runs: [string, boolean, boolean][] = (b.content ?? []).map(
        (n: any) => [
          n.type === "hardBreak" ? "\u2028" : (n.text ?? ""),
          !!n.marks?.some((m: any) => m.type === "bold"),
          !!n.marks?.some((m: any) => m.type === "italic"),
        ],
      );
      const name = normalize(runs.map((r) => r[0]).join(""));
      if (b.attrs.kind === 2 && name && !roles.has(name))
        roles.set(name, newId());
      const merged: typeof runs = [];
      for (const r of runs) {
        const last = merged.at(-1);
        if (last && last[1] === r[1] && last[2] === r[2]) last[0] += r[0];
        else merged.push(r);
      }
      return {
        id: b.attrs.id ?? newId(),
        kind: b.attrs.kind ?? 0,
        ...(b.attrs.kind === 2 && name ? { role: roles.get(name) } : {}),
        runs: merged,
      };
    }),
  };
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
