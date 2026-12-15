import type { Editor } from "@tiptap/core";
import type { Node as PMNode } from "@tiptap/pm/model";

// Keep immutable PM references, never serialize/analyze the document per key.
// Validation happens after the timed part of the measurement.
export function beginHistoryProbe(editor: Editor) {
  const states: PMNode[] = [editor.state.doc];
  const selection = {
    anchor: editor.state.selection.anchor,
    head: editor.state.selection.head,
  };
  const target = editor.state.selection.$from.parent.attrs.id;
  const originals = new Map<string, PMNode>();
  states[0].forEach((node) => originals.set(node.attrs.id, node));
  const record = () => {
    const doc = editor.state.doc;
    if (!doc.eq(states.at(-1)!)) states.push(doc);
  };
  editor.on("transaction", record);
  return {
    states,
    selection,
    stop: () => editor.off("transaction", record),
    before(doc: PMNode, limit: number) {
      for (let i = limit - 1; i >= 0; i--) if (states[i].eq(doc)) return i;
      return -1;
    },
    unrelatedUnchanged() {
      const source = [...originals].filter(([id]) => id !== target);
      return states.every((doc) => {
        const ids = new Set<string>();
        const unchanged: [string, PMNode][] = [];
        let valid = true;
        doc.forEach((node) => {
          const id = node.attrs.id;
          if (typeof id !== "string" || !id || ids.has(id)) valid = false;
          ids.add(id);
          if (id !== target && originals.has(id)) unchanged.push([id, node]);
        });
        return (
          valid &&
          ids.has(target) &&
          unchanged.length === source.length &&
          unchanged.every(
            ([id, node], i) => id === source[i][0] && node.eq(source[i][1]),
          )
        );
      });
    },
  };
}
