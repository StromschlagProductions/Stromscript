import { locateCursor } from "../../shared/runtime-analysis/editor.js";
import type { Cursor } from "../../shared/runtime-analysis/editor.js";
import type { AnalysisDocument, AnalysisResult, ScheduledEvent } from "../../shared/runtime-analysis/index.js";

/** Index only the source/event relationship. The original adapter still owns
 * cursor mathematics; no copied timing model and no document/event scan per key. */
export function cursorIndex(document: AnalysisDocument, timeline: AnalysisResult) {
  type Block = AnalysisDocument["blocks"][number];
  const own = new Map<string, ScheduledEvent[]>();
  for (const event of timeline.events) {
    let events = own.get(event.sourceBlockId);
    if (!events) own.set(event.sourceBlockId, events = []);
    events.push(event);
  }
  const scenes = new Map(timeline.scenes.map(scene => [scene.id, scene]));
  const rows = new Map<string, { anchor: Block; block: Block; scene: AnalysisResult["scenes"][number]; events: ScheduledEvent[]; before?: ScheduledEvent }>();
  let anchor = document.blocks[0], before: ScheduledEvent | undefined;
  for (const block of document.blocks) {
    if (block.kind === 0) { anchor = block; before = undefined; }
    const scene = scenes.get(anchor.kind === 0 ? anchor.id : `preamble:${anchor.id}`);
    if (!scene) throw Error("Runtime scene/source mismatch");
    const events = own.get(block.id) ?? [];
    rows.set(block.id, { anchor, block, scene, events, before });
    for (const event of events) if (event.placement.mode === "sequence") before = event;
  }
  return (cursor: Cursor) => {
    const row = rows.get(cursor.blockId);
    if (!row) throw Error("Runtime cursor/source mismatch");
    // Non-dialogue and ordinary dialogue need only their own source/events.
    // An empty/tempo-only dialogue uses its preceding sequence cursor, never a
    // parallel tail. Include one synthetic source identity for that event.
    const blocks: Block[] = row.anchor.id === row.block.id ? [] : [row.anchor];
    const events = [...row.events];
    if (row.before && row.before.sourceBlockId !== row.block.id) {
      if (!blocks.some(block => block.id === row.before!.sourceBlockId))
        blocks.push({ id: row.before.sourceBlockId, kind: 4, runs: [] });
      events.unshift(row.before);
    }
    blocks.push(row.block);
    return locateCursor({ format: document.format, version: document.version, blocks },
      { ...timeline, events, scenes: [row.scene] }, cursor);
  };
}
