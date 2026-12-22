import { releaseZoomViewport, alignSceneViewport } from "./zoom-anchor";
import type { Editor } from "@tiptap/core";
import { scriptIndex } from "./script-index";
import { focusedScene, setSceneFocus } from "./scene-focus-state";

/** Resolve a stable identity in the current document, never a stored offset. */
export function jumpToScene(editor: Editor, id: string): boolean {
  const index = scriptIndex(editor.state.doc);
  const scene = index.scenes.find(scene => scene.id === id);
  const preamble = index.blocks[0] && index.blocks[0].node.attrs.kind !== 0 && id === `preamble:${index.blocks[0].node.attrs.id}`;
  const pos = scene?.pos ?? (preamble ? 0 : undefined);
  if (pos === undefined) return false;
  releaseZoomViewport(editor.view.dom);
  const chain = editor.chain();
  if (focusedScene(editor.state)) chain.command(({ tr }) => {
    setSceneFocus(tr, scene?.id ?? null, scene ? '' : 'Vorbemerkung im vollständigen Skript angezeigt.');
    return true;
  });
  const moved = chain.setTextSelection(pos + 1).focus(undefined, { scrollIntoView: false }).run();
  if (moved) alignSceneViewport(editor.view.dom, pos + 1);
  return moved;
}
