import type { Node as PMNode, Fragment } from "@tiptap/pm/model";
import { words } from "./production";
// ProseMirror nodes are immutable. Reuse unchanged paragraphs and whole indexes
// for cursor/decoration-only transactions; never serialize private project data.
const paragraphCache = new WeakMap<PMNode, { text: string; words: number }>();
// Root metadata transactions retain the same paragraph fragment. Casting and
// project options do not change this text/structure projection.
const indexes = new WeakMap<Fragment, ReturnType<typeof build>>();
function build(doc: PMNode) {
  const blocks: { node: PMNode; pos: number; text: string; words: number }[] =
      [],
    scenes: {
      index: number;
      pos: number;
      id: string;
      title: string;
      number: number;
    }[] = [],
    takes: { block: number; number: number; role: string }[] = [],
    cast: string[][] = [],
    sceneNumber: number[] = [],
    takeNumber: number[] = [],
    currentTakeNumber: number[] = [];
  let scene = 0,
    head = -1,
    totalWords = 0;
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
      head = i;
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
    if (node.attrs.kind === 2 && value.text.trim()) {
      const role = value.text
        .trim()
        .replace(/\s+/g, " ")
        .toLocaleUpperCase("de");
      takes.push({ block: i, number: takes.length + 1, role });
      takeNumber[i] = takes.length;
      if (head >= 0 && !cast[head].includes(role)) cast[head].push(role);
    }
    currentTakeNumber[i] = takes.length;
  });
  return {
    blocks,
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
  let value = indexes.get(doc.content);
  if (!value) {
    value = build(doc);
    indexes.set(doc.content, value);
  }
  return value;
}
