import studio from "../../shared/studio.json" with { type: "json" };
import { unzipSync, strFromU8 } from "fflate";
import {
  newId,
  normalize,
  repairParagraphIds,
  validate,
  type Document,
  type Block,
  type Run,
  type CoverItem,
} from "./model";
import { parseFountain } from "./fountain";
import type { DualMark } from "./dual-dialogue/pairs";
import { namedKind, explicitKind, textDocument } from "./textflow";
import { assignRole, splitRole } from "./roles";
import { excerpt, notice, noticeText, type ImportNotice } from "./import-notice-data";
import { importedDocument, normalizeImportedDocument } from "./import-normalization";
import { coverPage, fadeInPixel, styleNumber, titleFlow, titlePage, wrappedLines } from "./title-flow";
const tag = (e: Element) => e.localName.toLowerCase();
const children = (e: Element, n: string) =>
  [...e.children].filter((c) => tag(c) === n);
const descendants = (e: Element, n: string) =>
  [...e.getElementsByTagName("*")].filter((c) => tag(c) === n);
const attr = (e: Element, n: string) =>
  [...e.attributes].find((a) => a.name.toLowerCase() === n.toLowerCase())
    ?.value;
/** Supported explicit RGB encodings. Ambiguous values stay in the source XML. */
function importColor(e: Element | undefined): string | undefined {
  if (!e) return;
  const font = children(e, "font")[0];
  let value = (attr(e, "color") ?? attr(e, "text_color") ?? attr(e, "text-color") ??
    (font && (attr(font, "color") ?? attr(font, "text_color"))))?.trim();
  if (!value) return;
  value = value.replace(/^#/, "");
  if (/^[0-9a-f]{3}$/i.test(value)) value = [...value].map(c => c + c).join("");
  // Fade In/Qt opaque ARGB and Final Draft's 16-bit RGB components.
  if (/^ff[0-9a-f]{6}$/i.test(value)) value = value.slice(2);
  if (/^[0-9a-f]{12}$/i.test(value)) value = value.slice(0, 2) + value.slice(4, 6) + value.slice(8, 10);
  return /^[0-9a-f]{6}$/i.test(value) ? "#" + value.toUpperCase() : undefined;
}
function flag(e: Element, name: string, old = false) {
  const v = attr(e, name);
  if (v !== undefined) return !/^(?:0|false|no)$/i.test(v);
  const s = attr(e, "style") ?? "";
  return new RegExp(name, "i").test(s) || old;
}
export function xmlRuns(
  e: Element,
  inherited: [boolean, boolean, boolean] = [false, false, false],
): Run[] {
  const state: [boolean, boolean, boolean] = [
    flag(e, "bold", inherited[0] || ["b", "strong"].includes(tag(e))),
    flag(e, "italic", inherited[1] || ["i", "em"].includes(tag(e))),
    flag(e, "underline", inherited[2] || tag(e) === "u"),
  ];
  const runs: Run[] = [];
  for (const node of e.childNodes) {
    if (node.nodeType === 3 || node.nodeType === 4) {
      if (node.textContent)
        runs.push(
          (state[2]
            ? [
                node.textContent.replace(/\r\n?|\n/g, "\u2028"),
                state[0],
                state[1],
                true,
              ]
            : [
                node.textContent.replace(/\r\n?|\n/g, "\u2028"),
                state[0],
                state[1],
              ]) as Run,
        );
    } else if (node instanceof Element) {
      if (["br", "linebreak"].includes(tag(node)))
        runs.push(["\u2028", ...state]);
      else runs.push(...xmlRuns(node, state));
    }
  }
  return runs;
}
function base64(bytes: Uint8Array) {
  let t = "";
  for (let i = 0; i < bytes.length; i += 16384)
    t += String.fromCharCode(...bytes.subarray(i, i + 16384));
  return btoa(t);
}
export function splitFadeInEffects(
  runs: Run[],
  fallback: number,
): { kind: number; runs: Run[] }[] {
  const full = runs.map((r) => r[0]).join("");
  const starts: { at: number; kind: number }[] = [{ at: 0, kind: fallback }];
  let offset = 0;
  for (const line of full.split("\u2028")) {
    const kind = explicitKind(line.trim());
    if (kind !== undefined && [5, 6, 7, 10].includes(kind)) {
      if (!offset) starts[0].kind = kind;
      else starts.push({ at: offset, kind });
    }
    offset += line.length + 1;
  }
  return starts.map((part, index) => {
    const end =
      index + 1 < starts.length ? starts[index + 1].at - 1 : full.length;
    let at = 0;
    const sliced: Run[] = [];
    for (const run of runs) {
      const lo = Math.max(at, part.at),
        hi = Math.min(end, at + run[0].length);
      if (hi > lo)
        sliced.push([run[0].slice(lo - at, hi - at), ...run.slice(1)] as Run);
      at += run[0].length;
    }
    return { kind: part.kind, runs: sliced };
  });
}
type ImportedColor = { color: string | undefined; mixed: boolean; text: string };
const black = "#000000";
/** What a reader sees: no color, black and almost black (pasted text) are one. */
const ink = (color: string | undefined) =>
  !color || [1, 3, 5].every(at => parseInt(color.slice(at, at + 2), 16) <= 0x33) ? black : color;
const nameWords = (name: string): string[] => name.normalize("NFC").toLocaleUpperCase("de").match(/[\p{L}\p{N}]+/gu) ?? [];
/** Own CAST lines: put back where STROMSCRIPT shows no line of its own; name
 * everybody who was listed but does not speak in that scene. */
function castNotices(blocks: Block[], lines: { scene: string; text: string }[], at: Map<string, { at: number; runs: Run[]; kind: number | undefined }>, extensions: string[]) {
  const silent: string[] = [];
  for (const line of [...lines].reverse()) {
    const head = blocks.findIndex(b => b.id === line.scene), speaking: string[][] = [];
    for (let i = head + 1; i < blocks.length && blocks[i].kind !== 0; i++)
      if (blocks[i].kind === 2) { const words = nameWords(splitRole(blocks[i].runs.map(r => r[0]).join(""), extensions).base); if (words.length) speaking.push(words); }
    if (!speaking.length) {
      blocks.splice(at.get(line.scene)!.at, 0, { id: newId(), kind: 1, runs: at.get(line.scene)!.runs });
      lines.splice(lines.indexOf(line), 1);
      continue;
    }
    const missing = line.text.replace(/^cast\s*:/i, "").split(/[,;\u2028]/).map(n => n.trim()).filter(Boolean).filter(name => {
      const words = nameWords(name);
      return words.length && !speaking.some(other => other.every(w => words.includes(w)) || words.every(w => other.includes(w)));
    });
    if (missing.length) silent.unshift(`${missing.join(", ")} – ${excerpt(blocks[head].runs.map(r => r[0]).join(""))}`);
  }
  return silent.length ? [notice("Deine eigenen CAST-Zeilen ersetzt die automatische Szenenbesetzung. Sie nennt nur, wer in der Szene Dialog hat. In deinen Zeilen standen außerdem:", silent)] : [];
}
export function parseScriptXML(
  xml: string,
  format: "fadein" | "fdx",
  media: Record<string, Uint8Array> = {},
): Document {
  if (/<!DOCTYPE|<!ENTITY/i.test(xml))
    throw Error(
      "XML mit Dokumenttyp- oder Entity-Deklarationen wird nicht importiert.",
    );
  const dom = new DOMParser().parseFromString(xml, "application/xml");
  if (dom.querySelector("parsererror"))
    throw Error("Das Skript-XML ist beschädigt.");
  const root = dom.documentElement;
  if (
    (format === "fadein" && tag(root) !== "document") ||
    (format === "fdx" && tag(root) !== "finaldraft")
  )
    throw Error("Unbekannte Skriptstruktur.");
  const styles = new Map<string, Element>();
  const styleRoot = children(root, "styles")[0];
  const definitions = children(styleRoot ?? root, "style");
  definitions.forEach((s, i) => styles.set(String(i), s));
  definitions.forEach((s) => {
    for (const key of [
      attr(s, "id"),
      attr(s, "index"),
      attr(s, "builtin_index"),
      attr(s, "name"),
    ])
      if (key !== undefined) styles.set(key, s);
  });
  const body =
    format === "fadein"
      ? children(root, "paragraphs")[0]
      : children(root, "content")[0];
  if (!body) throw Error("Keine Skriptabsätze gefunden.");
  // Final Draft nests two simultaneous speeches in one paragraph. Their own
  // paragraphs hold the text; reading only the outer one would lose it.
  const dual = new Map<Element, DualMark>();
  const nodes = format === "fadein" ? children(body, "para") : [...body.children].flatMap(node => {
    const box = tag(node) === "dualdialogue" ? node : tag(node) === "paragraph" ? children(node, "dualdialogue")[0] : undefined;
    if (!box) return tag(node) === "paragraph" ? [node] : [];
    const inner = children(box, "paragraph"), speakers = inner.filter(p => namedKind(attr(p, "type") ?? "") === 2);
    if (speakers.length === 2) { const pair = newId(); speakers.forEach((p, i) => dual.set(p, { pair, column: i ? 2 : 1 })); }
    return inner;
  });
  if (!nodes.length) throw Error("Keine Skriptabsätze gefunden.");
  const ids = new Map<string, Set<string>>(),
    blocks: Block[] = [],
    unmapped: { id: string; style: string }[] = [];
  const importedColors = new Map<number, ImportedColor[]>();
  /** A style followed by the styles it is based on. */
  const styleChain = (first: Element | undefined) => {
    const chain: Element[] = [];
    for (let style = first; style && !chain.includes(style);) {
      chain.push(style);
      const base = attr(style, "basestyle");
      style = base === undefined ? undefined : styles.get(base);
    }
    return chain;
  };
  const headings: { id: string; breaks: boolean }[] = [];
  const plain = new Map<string, { text: string; color?: string; restyled: boolean; inScene: boolean }>();
  const castLines: { scene: string; text: string }[] = [];
  const castAt = new Map<string, { at: number; runs: Run[]; kind: number | undefined }>();
  let castScene = "";
  // Ausdrücklich definierte Sprechzusätze der Quelle (FDX SmartType,
  // Fade-In-Listen) gelten zusätzlich zu den Standardzusätzen.
  const extensions = [
    ...new Set(
      [...root.getElementsByTagName("*")]
        .filter((e) => tag(e) === "extension" && !e.children.length)
        .map((e) =>
          (
            e.textContent?.trim() ||
            attr(e, "text") ||
            attr(e, "name") ||
            attr(e, "value") ||
            ""
          ).trim(),
        )
        .filter((t) => t && t.length <= 40),
    ),
  ];
  for (const p of nodes) {
    const local = children(p, "style")[0],
      ref =
        attr(local ?? p, "basestyle") ??
        attr(p, "style") ??
        attr(p, "type") ??
        "";
    const definition = styles.get(ref),
      name = definition ? (attr(definition, "name") ?? ref) : ref;
    let kind = namedKind(name);
    const fonts: [boolean, boolean, boolean] = [
      flag(local ?? p, "bold", !!definition && flag(definition, "bold")),
      flag(local ?? p, "italic", !!definition && flag(definition, "italic")),
      flag(
        local ?? p,
        "underline",
        !!definition && flag(definition, "underline"),
      ),
    ];
    const texts = children(p, "text");
    const runs = texts.flatMap((t) => xmlRuns(t, fonts));
    const text = runs.map((r) => r[0]).join("");
    if (kind === 1 || kind === 8 || kind === undefined) {
      const explicit = explicitKind(text.trim());
      if (explicit !== undefined && [5, 6, 7, 10].includes(explicit))
        kind = explicit;
    }
    const textColors = texts.map(t => importColor(t) ?? importColor(local) ?? importColor(p) ?? importColor(definition));
    const color = textColors.length && textColors.every(c => c === textColors[0]) ? textColors[0] : undefined;
    const mixed = new Set(textColors.map(ink)).size > 1;
    const fadein = format === "fadein", chain = fadein ? styleChain(definition) : [];
    const own = (key: string) => local && attr(local, key) || attr(p, key);
    const styled = (key: string) => [local, p, ...chain].map(e => e && attr(e, key)).find(v => v !== undefined && v !== "");
    // An own "CAST: …" line right below a scene heading repeats what STROMSCRIPT
    // shows itself. It stays in the source and in `castLines`.
    if (fadein && castScene && (kind === 1 || kind === undefined) && /^cast\s*:/i.test(text.trim())) {
      castLines.push({ scene: castScene, text: text.trim() });
      castAt.set(castScene, { at: blocks.length, runs, kind });
      castScene = "";
      continue;
    }
    const start = blocks.length;
    const id = newId(), look: Record<string, unknown> = {};
    if (kind === undefined) {
      kind = 1;
      unmapped.push({ id, style: name || "(ohne Stil)" });
      if (text.trim()) plain.set(id, { text, color, inScene: headings.length > 0,
        restyled: fadein && (Math.abs((styleNumber(styled("size"), 1, 200) ?? 12) - 12) > .01 || /^(1|true)$/i.test(styled("allcaps") ?? "") && text !== text.toLocaleUpperCase("de")) });
      if (fadein) {
        const before = styleNumber(styled("spacebefore"), 0, 10) ?? 0;
        const left = (styleNumber(styled("leftindent"), 0, 1200) ?? 0) / 10, right = (styleNumber(styled("rightindent"), 0, 1200) ?? 0) / 10;
        Object.assign(look, before === 1 ? {} : { spaceBefore: before }, left ? { indentLeft: left } : {}, right ? { indentRight: right } : {});
      }
    }
    if (fadein) {
      const align = (plain.has(id) ? styled("align") : own("align"))?.toLowerCase();
      if (align && (["center", "right", "justify"].includes(align) || align === "left" && kind === 8)) look.alignment = align;
      const breaks = /^(1|true)$/i.test((kind === 0 || plain.has(id) ? styled("pagebreakbefore") : own("pagebreakbefore")) ?? "");
      if (kind === 0) headings.push({ id, breaks });
      else if (breaks) look.pageBreakBefore = true;
    }
    if (kind === 0) castScene = id;
    else if (text.trim()) castScene = "";
    const key = normalize(text),
      role =
        kind === 2 && key ? assignRole(ids, text, newId, extensions) : undefined;
    if (format === "fadein" && [1, 5, 6, 7, 8, 10].includes(kind)) {
      const parts = splitFadeInEffects(runs, kind);
      parts.forEach((part, index) => {
        if (index) delete look.pageBreakBefore;
        blocks.push({ ...look, id: index ? newId() : id, ...part });
      });
    } else
      blocks.push({
        ...look,
        id,
        kind,
        ...(role ? { role } : {}),
        ...(kind === 2 && dual.has(p) ? { dual: dual.get(p) } : {}),
        runs,
      });
    for (const block of blocks.slice(start)) {
      const part = block.runs.map(r => r[0]).join("");
      // Blank lines and unformatted text say nothing about a format's color.
      if (!part.trim() || plain.has(id)) continue;
      const colors = importedColors.get(block.kind) ?? [];
      colors.push({ color, mixed, text: part }); importedColors.set(block.kind, colors);
    }
  }
  const title = [...root.children].find((e) =>
    ["titlepage", "title_page", "title-page"].includes(tag(e)),
  );
  const notices: ImportNotice[] = [];
  const colors: Record<number, string> = {};
  for (const [kind, values] of importedColors) {
    if (kind === 2) continue;
    // A project format color can only represent a uniform source format.
    // Never paint uncolored paragraphs from one isolated colored fragment.
    if (values[0].color && values.every(v => !v.mixed && v.color === values[0].color)) { colors[kind] = values[0].color; continue; }
    // Black and almost black look the same: nothing to report.
    if (values.every(v => !v.mixed && ink(v.color) === black)) continue;
    const counts = new Map<string, number>();
    for (const v of values) if (!v.mixed) counts.set(ink(v.color), (counts.get(ink(v.color)) ?? 0) + 1);
    const usual = [...counts].sort((x, y) => y[1] - x[1])[0]?.[0];
    const different = values.filter(v => v.mixed || ink(v.color) !== usual);
    notices.push(notice(`${studio.labels[kind]}: In der Vorlage haben einzelne Stellen eine eigene Textfarbe. Hier hat jedes Format eine einheitliche Farbe. Abweichend gefärbt sind:`, different.map(v => excerpt(v.text))));
  }
  // Unformatted text keeps its own color next to a colored Handlung format.
  for (const block of blocks) {
    const own = plain.get(block.id);
    if (own && ink(own.color) !== ink(colors[1])) block.textColor = own.color ?? black;
  }
  const everyScene = headings.length > 1 && headings.every(h => h.breaks);
  if (!everyScene) {
    const broken = new Set(headings.filter(h => h.breaks).map(h => h.id));
    for (const block of blocks) if (broken.has(block.id)) block.pageBreakBefore = true;
  }
  const items: CoverItem[] = [];
  if(title){
    const titleNodes=[...title.getElementsByTagName('*')].filter(e=>['para','paragraph','image','picture'].includes(tag(e)));
    const settings=children(root,'settings')[0];
    const page=titlePage(key=>settings&&attr(settings,key)),flow=titleFlow(page);
    let fallbackLayout=false,flowUsed=false;
    const warned=new Set<string>();
    const warn=(message:string)=>{if(!warned.has(message)){warned.add(message);notices.push({text:message});}};
    const imageBytes=(ref:string)=>{
      const key=resourcePath(ref),exact=Object.keys(media).find(path=>resourcePath(path)===key);
      if(exact)return media[exact];
      const matches=Object.keys(media).filter(path=>resourcePath(path).toLowerCase()===key.toLowerCase());
      return matches.length===1?media[matches[0]]:undefined;
    };
    const isPara=(e:Element)=>['para','paragraph'].includes(tag(e));
    const resolve=(e:Element)=>{
      const local=children(e,'style')[0],chain=styleChain(styles.get(attr(local??e,'basestyle')??attr(e,'style')??'')),definition:Element|undefined=chain[0];
      const texts=children(e,'text'),lead=texts.find(t=>t.textContent)??texts[0];
      const fontNode=children(local??e,'font')[0]??children(e,'font')[0]??(definition&&children(definition,'font')[0]);
      const nodes=[lead,e,local,fontNode,...chain,title].filter(Boolean) as Element[];
      const value=(...keys:string[])=>{for(const node of nodes)for(const key of keys){const v=attr(node,key);if(v!==undefined)return v;}return undefined;};
      // Font-local units describe typography, never the object's geometry.
      const geometry=(key:string)=>{for(const node of [e,local,...chain,title]){if(node){const v=attr(node,key);if(v!==undefined)return v;}}return undefined;};
      const unit=(geometry('units')??geometry('unit'))?.toLowerCase();
      const factor=unit==='mm'?1:unit==='cm'?10:['pt','point','points'].includes(unit??'')?25.4/72:['in','inch','inches'].includes(unit??'')?25.4:unit==='px'?25.4/96:undefined;
      const dimension=(key:string,fallback:number,positive=false)=>{
        const raw=geometry(key),number=Number(raw),converted=number*(factor??0);
        if(raw!==undefined&&factor&&Number.isFinite(number)&&Math.abs(converted)<=10000&&(!positive||converted>0))return converted;
        fallbackLayout=true;return fallback;
      };
      const has=(...keys:string[])=>keys.some(key=>geometry(key)!==undefined);
      const inherited=(name:string)=>[...chain].reverse().reduce((old,style)=>flag(style,name,old),false);
      const effective=(name:string)=>flag(e,name,local?flag(local,name,inherited(name)):inherited(name));
      // Fade In paragraph layout: indents in tenths of a millimetre, spacing in lines.
      const tenths=(key:string)=>(styleNumber(value(key),-1500,1500)??0)/10;
      const left=page.left+tenths('leftindent'),width=page.width-page.right-tenths('rightindent')-left;
      const box=width>=5?{x:left,width}:{x:page.left,width:page.width-page.left-page.right};
      if(width<5)fallbackLayout=true;
      return {texts,value,dimension,has,effective,box,color:importColor(lead)??importColor(e)??importColor(local)??chain.map(importColor).find(Boolean),
        firstLine:tenths('firstlineindent'),before:styleNumber(value('spacebefore'),0,40)??0,after:styleNumber(value('spaceafter'),0,40)??0,spacing:styleNumber(value('linespacing'),.5,4)??1};
    };
    // The target page is A4. Other source formats keep their relative position.
    const scaleX=Math.abs(page.width-coverPage.width)>1?coverPage.width/page.width:1,scaleY=Math.abs(page.height-coverPage.height)>1?coverPage.height/page.height:1;
    const round=(n:number)=>Math.round(n*1000)/1000;
    const onPage=(item:CoverItem)=>{
      flowUsed=true;
      item.x=round(item.x*scaleX);item.y=round(item.y*scaleY);item.width=round(item.width*scaleX);
      if(item.type==='image'){item.height=round(item.width/item.aspectRatio!);}else item.height=round(item.height);
      if(item.y+item.height>coverPage.height){item.y=Math.max(0,round(coverPage.height-item.height));warn('Das Titelblatt ist in der Vorlage länger als eine Seite. Überstehende Teile stehen hier am unteren Seitenrand.');}
      return item;
    };
    /** Text item that the directly following source paragraph may continue. */
    let open:{item:CoverItem;style:string;bookmark?:string}|undefined;
    for(const e of titleNodes){
      const style=resolve(e),{texts,value,dimension,has,effective,box}=style;
      if(isPara(e)){
        const runs=texts.flatMap(t=>xmlRuns(t,[effective('bold'),effective('italic'),effective('underline')]));
        const text=runs.map(r=>r[0]).join('').replaceAll('\u2028','\n');
        const positioned=has('x','y','width','height');
        const rawSize=value('size','font_size','fontsize'),size=styleNumber(rawSize,6,96)??12;
        const line=flow.lineHeight(size,style.spacing);
        if(!text){
          open=undefined;
          // An image paragraph is placed by its image; every other empty
          // paragraph is an intended blank line of the title page.
          if(!positioned&&![...e.getElementsByTagName('*')].some(n=>['image','picture'].includes(tag(n))))flow.place(line,style.before,style.after);
          continue;
        }
        const family=value('font','font_name','family')??texts.map(t=>attr(t,'font')).find(Boolean)??children(children(e,'style')[0]??e,'font')[0]?.textContent?.trim()??'Courier Prime';
        const fonts:Record<string,string>={'courier':'Courier Prime','courier new':'Courier Prime','courier prime':'Courier Prime','arial':'Arial','helvetica':'Helvetica','sans serif':'Sans Serif','times':'Times Roman','times roman':'Times Roman','times new roman':'Times New Roman','serif':'Serif'};
        const font=fonts[family.toLowerCase()]??'Courier Prime';
        if(!fonts[family.toLowerCase()])warn(`Titelblattschrift „${family}“ wird als Courier Prime dargestellt; die Originalzuordnung bleibt in der Importquelle erhalten.`);
        if(rawSize!==undefined&&size!==Number(rawSize))warn('Eine Schriftgröße auf dem Titelblatt lässt sich nicht darstellen. Der Text steht hier in 12 pt.');
        const rawAlign=value('align','alignment','text-align')?.toLowerCase(),align=rawAlign==='left'||rawAlign==='right'||rawAlign==='center'?rawAlign:positioned||rawAlign||!page.complete?'center':'left';
        if(rawAlign&&!['left','right','center'].includes(rawAlign))warn('Eine Ausrichtung auf dem Titelblatt ist nicht eindeutig. Der Text steht hier mittig.');
        const first=runs[0],uniform=runs.every(r=>!!r[1]===!!first?.[1]&&!!r[2]===!!first?.[2]&&!!r[3]===!!first?.[3]);
        const sizes=new Set(texts.filter(t=>t.textContent).map(t=>attr(t,'size')??String(size)));
        if(!uniform||sizes.size>1)warn('Ein Textblock auf dem Titelblatt mischt verschiedene Schriften oder Auszeichnungen. Hier gilt für den ganzen Block die erste.');
        const format={size,font,align,bold:!!first?.[1],italic:!!first?.[2],underline:!!first?.[3],...(style.color?{color:style.color}:{})} as const;
        if(positioned){
          open=undefined;
          const x=dimension('x',box.x),y=dimension('y',flow.y),width=dimension('width',box.width,true),height=dimension('height',Math.max(12,text.split('\n').length*size*25.4/72*1.25),true);
          items.push({id:newId(),type:'text',x,y,width,height,text,...format});flow.y=y+height;
          continue;
        }
        if(!page.complete)fallbackLayout=true;
        const shift=align==='left'&&style.firstLine&&!text.includes('\n')?style.firstLine:0;
        const x=box.x+shift,width=Math.max(5,box.width-shift);
        const height=wrappedLines(text,width,size,font==='Courier Prime')*line,bookmark=attr(e,'bookmark')||undefined;
        const top=flow.place(height,style.before,style.after);
        const key=JSON.stringify([format,x,width,style.spacing]);
        // Directly following lines of the same design stay one editable block.
        if(open&&open.style===key&&!style.before&&!(bookmark&&open.bookmark)){
          open.item.text+='\n'+text;open.item.height=round(open.item.height+height);
          if(style.after)open=undefined;
          continue;
        }
        const names:Record<string,string>={title:'Titel',author:'Autor',contact:'Kontaktinformationen',copyright:'Copyright'};
        const name=bookmark&&names[bookmark.toLowerCase()];
        const item=onPage({id:newId(),type:'text',...(name?{name}:{}),x,y:top,width,height,text,...format,lineHeight:round(line/(size*25.4/72))});
        items.push(item);open=style.after?undefined:{item,style:key,bookmark};
      }else{
        open=undefined;
        let ref=value('src','filename','file','resource')??'';
        const resource=[...root.getElementsByTagName('*')].find(n=>n!==e&&attr(n,'id')===ref&&(attr(n,'src')||attr(n,'filename')||attr(n,'file')));
        if(resource)ref=attr(resource,'src')??attr(resource,'filename')??attr(resource,'file')??ref;
        let bytes=imageBytes(ref);
        if(/^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/i.test(ref)&&ref.length<7_000_000)try{bytes=Uint8Array.from(atob(ref.split(',')[1]),c=>c.charCodeAt(0));}catch{/* warning below */}
        const png=!!bytes&&bytes.length>=24&&[137,80,78,71,13,10,26,10].every((v,i)=>bytes![i]===v),jpeg=!!bytes&&bytes.length>=4&&bytes[0]===255&&bytes[1]===216&&bytes[2]===255;
        if(!bytes||!png&&!jpeg){warn('Eine Titelblattgrafik konnte nicht übernommen werden. Du kannst sie unter Werkzeuge → Titelblatt-Editor neu einsetzen.');continue;}
        let pixels:[number,number]|undefined;
        if(png){const data=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),w=data.getUint32(16),h=data.getUint32(20);if(w>0&&h>0)pixels=[w,h];}
        if(jpeg)for(let offset=2;offset+8<bytes.length;){if(bytes[offset]!==255)break;const marker=bytes[offset+1],length=bytes[offset+2]*256+bytes[offset+3];if([192,193,194,195,197,198,199,201,202,203,205,206,207].includes(marker)){const h=bytes[offset+5]*256+bytes[offset+6],w=bytes[offset+7]*256+bytes[offset+8];if(w&&h)pixels=[w,h];break;}if(length<2)break;offset+=2+length;}
        const ratio=pixels?pixels[0]/pixels[1]:150/90;
        const picture={id:newId(),type:'image' as const,name:'Importierte Titelblattgrafik',src:`data:image/${png?'png':'jpeg'};base64,${base64(bytes)}`,aspectRatio:ratio};
        if(has('x','y')){
          const width=dimension('width',150,true);
          items.push({...picture,x:dimension('x',box.x),y:dimension('y',page.top),width,height:dimension('height',width/ratio,true)});
          continue;
        }
        // The surrounding paragraph decides about indent, alignment and spacing.
        const owner=e.parentElement?.closest('para,paragraph'),frame=owner?resolve(owner):style;
        if(!page.complete||!pixels&&!has('width'))fallbackLayout=true;
        const natural=has('width')?dimension('width',150,true):(pixels?pixels[0]*fadeInPixel:150)*(styleNumber(value('scale'),.01,20)??1);
        const width=Math.min(natural,frame.box.width),height=has('width','height')&&width===natural?dimension('height',width/ratio,true):width/ratio;
        const align=frame.value('align','alignment','text-align')?.toLowerCase()??(page.complete?'left':'center');
        const x=frame.box.x+(align==='right'?frame.box.width-width:align==='left'?0:(frame.box.width-width)/2);
        items.push(onPage({...picture,x,y:flow.place(height,frame.before,frame.after),width,height}));
      }
    }
    if(flowUsed&&(scaleX!==1||scaleY!==1))warn('Das Seitenformat der Vorlage ist nicht A4. Das Titelblatt ist im Verhältnis zur Seite angepasst.');
    if(fallbackLayout&&items.length)warn('Auf dem Titelblatt fehlen für einige Teile Position oder Größe. Sie stehen an geschätzter Stelle; verschieben kannst du sie unter Werkzeuge → Titelblatt-Editor.');
  }
  notices.push(...castNotices(blocks, castLines, castAt, extensions));
  if (format === "fadein") {
    const names = new Set(blocks.filter(b => b.kind === 2).map(b => nameWords(splitRole(b.runs.map(r => r[0]).join(""), extensions).base).join(" ")).filter(Boolean));
    const spoken = [...plain.values()].filter(v => {
      if (!v.inScene) return false; // Glossaries and cast lists before the first scene.
      const name = /^\s*([^:\n\u2028]{1,40}):\s*\S/u.exec(v.text)?.[1];
      return name !== undefined && names.has(nameWords(splitRole(name, extensions).base).join(" "));
    });
    if (spoken.length) notices.push(notice(`${spoken.length === 1 ? "Eine Zeile sieht" : `${spoken.length} Zeilen sehen`} aus wie Dialog, ${spoken.length === 1 ? "ist" : "sind"} in Fade In aber als einfacher Text angelegt. Hier ${spoken.length === 1 ? "steht sie" : "stehen sie"} ebenso als Text und ${spoken.length === 1 ? "zählt" : "zählen"} nicht als Take oder Sprechzeit:`, spoken.map(v => excerpt(v.text))));
    const restyled = [...plain.values()].filter(v => v.restyled);
    if (restyled.length) notices.push(notice("Eigene Schriftgröße oder automatische Großschreibung aus Fade In wird hier nicht dargestellt:", restyled.map(v => excerpt(v.text))));
  } else if (plain.size) notices.push(notice(`${plain.size === 1 ? "Eine Zeile hat" : `${plain.size} Zeilen haben`} in der Vorlage ein Format, das es hier nicht gibt. Der Text steht als Handlung im Skript:`, [...plain.values()].map(v => excerpt(v.text))));
  return normalizeImportedDocument({
    format: "stromscript",
    version: 2,
    project: {
      id: newId(),
      ...(Object.keys(colors).length || everyScene ? { layout: {
        ...(Object.keys(colors).length ? { colors } : {}), ...(everyScene ? { sceneStartNewPage: true } : {}) } } : {}),
      ...(items.length ? { cover: { enabled: true, items } } : {}),
      ...(extensions.length ? { roleExtensions: extensions } : {}),
    },
    sourceImport: { format, xml, unmapped, warnings: notices.map(noticeText), ...(notices.length ? { notices } : {}), ...(castLines.length ? { castLines } : {}) },
    blocks,
  }, "import");
}
/** Comparable archive path: relative, URL-decoded, forward slashes. */
function resourcePath(value: string) {
  try { return decodeURIComponent(value).replaceAll("\\", "/").replace(/^(?:\.\/)+/, ""); }
  catch { return value; }
}
/** Archive names the document itself refers to, whatever their file extension. */
function referencedResources(xml: string) {
  const names = new Set<string>();
  const dom = new DOMParser().parseFromString(xml, "application/xml");
  for (const e of dom.getElementsByTagName("*"))
    for (const key of ["src", "filename", "file", "resource"]) {
      const value = attr(e, key);
      if (value && value.length <= 1000) names.add(resourcePath(value).toLowerCase());
    }
  return names;
}
/** Browsers may show a truncated picture partly; the PDF needs all of it. */
function completePNG(bytes: Uint8Array) {
  if (bytes.length < 57 || ![137, 80, 78, 71, 13, 10, 26, 10].every((v, i) => bytes[i] === v)) return false;
  const data = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let packed = false;
  for (let at = 8; at + 12 <= bytes.length;) {
    const length = data.getUint32(at), type = String.fromCharCode(...bytes.subarray(at + 4, at + 8)), end = at + 8 + length;
    if (end + 4 > bytes.length || at === 8 && type !== "IHDR") return false;
    let crc = -1;
    for (let i = at + 4; i < end; i++) {
      crc ^= bytes[i];
      for (let bit = 0; bit < 8; bit++) crc = crc >>> 1 ^ (crc & 1 ? 0xedb88320 : 0);
    }
    if ((crc ^ -1) >>> 0 !== data.getUint32(end)) return false;
    if (type === "IDAT") packed = true;
    if (type === "IEND") return packed;
    at = end + 4;
  }
  return false;
}
function completeJPEG(bytes: Uint8Array) {
  if (bytes[0] !== 255 || bytes[1] !== 216 || bytes[2] !== 255) return false;
  for (let i = bytes.length - 1; i > 3; i--) if (bytes[i] === 217 && bytes[i - 1] === 255) return true;
  return false;
}
/** A picture is only used when it is complete and the browser can decode it. */
async function readablePicture(bytes: Uint8Array) {
  const type = completePNG(bytes) ? "image/png" : completeJPEG(bytes) ? "image/jpeg" : undefined;
  if (!type) return false;
  try { const picture = await createImageBitmap(new Blob([bytes as BlobPart], { type })); picture.close(); return true; }
  catch { return false; }
}
export async function importFile(file: File): Promise<Document> {
  const extension = file.name.split(".").at(-1)?.toLowerCase();
  if (file.size > (extension === "stromscript" ? 80_000_000 : 20_000_000))
    throw Error(
      "Datei überschreitet die zulässige Größe (Import 20 MB, Projekt 80 MB).",
    );
  if (extension === "stromscript")
    return validate(repairParagraphIds(JSON.parse(await file.text())));
  if (extension === "fountain" || extension === "txt") {
    const text = await file.text();
    return importedDocument(extension === "fountain" ? parseFountain(text) : textDocument(text, 1).doc, extension, text);
  }
  if (extension === "fdx") return parseScriptXML(await file.text(), "fdx");
  if (extension === "fadein") {
    const bytes = new Uint8Array(await file.arrayBuffer());
    let count = 0;
    const main = unzipSync(bytes, {
      filter: (f) => {
        if (f.name !== "document.xml") return false;
        if (++count > 1 || f.originalSize > 20_000_000)
          throw Error("document.xml ist zu groß oder mehrfach vorhanden.");
        return true;
      },
    })["document.xml"];
    if (!main)
      throw Error("Der Fade-In-ZIP-Container enthält keine document.xml.");
    const xml = strFromU8(main);
    // Fade In stores pictures without a file extension in the archive root.
    // Only entries named by the document are read, within unchanged limits.
    const referenced = /<!DOCTYPE|<!ENTITY/i.test(xml) ? new Set<string>() : referencedResources(xml);
    let imageCount = 0, imageBytes = 0;
    const media = referenced.size ? unzipSync(bytes, {
      filter: (f) => {
        if (f.name === "document.xml" || !referenced.has(resourcePath(f.name).toLowerCase()) ||
            f.originalSize > 5_000_000 || imageCount >= 32 || imageBytes + f.originalSize > 20_000_000) return false;
        imageCount++;
        imageBytes += f.originalSize;
        return true;
      },
    }) : {};
    for (const name of Object.keys(media)) if (!await readablePicture(media[name])) delete media[name];
    const doc = parseScriptXML(xml, "fadein", media);
    (doc.sourceImport as any).archiveBase64 = base64(bytes);
    return doc;
  }
  throw Error("Dieses Dateiformat wird nicht unterstützt.");
}
export function htmlDocument(
  html: string,
  current: number,
  known: string[],
): { doc: Document; structured: boolean } {
  const dom = new DOMParser().parseFromString(html, "text/html");
  const native = dom
    .querySelector("[data-stromscript]")
    ?.getAttribute("data-stromscript");
  if (native) {
    try {
      return {
        doc: validate(
          JSON.parse(
            new TextDecoder().decode(
              Uint8Array.from(atob(native), (c) => c.charCodeAt(0)),
            ),
          ),
        ),
        structured: true,
      };
    } catch {
      /* Fall back to the visible text. */
    }
  }
  dom.querySelectorAll("script,style,template,head").forEach((n) => n.remove());
  const elements: Element[] = [],
    rows: Run[][] = [];
  const walker = dom.createTreeWalker(
    dom.body,
    NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT,
  );
  let last: Element | undefined;
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const br = node instanceof Element && tag(node) === "br";
    if (node.nodeType !== 3 && !br) continue;
    const parent = br ? (node as Element) : node.parentElement!;
    const block =
      parent.closest("p,div,li,pre,h1,h2,h3,h4,h5,h6,td,th") ?? dom.body;
    let value = br ? "\u2028" : (node.textContent ?? "");
    if (!br && !parent.closest("pre")) value = value.replace(/\s+/g, " ");
    else value = value.replace(/\r\n?|\n/g, "\u2028");
    if (!value || (!value.trim() && block === dom.body)) continue;
    if (block !== last) {
      elements.push(block);
      rows.push([]);
      last = block;
    }
    let bold = false,
      italic = false,
      under = false;
    for (
      let e: Element | null = parent;
      e && e !== dom.body;
      e = e.parentElement
    ) {
      const css = (e as HTMLElement).style,
        n = tag(e);
      bold ||=
        ["b", "strong"].includes(n) ||
        css.fontWeight === "bold" ||
        Number(css.fontWeight) >= 600;
      italic ||= ["i", "em"].includes(n) || css.fontStyle === "italic";
      under ||= n === "u" || css.textDecoration.includes("underline");
    }
    rows
      .at(-1)!
      .push(under ? [value, bold, italic, true] : [value, bold, italic]);
  }
  if (!rows.length) return textDocument("", current, known);
  const result = textDocument(
    rows.map((r) => r.map((s) => s[0]).join("")).join("\n"),
    current,
    known,
  );
  result.doc.blocks.forEach((b, i) => {
    b.runs = rows[i];
    const e = elements[i],
      kind = attr(e, "data-kind");
    const mapped =
      kind !== undefined && /^\d+$/.test(kind) && Number(kind) <= 10
        ? Number(kind)
        : namedKind(attr(e, "data-type") ?? attr(e, "class") ?? "");
    if (mapped !== undefined) {
      b.kind = mapped;
      result.structured = true;
    }
    if (b.kind === 2) b.role = newId();
  });
  const ids = new Map<string, Set<string>>();
  for (const b of result.doc.blocks)
    if (b.kind === 2)
      b.role = assignRole(ids, b.runs.map((r) => r[0]).join(""), newId);
  if (result.structured) result.doc = importedDocument(result.doc, "html", html);
  return result;
}
export function nativeHTML(doc: Document) {
  const root = document.createElement("div");
  root.dataset.stromscript = base64(
    new TextEncoder().encode(JSON.stringify(doc)),
  );
  for (const b of doc.blocks) {
    const p = document.createElement("p");
    p.dataset.kind = String(b.kind);
    for (const r of b.runs) {
      const span = document.createElement("span");
      span.textContent = r[0];
      span.style.fontWeight = r[1] ? "bold" : "normal";
      span.style.fontStyle = r[2] ? "italic" : "normal";
      span.style.textDecoration = r[3] ? "underline" : "none";
      p.append(span);
    }
    root.append(p);
  }
  return root.outerHTML;
}
