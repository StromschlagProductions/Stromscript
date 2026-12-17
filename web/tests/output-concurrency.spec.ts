import {pacedKeys} from "./helpers/paced-keys";
import { test, expect } from "./helpers/platform-test";
import { readFileSync, mkdirSync, writeFileSync, existsSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {spawnSync} from "node:child_process";
import { PDFDocument } from "pdf-lib";
import { createHash } from "node:crypto";
import { writingFixture } from "./helpers/writing";
import { ready } from "./helpers/drive";
const budgets = JSON.parse(readFileSync("../ci/performance/budgets.json", "utf8")).web;

test("PDF generation of a large document leaves real keyboard input, author Undo and recovery responsive", async ({ page, nativeApp, browserName }, info) => {
  test.skip(!process.env.STROM_OUTPUT_PERF || browserName !== "chromium", "Explicit PDF/input concurrency measurement");
  test.setTimeout(120000);
  await ready(page);
  await page.locator("#file").setInputFiles({ name: "SYNTH-PDF.stromscript", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(writingFixture(12))) });
  await expect(page.locator("#paper")).toHaveAttribute("data-pagination", "ready", { timeout: 60000 });
  await page.evaluate(() => document.fonts.ready);
  await page.locator(".tiptap").press("Control+End");
  const authorText = () => page.evaluate(async () => {
    const editor = (window as any).__strom?.editor ?? (await import("/Stromscript/src/main.ts" as string)).editor;
    return editor.state.doc.textContent as string;
  });
  const digest = (text: string) => createHash("sha256").update(text).digest("hex");
  const before = await authorText();
  await page.evaluate(() => {
    const state = window as any;
    state.outputProbe = { keys: [], tasks: [], nativeFrames: [] };
    // Publish latency only when native ink belongs to this or a later author
    // revision. An arbitrary earlier paint event is not a completed key.
    if(state.__STROM_GDI){
      const editor=state.__strom.editor,versions=new WeakMap();let revision=0;
      editor.on('transaction',({transaction}:any)=>{if(!transaction.docChanged)return;versions.set(editor.state.doc,++revision);const key=state.outputProbe.keys.at(-1);if(key)key.version=revision;});
      window.addEventListener('strom-gdi-painted',(event:any)=>{const version=versions.get(event.detail.doc);state.outputProbe.nativeFrames.push({at:performance.now(),version,current:event.detail.doc===editor.state.doc});if(!version)return;for(const key of state.outputProbe.keys)if(key.version&&key.version<=version&&!key.alignedPaint&&!key.alignedScheduled){key.alignedScheduled=true;requestAnimationFrame(()=>requestAnimationFrame(()=>key.alignedPaint=performance.now()-key.at));}if(event.detail.doc!==editor.state.doc)return;for(const key of state.outputProbe.keys)if(key.version&&key.version<=version&&!key.paint&&!key.scheduled){key.scheduled=true;requestAnimationFrame(()=>requestAnimationFrame(()=>key.paint=performance.now()-key.at));}});
    }
    state.outputObserver = new PerformanceObserver(list => state.outputProbe.tasks.push(...list.getEntries().map(item => item.duration)));
    state.outputObserver.observe({ type: "longtask" });
    document.addEventListener("keydown", event => {
      if (event.ctrlKey || event.metaKey || event.key.length !== 1) return;
      const start = performance.now(), record = { key: event.key, trusted: event.isTrusted, at:start,paint: 0, version:0,scheduled:false, delay: Math.max(0, start - event.timeStamp) };
      state.outputProbe.keys.push(record);
      const painted=()=>requestAnimationFrame(() => requestAnimationFrame(() => record.paint = performance.now() - start));
      if(!state.__STROM_GDI)painted();
    }, true);
  });
  page.on("pageerror", error => console.log("OUTPUT_PAGE_ERROR " + error.message));
  page.on("console", message => { if (message.type() === "error" || /page reload|Outdated Optimize Dep/.test(message.text())) console.log("OUTPUT_DIAGNOSTIC " + message.text().slice(0, 300)); });
  const error = new Promise<never>((_, reject) => page.on("dialog", dialog => {
    console.log("OUTPUT_DIALOG " + dialog.type());
    reject(Error(dialog.message() || dialog.type())); void dialog.dismiss();
  }));
  void error.catch(() => {}); // The event may precede the awaited typing command.
  const pdfPath = join(mkdtempSync(join(tmpdir(), "strom-output-files-")), "SYNTH-PDF.pdf");
  nativeApp?.dialogs([pdfPath]);
  const downloaded = nativeApp ? undefined : page.waitForEvent("download", { timeout: 30000 });
  await page.evaluate(() => document.querySelector<HTMLButtonElement>("#pdf")!.click());
  const start = Date.now();
  const fixedCadence=process.env.STROM_OUTPUT_FIXED_CADENCE==='1';
  const cadence=fixedCadence?await pacedKeys(page," messbar",80):undefined;
  if(!fixedCadence)await page.keyboard.type(" messbar", { delay: 80 });
  const stall = Date.now() - start - 640;
  const bytes = await Promise.race([error, (async () => {
    if (nativeApp) { await expect.poll(() => existsSync(pdfPath), { timeout: 30000 }).toBe(true); return readFileSync(pdfPath); }
    const stream = await (await downloaded!).createReadStream(), chunks = [];
    for await (const chunk of stream!) chunks.push(chunk);
    return Buffer.concat(chunks);
  })()]);
  let nativeSnapshot:unknown;
  if(nativeApp&&new URL(page.url()).searchParams.get('b17gdi')==='1'){
    const proof=spawnSync(process.env.PYTHON??'python',['-c',"import fitz,json,sys; d=fitz.open(sys.argv[1]); text=' '.join(' '.join(p.get_text() for p in d).split()); print(json.dumps({'hasLateInput':'messbar' in text,'containsOriginalTail':' '.join(sys.argv[2].split()) in text,'pages':len(d)}))",pdfPath,before.slice(-90)],{encoding:'utf8'});
    expect(proof.status,'Independent PDF snapshot read: '+proof.stderr).toBe(0);
    nativeSnapshot=JSON.parse(proof.stdout);expect(nativeSnapshot).toMatchObject({hasLateInput:false,containsOriginalTail:true});
  }
  const pdf = await PDFDocument.load(bytes);
  expect(pdf.getPageCount()).toBeGreaterThan(100);
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  await page.waitForFunction(()=>(window as any).outputProbe.keys.length===8&&(window as any).outputProbe.keys.every((k:any)=>k.paint>0));
  const result = await page.evaluate(() => { const state = window as any; state.outputObserver.disconnect(); return state.outputProbe; });
  const record = { sourceCommit: process.env.STROM_OUTPUT_SOURCE ?? process.env.GITHUB_SHA ?? "local-candidate", platform: nativeApp ? "WebView2" : browserName,
    protocol:fixedCadence?'trusted-cdp-fixed-80ms':'playwright-serial-delay-80ms',cadence,pages: pdf.getPageCount(),nativeSnapshot, stall, functionalVerified: false, complete: false,
    commands: [] as { name: string; duration: number }[], ...result };
  const path = info.outputPath("output-concurrency.json"); mkdirSync(info.outputDir, { recursive: true });
  try {
    expect(digest(await authorText())).toBe(digest(before + " messbar"));
    for (const [name, key, expected] of [["Undo", "Control+z", before], ["Redo", "Control+Shift+z", before + " messbar"]]) {
      await page.evaluate(()=>{const w=window as any;w.commandPaint=w.__STROM_GDI?new Promise<void>(resolve=>window.addEventListener('strom-gdi-painted',()=>resolve(),{once:true})):Promise.resolve();});
      const start = Date.now(); await page.keyboard.press(key);
      await page.evaluate(()=>(window as any).commandPaint);
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      record.commands.push({ name, duration: Date.now() - start });
      const actual=await authorText();
      if(actual!==expected)(record as any).undoDiagnostic={name,actualLength:actual.length,expectedLength:expected.length,remainingTypedCharacters:actual.length-before.length,keyIntervalsMs:result.keys.slice(1).map((k:any,i:number)=>k.at-result.keys[i].at)};
      expect(digest(actual)).toBe(digest(expected));
    }
    await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
    record.functionalVerified = true;
    if(cadence)expect(cadence.maxDispatchJitterMs,'Controller must keep independent 80 ms deadlines').toBeLessThan(30);
    expect(result.keys).toHaveLength(8);
    expect(result.keys.every((key: any) => key.trusted)).toBe(true);
    const paints = result.keys.map((key: any) => key.paint).sort((a: number, b: number) => a - b);
    expect(paints[Math.ceil(paints.length * .95) - 1]).toBeLessThanOrEqual(budgets.typingP95Ms);
    expect(Math.max(...paints)).toBeLessThanOrEqual(budgets.typingMaxMs);
    expect(Math.max(...result.keys.map((key: any) => key.delay))).toBeLessThanOrEqual(budgets.inputDelayMaxMs);
    expect(stall).toBeLessThanOrEqual(budgets.typingStallMs);
    expect(Math.max(0, ...result.tasks)).toBeLessThanOrEqual(budgets.longTaskMaxMs);
    expect(Math.max(...record.commands.map(command => command.duration))).toBeLessThanOrEqual(budgets.commandMaxMs);
    record.complete = true;
  } finally {
    writeFileSync(path, JSON.stringify(record, null, 2));
    console.log("OUTPUT_CONCURRENCY " + JSON.stringify(record));
    await info.attach("output-concurrency", { path, contentType: "application/json" });
  }
});
