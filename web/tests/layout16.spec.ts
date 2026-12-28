import { test, expect, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { strToU8, zipSync } from "fflate";
import { selectLayoutProfile } from "./helpers/menus";

test.use({viewport:{width:1440,height:940}});
test.setTimeout(80000);
const mm=96/25.4, pt=72/25.4;
const saved=(page:Page)=>expect(page.locator("#status")).toHaveText("Lokal gespeichert",{timeout:15000});
const ready=(page:Page)=>expect(page.locator("#paper")).toHaveAttribute("data-pagination","ready",{timeout:15000});
const role=".tiptap p[data-kind='2']";
const kind=(page:Page,k:number)=>page.locator(`.tiptap p[data-kind="${k}"]`).first();
async function open(page:Page, long=false) {
  await page.goto("./");await expect(page.locator("#status")).toHaveText("Lokal bereit");
  const rows:[[number,string],...[number,string][]]=[[0,"INT. BAHNHOF - NACHT"],[5,"Wind"],[2,"MIRA"],[4,"leise"],[3,"Ein Zug rollt vorbei. ".repeat(long?290:1).trim()]];
  for(let i=2;i<=11;i++)rows.push([2,"MIRA"],[3,"Abfahrt."]);
  const doc={format:"stromscript",version:2,project:{layout:{cast:false,futureStyle:"keep",colors:{3:"#123456"}}},
    blocks:rows.map(([kind,t],i)=>({id:"16000000-0000-4000-8000-"+String(i).padStart(12,"0"),kind,...(kind===2?{role:"16000000-0000-4000-8000-000000000099"}:{}),runs:[[t,false,false]]}))};
  await page.locator("#file").setInputFiles({name:"PROBE.stromscript",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(doc))});
  await saved(page);await ready(page);
}
async function download(page:Page, id:string) {
  const wait=page.waitForEvent("download");
  await page.locator(id).evaluate((b:HTMLButtonElement)=>b.click());
  return (await wait).path();
}
async function native(page:Page){return JSON.parse(readFileSync(await download(page,"#download-copy"),"utf8"));}
async function pdf(page:Page){
  return JSON.parse(execFileSync("python",["-c",`import fitz,sys,json
doc=fitz.open(sys.argv[1])
print(json.dumps([dict(text=s['text'],x=s['origin'][0],font=s['font'],size=s['size'],page=p.number+1) for p in doc for b in p.get_text('dict')['blocks'] for l in b.get('lines',[]) for s in l['spans']]))`,await download(page,"#pdf")],{encoding:"utf8"})) as {text:string,x:number,font:string,size:number,page:number}[];
}
async function edit(page:Page){
  await page.getByText("Ansicht",{exact:true}).click();
  await page.locator("#profile").selectOption("edit");
  await expect(page.locator(".layout-editor")).toBeVisible();
}
const close=(p:Page)=>p.locator(".layout-editor").getByRole("button",{name:"Schließen",exact:true}).click();
const left=(page:Page,k:number)=>kind(page,k).evaluate(el=>parseFloat(getComputedStyle(el).marginLeft));

test("I57 · Classic numbers align with the script text in both modes and in the PDF",async({page})=>{
  await open(page);
  for(const mode of ["both","left"]){
    await page.locator("#take-position").evaluate((el:HTMLSelectElement,value)=>{el.value=value;el.dispatchEvent(new Event('change'))},mode);
    for(const n of ["1","10"]){
      const offset=await page.locator(role+`[data-take="${n}"]`).evaluate(el=>parseFloat(getComputedStyle(el).marginLeft)+parseFloat(getComputedStyle(el,"::before").left));
      expect(Math.abs(offset)).toBeLessThan(.05);
    }
    const items=await pdf(page);
    for(const n of ["1","10"]){
      const labels=items.filter(s=>s.text===n);
      expect(labels.some(s=>Math.abs(s.x-29.9*pt)<.1)).toBeTruthy();
      expect(labels.some(s=>s.x>500)).toBe(mode==="both");
    }
    expect(items.some(s=>s.text==="1"&&Math.abs(s.x-17.9*pt)<.1)).toBeTruthy();
  }
});

test("I13 · two independent slots, original presets, Undo, automatic save, reload and reset",async({page},info)=>{
  await open(page);
  const before=await native(page);
  await edit(page);await close(page);
  expect(await native(page)).toEqual(before);
  await edit(page);
  await page.locator("#layout-role").fill("43");
  await page.locator("#layout-weight").selectOption("regular");
  await page.locator("#layout-width").fill("105");
  await page.locator("#layout-dialogLeft").fill("22");
  await page.locator("#layout-spacing").selectOption("tight");
  await expect(page.locator("#layout-directionLeft")).toHaveValue("39");
  await page.locator("#layout-mode").selectOption("manual");
  await page.locator("#layout-directionLeft").fill("28");
  await page.locator(".layout-editor").screenshot({path:info.outputPath("custom.png")});
  await close(page);await ready(page);
  await expect(page.locator("#profile")).toHaveValue("custom1");
  await expect(kind(page,2)).toHaveCSS("font-weight","400");
  expect(await left(page,2)).toBeCloseTo(43*mm,1);
  expect(await left(page,3)).toBeCloseTo(22*mm,1);
  expect(await left(page,4)).toBeCloseTo(28*mm,1);
  await expect(kind(page,2)).toHaveCSS("margin-top","12px");
  await page.locator("#quick-undo").click();
  expect(await left(page,4)).toBeCloseTo(39*mm,1);
  await page.locator("#quick-redo").click();
  await edit(page);
  await page.locator("#layout-slot").selectOption("custom2");
  await page.locator("#layout-role").fill("9");
  await page.locator("#layout-title").selectOption("courier");
  await close(page);
  expect(await left(page,2)).toBeCloseTo(9*mm,1);
  await expect(kind(page,0)).toHaveCSS("font-size","16px");
  await expect(kind(page,0)).toHaveCSS("font-weight","700");
  const heading=(await pdf(page)).find(s=>s.text.includes("BAHNHOF"));
  expect(heading?.size).toBe(12);
  expect(heading?.font).toMatch(/Bold/i);
  await selectLayoutProfile(page,"classic"); expect(await left(page,2)).toBeCloseTo(63.5*mm,1);
  await selectLayoutProfile(page,"compact"); expect(await left(page,2)).toBe(0);
  await selectLayoutProfile(page,"custom1");await saved(page);await page.reload();
  await expect(page.locator("#profile")).toHaveValue("custom1");await ready(page);
  expect(await left(page,4)).toBeCloseTo(28*mm,1);
  const result=await native(page);expect(result.blocks).toEqual(before.blocks);
  expect(result.project.layout).toMatchObject({futureStyle:"keep",colors:{3:"#123456"},customLayouts:{
    custom1:{width:105,role:43,dialogLeft:22,roleBold:false,directionLeft:28,tight:true},custom2:{role:9,bohemian:false}}});
  await edit(page);await page.locator("#layout-reset").click();await close(page);
  expect(await left(page,2)).toBeCloseTo(63.5*mm,1);
  await selectLayoutProfile(page,"custom2");expect(await left(page,2)).toBeCloseTo(9*mm,1);
});

test("I13 · custom dialogue geometry and role continuation agree on paper and in the PDF",async({page})=>{
  await open(page,true);await edit(page);
  await page.locator("#layout-width").fill("105");
  await page.locator("#layout-dialogLeft").fill("22");
  await page.locator("#layout-weight").selectOption("regular");
  await page.locator("#layout-role").fill("45");
  await close(page);await ready(page);
  const label=page.locator(".page-continuation").first();
  await expect(label).toHaveCSS("font-weight","400");
  expect(await label.evaluate(el=>parseFloat(getComputedStyle(el).left))).toBeCloseTo(74.9*mm,1);
  const items=await pdf(page), roles=items.filter(s=>s.text.startsWith("MIRA"));
  expect(roles.some(s=>s.text.includes("FORTS."))).toBe(true);
  for(const r of roles){expect(r.x).toBeCloseTo(74.9*pt,1);expect(r.font).not.toContain("Bold");}
  expect(items.find(s=>s.text.startsWith("Ein Zug"))!.x).toBeCloseTo(51.9*pt,1);
  expect(Math.max(...items.map(s=>s.page))).toBe(Number(await page.locator("#paper").getAttribute("data-pages")));
});

test("B71 · normal, bold and partly bold Fade In headings use regular 14 pt without removing source marks",async({page})=>{
  await page.goto("./");await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await page.locator("#font-import").evaluate((b:HTMLButtonElement)=>b.click());
  await page.locator("#font-file").setInputFiles("tests/fixtures/synthetic-bohemian-a.ttf");
  await expect(page.locator("body")).toHaveAttribute("data-bohemian","ready");
  await page.getByRole("dialog",{name:"Bohemian Typewriter einrichten"}).locator(".window-close").click();
  const body=["NORMAL","FETT","GEMISCHT"].map((t,i)=>`<para><style basestyle="Scene Heading" bold="${i===1?1:0}"/><text>INT. ${t} - TAG</text>${i===2?'<text bold="1"> TEST</text>':''}</para><para><style basestyle="Character"/><text>MIRA</text></para><para><style basestyle="Dialogue"/><text bold="1">Test.</text></para>`).join("");
  const xml=`<document type="Open Screenplay Format document" version="41"><styles><style name="Scene Heading" builtin_index="1"/><style name="Character" builtin_index="3"/><style name="Dialogue" builtin_index="5"/></styles><paragraphs>${body}</paragraphs></document>`;
  await page.locator("#file").setInputFiles({name:"TEST.fadein",mimeType:"application/zip",buffer:Buffer.from(zipSync({"document.xml":strToU8(xml)}))});
  await saved(page);const before=await native(page);
  expect(before.blocks[3].runs[0][1]).toBe(true);
  await selectLayoutProfile(page,"compact");
  async function check(){
    const titles=page.locator(".tiptap .scene-heading-text");
    await expect(titles.nth(2)).toBeAttached();
    for(const el of await titles.all()){
      await expect(el).toHaveCSS("font-weight","400");await expect(el).toHaveCSS("font-family",/Bohemian/);
      expect(await el.evaluate(e=>parseFloat(getComputedStyle(e).fontSize)*.75)).toBeCloseTo(14,1);
    }
    await expect(page.locator('.tiptap p[data-kind="3"] strong').first()).toHaveCSS("font-weight","700");
  }
  await check();await saved(page);await page.reload();await expect(page.locator("body")).toHaveAttribute("data-bohemian","ready");await check();
  const items=await pdf(page);
  expect(items.filter(s=>s.size===14&&s.font.includes("SyntheticBohemianAcceptanceA"))).toHaveLength(6);
  await selectLayoutProfile(page,"classic");await edit(page);await page.locator("#layout-title").selectOption("bohemian");await close(page);await check();
  await selectLayoutProfile(page,"classic");expect((await native(page)).blocks).toEqual(before.blocks);
});

test("I13 · custom geometry stays with its project, fits a small window and renders the overview",async({page},info)=>{
  await open(page);
  await edit(page);
  await page.locator("#layout-base").selectOption("compact");
  await page.locator("#layout-width").fill("80");
  await page.locator("#layout-dialogLeft").fill("50");
  await page.locator("#layout-width").fill("125");
  await expect(page.locator("#layout-dialogLeft")).toHaveValue("25.2");
  await page.locator("#layout-role").fill("55");
  await page.setViewportSize({width:390,height:720});
  const body=page.locator(".layout-editor .window-body");
  await expect.poll(()=>body.evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(1);
  await page.locator(".layout-editor").screenshot({path:info.outputPath("narrow.png")});
  await close(page);await page.setViewportSize({width:1440,height:940});
  await saved(page);
  const a=await native(page);
  await page.locator("#quick-new").click();
  await expect(page.locator("#profile")).toHaveValue("classic");
  await selectLayoutProfile(page,"custom1");await edit(page);
  await expect(page.locator("#layout-role")).toHaveValue("63.5");
  await page.locator("#layout-role").fill("35");await close(page);
  await page.locator("#document-tabs").getByRole("tab",{name:/PROBE/}).click();
  await ready(page);expect(await left(page,2)).toBeCloseTo(55*mm,1);
  expect((await native(page)).project.layout).toEqual(a.project.layout);
  await page.locator("#page-overview-toggle").click();
  await expect(page.locator("#page-overview")).toHaveAttribute("data-ready","true",{timeout:30000});
  await expect(page.locator(".overview-sheet[data-rendered=true]").first()).toBeVisible({timeout:20000});
});
