import {Extension} from '@tiptap/core';
import {Plugin,PluginKey} from '@tiptap/pm/state';
import {DecorationSet} from '@tiptap/pm/view';
export const toolKey=new PluginKey<DecorationSet>('scriptTools');
export const scriptToolsDecorations=Extension.create({name:'scriptTools',addProseMirrorPlugins(){return [new Plugin({key:toolKey,state:{init:()=>DecorationSet.empty,apply(tr,old){return tr.getMeta(toolKey)??(tr.docChanged?old.map(tr.mapping,tr.doc):old);}},props:{decorations:state=>toolKey.getState(state)}})];}});
