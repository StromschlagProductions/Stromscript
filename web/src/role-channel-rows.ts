import type { Editor } from "@tiptap/core";
import type { Node as PMNode } from "@tiptap/pm/model";
import studio from "../../shared/studio.json" with { type: "json" };
import { scriptIndex } from "./script-index";
import { channels, setLabel, soundChannels, type Channel } from "./role-solo";

const palette = ["#e0a33a", "#5fa8d3", "#7cc47c", "#d97a9e", "#a98bd8", "#e07b53", "#4fb7a8", "#c9b458", "#8fa3b8", "#d1665a"];
interface RoleRow { channel: Channel; name: string; takes: number; words: number; scenes: Set<number>; color: string }
interface SoundRow { channel: Channel; name: string; count: number; scenes: Set<number>; color: string }

const rowCache = new WeakMap<PMNode, { roles: RoleRow[]; sounds: SoundRow[] }>();
export function collectRoleRows(editor: Editor) {
  const doc = editor.state.doc;
  const cached = rowCache.get(doc);
  if (cached) return cached;
  const index = scriptIndex(doc), ch = channels(doc);
  const info = (doc.attrs.native?.project?.roles ?? {}) as Record<string, { color?: string }>;
  const layoutColors = (doc.attrs.native?.project?.layout?.colors ?? {}) as Record<number, string>;
  const roles = new Map<Channel, RoleRow>();
  const sounds = new Map<Channel, SoundRow>(soundChannels.map(s => [s.key, {
    channel: s.key, name: s.label, count: 0, scenes: new Set<number>(),
    color: layoutColors[s.kind] ?? (studio.elementColors as unknown as Record<number, string>)[s.kind] ?? "#888",
  }]));
  let current: RoleRow | undefined;
  index.blocks.forEach((block, i) => {
    const kind = block.node.attrs.kind as number, channel = ch[i];
    if (kind === 2) {
      current = undefined;
      if (!channel) return;
      let row = roles.get(channel);
      if (!row) {
        const id = block.node.attrs.role as string | null;
        const own = id && /^#[0-9a-f]{6}$/i.test(info[id]?.color ?? "") ? info[id]!.color! : palette[roles.size % palette.length];
        row = { channel, name: block.text.trim().replace(/\s+/g, " ").toLocaleUpperCase("de"), takes: 0, words: 0, scenes: new Set(), color: own };
        roles.set(channel, row);
      }
      row.takes++; row.scenes.add(index.sceneNumber[i]); current = row;
    } else if (kind === 3 && current && channel === current.channel) current.words += block.words;
    else if (kind !== 4) current = undefined;
    const sound = channel ? sounds.get(channel) : undefined;
    if (sound && block.text.trim()) { sound.count++; sound.scenes.add(index.sceneNumber[i]); }
  });
  const result = { roles: [...roles.values()], sounds: [...sounds.values()] };
  for (const row of [...result.roles, ...result.sounds]) setLabel(row.channel, row.name);
  rowCache.set(doc, result);
  return result;
}
