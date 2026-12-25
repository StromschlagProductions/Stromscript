import type {Editor} from '@tiptap/core';
import {TextSelection} from '@tiptap/pm/state';
import {clearFilter,modes,soloKey} from '../role-solo';
import {currentNotes,changeNotes} from '../script-notes/positions';
import {noteView} from '../script-notes/data';
import {revealSceneTarget} from '../scene-focus-state';
import {releaseZoomViewport} from '../zoom-anchor';

export const scriptToolOpened='strom-script-tool-opened';
/** Show a passage of the script, wherever the author is. Only the view and the
 * cursor change. Returns what had to be switched to make it visible. */
export function revealPassage(editor:Editor,from:number,to:number,end=to,focus=true){let changed='';
 const m=modes(editor.state.doc);if(m&&m[editor.state.doc.resolve(from).index(0)]!=='show'){clearFilter();changed='Solo/Mute aufgehoben; vollständiges Skript angezeigt. ';}
 if(noteView(currentNotes(editor.state.doc))==='notes'){changeNotes(editor,s=>({...s,view:'combined',visible:true}));changed+='Skript und Notizen eingeblendet. ';}
 window.dispatchEvent(new Event('strom-open-script'));
 // View changes cannot change the text or the logical finding positions.
 const tr=editor.state.tr.setMeta(soloKey,true).setSelection(TextSelection.create(editor.state.doc,from,to)).setMeta('addToHistory',false);
 if(revealSceneTarget(editor.state,tr,from,end))changed+='Szenenfokus aufgehoben; Ziel im vollständigen Skript angezeigt. ';
 releaseZoomViewport(editor.view.dom);editor.view.dispatch(tr);if(focus)editor.view.focus();
 return changed;
}
