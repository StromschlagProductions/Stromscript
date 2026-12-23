import { unzipSync, strFromU8 } from "fflate";
import {
  newId,
  normalize,
  validate,
  type Document,
  type Block,
  type Run,
  type CoverItem,
} from "./model";
import { parseFountain } from "./fountain";
import { namedKind, explicitKind, textDocument } from "./textflow";
import { assignRole } from "./roles";
import { importedDocument, normalizeImportedDocument } from "./import-normalization";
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
  const nodes = children(body, format === "fadein" ? "para" : "paragraph");
  if (!nodes.length) throw Error("Keine Skriptabsätze gefunden.");
  const ids = new Map<string, Set<string>>(),
    blocks: Block[] = [],
    unmapped: { id: string; style: string }[] = [];
  const importedColors = new Map<number, (string | undefined)[]>();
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
    const start = blocks.length;
    const id = newId();
    if (kind === undefined) {
      kind = 1;
      unmapped.push({ id, style: name || "(ohne Stil)" });
    }
    const key = normalize(text),
      role =
        kind === 2 && key ? assignRole(ids, text, newId, extensions) : undefined;
    if (format === "fadein" && [1, 5, 6, 7, 8, 10].includes(kind)) {
      const parts = splitFadeInEffects(runs, kind);
      parts.forEach((part, index) =>
        blocks.push({ id: index ? newId() : id, ...part }),
      );
    } else
      blocks.push({
        id,
        kind,
        ...(role ? { role } : {}),
        runs,
      });
    for (const block of blocks.slice(start)) {
      const colors = importedColors.get(block.kind) ?? [];
      colors.push(color); importedColors.set(block.kind, colors);
    }
  }
  const title = [...root.children].find((e) =>
    ["titlepage", "title_page", "title-page"].includes(tag(e)),
  );
  const warnings: string[] = [];
  const colors: Record<number, string> = {};
  for (const [kind, values] of importedColors) {
    // A project format color can only represent a uniform source format.
    // Never paint uncolored paragraphs from one isolated colored fragment.
    if (kind !== 2 && values.length && values[0] && values.every(value => value === values[0])) colors[kind] = values[0];
    else if (values.some(Boolean) && kind !== 2) warnings.push("Uneinheitliche Absatz-/Textfarben bleiben in der Importquelle erhalten; keine pauschale Formatfarbe gesetzt.");
  }
  const items: CoverItem[] = [];
  if(title){
    const titleNodes=[...title.getElementsByTagName('*')].filter(e=>['para','paragraph','image','picture'].includes(tag(e)));
    let nextY=45,fallbackLayout=false;
    const warned=new Set<string>();
    const warn=(message:string)=>{if(!warned.has(message)){warned.add(message);warnings.push(message);}};
    const imageBytes=(ref:string)=>{
      const clean=(v:string)=>{try{return decodeURIComponent(v).replaceAll('\\','/').replace(/^(?:\.\/)+/,'');}catch{return v;}};
      const key=clean(ref),exact=Object.keys(media).find(path=>clean(path)===key);
      if(exact)return media[exact];
      const matches=Object.keys(media).filter(path=>clean(path).toLowerCase()===key.toLowerCase());
      return matches.length===1?media[matches[0]]:undefined;
    };
    for(const e of titleNodes){
      const local=children(e,'style')[0],definition=styles.get(attr(local??e,'basestyle')??attr(e,'style')??'');
      const fontNode=children(local??e,'font')[0]??children(e,'font')[0]??(definition&&children(definition,'font')[0]);
      const nodes=[e,local,fontNode,definition,title].filter(Boolean) as Element[];
      const value=(...keys:string[])=>{for(const node of nodes)for(const key of keys){const v=attr(node,key);if(v!==undefined)return v;}return undefined;};
      // Font-local units describe typography, never the object's geometry.
      const geometry=(key:string)=>{for(const node of [e,local,definition,title]){if(node){const v=attr(node,key);if(v!==undefined)return v;}}return undefined;};
      const unit=(geometry('units')??geometry('unit'))?.toLowerCase();
      const factor=unit==='mm'?1:unit==='cm'?10:['pt','point','points'].includes(unit??'')?25.4/72:['in','inch','inches'].includes(unit??'')?25.4:unit==='px'?25.4/96:undefined;
      const dimension=(key:string,fallback:number,positive=false)=>{
        const raw=geometry(key),number=Number(raw),converted=number*(factor??0);
        if(raw!==undefined&&factor&&Number.isFinite(number)&&Math.abs(converted)<=10000&&(!positive||converted>0))return converted;
        fallbackLayout=true;return fallback;
      };
      if(['para','paragraph'].includes(tag(e))){
        const texts=children(e,'text'),runs=texts.flatMap(t=>xmlRuns(t,[flag(local??e,'bold',!!definition&&flag(definition,'bold')),flag(local??e,'italic',!!definition&&flag(definition,'italic')),flag(local??e,'underline',!!definition&&flag(definition,'underline'))]));
        const text=runs.map(r=>r[0]).join('').replaceAll('\u2028','\n');if(!text)continue;
        const family=value('font','font_name','family')??(fontNode&&(attr(fontNode,'name')??fontNode.textContent?.trim()))??'Courier Prime';
        const fonts:Record<string,string>={'courier':'Courier Prime','courier new':'Courier Prime','courier prime':'Courier Prime','arial':'Arial','helvetica':'Helvetica','sans serif':'Sans Serif','times':'Times Roman','times roman':'Times Roman','times new roman':'Times New Roman','serif':'Serif'};
        const font=fonts[family.toLowerCase()]??'Courier Prime';
        if(!fonts[family.toLowerCase()])warn(`Titelblattschrift „${family}“ wird als Courier Prime dargestellt; die Originalzuordnung bleibt in der Importquelle erhalten.`);
        const rawSize=value('size','font_size','fontsize'),size=rawSize!==undefined&&Number.isFinite(Number(rawSize))&&Number(rawSize)>=6&&Number(rawSize)<=96?Number(rawSize):12;
        if(rawSize!==undefined&&size!==Number(rawSize))warn('Eine Titelblattschriftgröße ist nicht darstellbar; 12 pt verwendet. Originaldaten bleiben erhalten.');
        const rawAlign=value('align','alignment','text-align')?.toLowerCase(),align=rawAlign==='left'||rawAlign==='right'||rawAlign==='center'?rawAlign:'center';
        if(rawAlign&&!['left','right','center'].includes(rawAlign))warn('Eine Titelblattausrichtung konnte nicht eindeutig übernommen werden; zentrierte Ersatzdarstellung und Originaldaten erhalten.');
        const first=runs[0],uniform=runs.every(r=>!!r[1]===!!first?.[1]&&!!r[2]===!!first?.[2]&&!!r[3]===!!first?.[3]);
        if(!uniform)warn('Gemischte Auszeichnungen innerhalb eines Titelblattblocks bleiben in der Importquelle erhalten; der Block verwendet die erste Textauszeichnung.');
        const x=dimension('x',30),y=dimension('y',nextY),width=dimension('width',150,true),height=dimension('height',Math.max(12,text.split('\n').length*size*25.4/72*1.25),true);
        items.push({id:newId(),type:'text',x,y,width,height,text,size,font,align,bold:!!first?.[1],italic:!!first?.[2],underline:!!first?.[3],...(importColor(e)??importColor(local)??importColor(definition)?{color:importColor(e)??importColor(local)??importColor(definition)}:{})});nextY=y+height;
      }else{
        let ref=value('src','filename','file','resource')??'';
        const resource=[...root.getElementsByTagName('*')].find(n=>n!==e&&attr(n,'id')===ref&&(attr(n,'src')||attr(n,'filename')||attr(n,'file')));
        if(resource)ref=attr(resource,'src')??attr(resource,'filename')??attr(resource,'file')??ref;
        let bytes=imageBytes(ref);
        if(/^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/i.test(ref)&&ref.length<7_000_000)try{bytes=Uint8Array.from(atob(ref.split(',')[1]),c=>c.charCodeAt(0));}catch{/* warning below */}
        const png=!!bytes&&bytes.length>=24&&[137,80,78,71,13,10,26,10].every((v,i)=>bytes![i]===v),jpeg=!!bytes&&bytes.length>=4&&bytes[0]===255&&bytes[1]===216&&bytes[2]===255;
        if(!bytes||!png&&!jpeg){warn('Eine Titelblattgrafik konnte nicht übernommen werden; die Importquelle bleibt erhalten.');continue;}
        let ratio=150/90;
        if(png){const data=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),w=data.getUint32(16),h=data.getUint32(20);if(w>0&&h>0)ratio=w/h;}
        if(jpeg)for(let offset=2;offset+8<bytes.length;){if(bytes[offset]!==255)break;const marker=bytes[offset+1],length=bytes[offset+2]*256+bytes[offset+3];if([192,193,194,195,197,198,199,201,202,203,205,206,207].includes(marker)){const h=bytes[offset+5]*256+bytes[offset+6],w=bytes[offset+7]*256+bytes[offset+8];if(w&&h)ratio=w/h;break;}if(length<2)break;offset+=2+length;}
        const width=dimension('width',150,true);
        items.push({id:newId(),type:'image',name:'Importierte Titelblattgrafik',src:`data:image/${png?'png':'jpeg'};base64,${base64(bytes)}`,x:dimension('x',30),y:dimension('y',25),width,height:dimension('height',width/ratio,true),aspectRatio:ratio});
      }
    }
    if(fallbackLayout&&items.length)warn('Titelblatt teilweise mit Ersatzmaßen dargestellt: fehlende oder nicht unterstützte Positions-/Größenangaben. Die vollständige ursprüngliche Gestaltung bleibt in der Importquelle erhalten.');
  }
  if (unmapped.length)
    warnings.push(
      `${unmapped.length} unbekannte Stilzuordnungen als Handlung erhalten.`,
    );
  return normalizeImportedDocument({
    format: "stromscript",
    version: 2,
    project: {
      id: newId(),
      ...(Object.keys(colors).length ? { layout: { colors } } : {}),
      ...(items.length ? { cover: { enabled: true, items } } : {}),
      ...(extensions.length ? { roleExtensions: extensions } : {}),
    },
    sourceImport: { format, xml, unmapped, warnings },
    blocks,
  }, "import");
}
export async function importFile(file: File): Promise<Document> {
  const extension = file.name.split(".").at(-1)?.toLowerCase();
  if (file.size > (extension === "stromscript" ? 80_000_000 : 20_000_000))
    throw Error(
      "Datei überschreitet die zulässige Größe (Import 20 MB, Projekt 80 MB).",
    );
  if (extension === "stromscript")
    return validate(JSON.parse(await file.text()));
  if (extension === "fountain" || extension === "txt") {
    const text = await file.text();
    return importedDocument(extension === "fountain" ? parseFountain(text) : textDocument(text, 1).doc, extension, text);
  }
  if (extension === "fdx") return parseScriptXML(await file.text(), "fdx");
  if (extension === "fadein") {
    const bytes = new Uint8Array(await file.arrayBuffer());
    let count = 0,
      imageCount = 0,
      imageBytes = 0;
    const files = unzipSync(bytes, {
      filter: (f) => {
        if (f.name === "document.xml") {
          if (++count > 1 || f.originalSize > 20_000_000)
            throw Error("document.xml ist zu groß oder mehrfach vorhanden.");
          return true;
        }
        if (
          (/\.(png|jpe?g)$/i.test(f.name) || /^(?:images|resources|assets)\//i.test(f.name)) &&
          f.originalSize <= 5_000_000 &&
          imageCount < 32 &&
          imageBytes + f.originalSize <= 20_000_000
        ) {
          imageCount++;
          imageBytes += f.originalSize;
          return true;
        }
        return false;
      },
    });
    if (!files["document.xml"])
      throw Error("Der Fade-In-ZIP-Container enthält keine document.xml.");
    const doc = parseScriptXML(
      strFromU8(files["document.xml"]),
      "fadein",
      files,
    );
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
