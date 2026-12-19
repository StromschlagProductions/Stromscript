import type { Node as PMNode, Fragment } from "@tiptap/pm/model";
import { words } from "./production";
import { splitRole } from "./roles";
// ProseMirror nodes are immutable. Reuse unchanged paragraphs and whole indexes
// for cursor/decoration-only transactions; never serialize private project data.
const paragraphCache = new WeakMap<PMNode, { text: string; words: number }>();
// Root metadata transactions retain the same paragraph fragment. Casting and
// project options do not change this text/structure projection.
const indexes = new WeakMap<Fragment, { extensionKey: string; value: ReturnType<typeof build> }>();
function build(doc: PMNode, extensions: string[]) {
  const blocks: { node: PMNode; pos: number; text: string; words: number }[] =
      [],
    scenes: {
      index: number;
      pos: number;
      id: string;
      title: string;
      number: number;
    }[] = [],
    roleReferences = new Set<string>(),
    roles = new Map<string, { id: string; name: string; takes: number; words: number; scenes: Set<number> }>(),
    takes: { block: number; number: number; role: string }[] = [],
    cast: string[][] = [],
    sceneNumber: number[] = [],
    takeNumber: number[] = [],
    currentTakeNumber: number[] = [];
  let scene = 0,
    head = -1,
    totalWords = 0;
  let activeRole: string | undefined;
  const castRoles = new Set<string>();
  doc.forEach((node, pos) => {
    let value = paragraphCache.get(node);
    if (!value) {
      const text = node.textBetween(0, node.content.size, "", "\u2028");
      value = { text, words: words(text) };
      paragraphCache.set(node, value);
    }
    const i = blocks.length;
    blocks.push({ node, pos, ...value });
    totalWords += value.words;
    cast[i] = [];
    if (node.attrs.kind === 0) {
      scene++;
      activeRole = undefined;
      head = i;
      castRoles.clear();
      scenes.push({
        index: i,
        pos,
        id: node.attrs.id,
        title: value.text,
        number: scene,
      });
    }
    sceneNumber[i] = scene;
    takeNumber[i] = 0;
    if (node.attrs.kind === 2) {
      activeRole = undefined;
      if (typeof node.attrs.role === "string") roleReferences.add(node.attrs.role);
    }
    if (node.attrs.kind === 2 && value.text.trim()) {
      const role = value.text
        .trim()
        .replace(/\s+/g, " ")
        .toLocaleUpperCase("de");
      const id = node.attrs.role as string;
      if (id) {
        const previous = roles.get(id);
        activeRole = id;
        if (previous) { previous.takes++; previous.scenes.add(scene); }
        else roles.set(id, { id, name: value.text, takes: 1, words: 0, scenes: new Set([scene]) });
      }
      takes.push({ block: i, number: takes.length + 1, role });
      takeNumber[i] = takes.length;
      // Match the existing PDF projection: speaking extensions are not a
      // second person, while genuinely different UUIDs may share one label.
      const identity = id ? `role:${id}` : `name:${role}`;
      if (head >= 0 && !castRoles.has(identity)) {
        castRoles.add(identity);
        cast[head].push(splitRole(role, extensions).base);
      }
    }
    if (node.attrs.kind === 3 && activeRole) roles.get(activeRole)!.words += value.words;
    currentTakeNumber[i] = takes.length;
  });
  return {
    blocks,
    roleReferences,
    roles: [...roles.values()].map(role => ({ ...role, scenes: [...role.scenes] })),
    scenes,
    takes,
    cast,
    sceneNumber,
    takeNumber,
    currentTakeNumber,
    sceneNames: scenes.map(scene => scene.title),
    sceneKey: scenes.map(scene => scene.id + ":" + scene.title).join("\n"),
    words: totalWords,
  };
}
export function scriptIndex(doc: PMNode) {
  const raw = doc.attrs.native?.project?.roleExtensions;
  const extensions: string[] = Array.isArray(raw) ? raw.filter(value => typeof value === "string") : [];
  const extensionKey = JSON.stringify(extensions);
  let cached = indexes.get(doc.content);
  if (!cached || cached.extensionKey !== extensionKey) {
    cached = { extensionKey, value: build(doc, extensions) };
    indexes.set(doc.content, cached);
  }
  return cached.value;
}
