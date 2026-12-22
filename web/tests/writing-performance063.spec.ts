import { openFileSubmenu } from "./helpers/menus";
import { test, expect } from "./helpers/perf-test";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fakeGoogle, ready, connect } from "./helpers/drive";
import { writingFixture } from "./helpers/writing";
import { cpuSummary, mainThreadSummary } from "../../ci/performance/profile-summary.mjs";
// The full matrix can be long; an individual hidden/blocked UI action must
// still fail promptly and retain the current stage instead of hanging 30 min.
test.use({ actionTimeout: 15000, screenshot: 'only-on-failure' });
test("063 real keyboard and mouse long-writing measurement", async ({
  page,
  browserName,
}) => {
  test.skip(!process.env.STROM_PERF, "Explicit performance recording only");
  test.setTimeout(1800000);
  const folder = process.env.STROM_PERF!;
  mkdirSync(folder, { recursive: true });
  // Even a Google-only Playwright route enables CDP interception for the
  // native IPC fetches. The real desktop/offline case needs no fake provider.
  const nativeOffline=!!process.env.STROM_TAURI_EXE&&(process.env.STROM_PERF_DRIVES??"").split(",").every(x=>x==="off");
  const google = await fakeGoogle(page,undefined,!nativeOffline);
  if (process.env.STROM_PERF_RUNTIME) await page.addInitScript(() => {
    localStorage.setItem("stromscript-status-display", JSON.stringify(["runtimeTotal", "runtimeScene", "runtimeCursor"]));
  });
  if (process.env.STROM_PERF_WORKSHOP_OPEN) await page.addInitScript(open => {
    localStorage.setItem("stromscript-workshop-open", open);
  }, process.env.STROM_PERF_WORKSHOP_OPEN);
  if (process.env.STROM_PERF_SCENE_FOCUS === '1' || process.env.STROM_PERF_TYPEWRITER === '1') await page.addInitScript(()=>localStorage.setItem('stromscript-show-intro','false'));
  await ready(page);
  if(process.env.STROM_PERF_TYPEWRITER==='1'){
    await page.getByText('Werkzeuge',{exact:true}).click();await page.locator('#typewriter-settings-open').click();
    const sound=page.getByRole('dialog',{name:'Schreibmaschinensound',exact:true});
    await sound.getByLabel('Schreibmaschinensound aktivieren').check();await sound.getByLabel('Lautstärke',{exact:true}).fill('37');
    await expect(sound.locator('p[role=status]')).toHaveText('Klänge bereit');await sound.locator('.window-close').click();
  }
  if (new URL(page.url()).searchParams.get("b17gdi") === "1") {
    await expect.poll(() => page.evaluate(() => (window as any).__STROM_GDI?.status)).toBe("ready");
    console.log("PERF_GDI_ACTIVE", JSON.stringify(await page.evaluate(() => (window as any).__STROM_GDI)));
    if(process.env.STROM_GDI_DISPLAY_DIAGNOSTIC==='1'){
      const cpu=await page.locator('#b17-gdi-surface canvas[data-gdi-plane=display]').evaluate((c:HTMLCanvasElement)=>{const value=c.getContext('2d')!.getContextAttributes().willReadFrequently as unknown;return{raw:value,cpu:value===true||value==='true'};});
      expect(cpu.cpu).toBe(process.env.STROM_GDI_DISPLAY_CPU==='1');console.log('B17_DISPLAY_CONTEXT',JSON.stringify({cpu,diagnosticReload:true}));
    }
  }
  const cdp =
    browserName === "chromium"
      ? await page.context().newCDPSession(page)
      : undefined;
  const results: any[] = [];
  const scriptNotes=Number(process.env.STROM_PERF_SCRIPT_NOTES??0);
  const planningIdeas = Math.max(scriptNotes,Number(process.env.STROM_PERF_IDEAS ?? 0));
  const typedWord = " messbar",
    keyIntervalMs = 80;
  const expectedCases =
    (process.env.STROM_PERF_SIZES ?? "0,7,12").split(",").length *
    (process.env.STROM_PERF_MODES ?? "pages,continuous").split(",").length *
    (process.env.STROM_PERF_DRIVES ?? "off,connected,upload").split(",")
      .length *
    (process.env.STROM_PERF_LOCATIONS ?? "start,middle,end").split(",").length;
  let activeCase: unknown;
  let stage = "initializing";
  let frameIndex = 0,
    frames: any[] = [],
    recording = false,
    recordingLabel = "";
  function save(complete = false) {
    writeFileSync(
      join(folder, "measurements.json"),
      JSON.stringify(
        {
          schema: 1,

          displayDiagnostic:process.env.STROM_GDI_DISPLAY_DIAGNOSTIC==='1'?{cpu:process.env.STROM_GDI_DISPLAY_CPU==='1',reload:true}:null,
          sourceCommit: process.env.STROM_PERF_SOURCE ?? process.env.GITHUB_SHA,
          protocol: { typedKeys: typedWord.length, keyIntervalMs },
          expectedCases,
          complete,
          activeCase: complete ? undefined : activeCase,
          stage,
          browser: browserName,
          runtimeEnabled: !!process.env.STROM_PERF_RUNTIME,
          typewriterEnabled: process.env.STROM_PERF_TYPEWRITER==='1',
          scriptNotes,
          recordedAt: new Date().toISOString(),
          results,
        },
        null,
        2,
      ),
    );
    writeFileSync(join(folder, "frames.json"), JSON.stringify(frames));
  }
  save();
  cdp?.on("Page.screencastFrame", async (frame: any) => {
    if (recording) {
      const name = `frame-${String(frameIndex++).padStart(6, "0")}.jpg`;
      writeFileSync(join(folder, name), Buffer.from(frame.data, "base64"));
      frames.push({
        name,
        at: frame.metadata.timestamp,
        label: recordingLabel,
      });
    }
    await cdp.send("Page.screencastFrameAck", { sessionId: frame.sessionId });
  });
  for (const copies of (process.env.STROM_PERF_SIZES ?? "0,7,12")
    .split(",")
    .map(Number)) {
    const fixture = writingFixture(copies);
    if (planningIdeas) fixture.project = { ...fixture.project, ideas: Array.from({length:planningIdeas},(_,i)=>({
      id: "06400000-0000-4000-8000-"+String(i+1).padStart(12,"0"),
      text: "Synthetischer Planungsgedanke "+i+". "+"Notiz außerhalb des Skripts. ".repeat(12),
    })) };
    if(scriptNotes){
      const boundaries:number[]=[];let offset=0;for(const block of fixture.blocks){boundaries.push(offset);offset+=2+block.runs.reduce((n:number,r:any)=>n+(typeof r[0]==='string'?r[0].length:1),0);}
      (fixture.project as any).scriptNotes={format:'stromscript.script-notes',version:1,items:(fixture.project as any).ideas.slice(0,scriptNotes).map((e:any,i:number)=>({ideaId:e.id,position:boundaries[Math.floor(i*boundaries.length/scriptNotes)]}))};
    }
    await page.locator("#file").setInputFiles({
      name: `SYNTHETISCH-${copies}.stromscript`,
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(fixture)),
    });
    await expect(page.locator("#status")).toHaveText("Lokal gespeichert", {
      timeout: 120000,
    });
    await page.waitForTimeout(1000);
    await page.waitForFunction(
      () =>
        document.querySelector<HTMLElement>("#paper")?.dataset.pagination !==
        "pending",
      {},
      { timeout: 120000 },
    );
    if (planningIdeas) {
      if(await page.locator("#navigator-toggle").getAttribute("aria-expanded")==="false")await page.locator("#navigator-toggle").click();
      await page.locator("#side-tab-plan").click();
      await expect(page.locator("#plan-panel")).toBeVisible();
      await expect(page.locator(".ideas .idea")).toHaveCount(planningIdeas);
    }
    if (process.env.STROM_PERF_RUNTIME)
      await expect(page.locator("#navigator-statistics")).toContainText("Spielzeit ≈", { timeout: 30000 });
    if (process.env.STROM_PERF_ZOOM) {
      await page.locator("#zoom").selectOption(process.env.STROM_PERF_ZOOM);
      await expect(page.locator("#paper")).toHaveAttribute(
        "data-pagination",
        "ready",
      );
    }
    if (process.env.STROM_PERF_FILE && process.env.STROM_TAURI_EXE) {
      await page.locator(".tiptap").press("Control+s");
      const choice = page.getByRole("dialog", { name: "Speichern unter", exact: true });
      await choice.getByLabel("Geräteabgleich", { exact: true }).uncheck();
      await choice.getByRole("button", { name: "Speichern", exact: true }).click();
      await expect(page.locator("#native-target")).toHaveAttribute("data-state", "saved");
    }
    for (const mode of (
      process.env.STROM_PERF_MODES ?? "pages,continuous"
    ).split(",")) {
      if ((await page.locator("body").getAttribute("data-view")) !== mode)
        await page.locator("#view-mode").click();
      await page.waitForTimeout(600);
      for (const drive of (
        process.env.STROM_PERF_DRIVES ?? "off,connected,upload"
      ).split(",")) {
        activeCase = { copies, mode, drive }; stage = "drive-transition"; save();
        if (
          drive === "off" &&
          (await page.locator("#drive-account-status").textContent())?.includes(
            "Drive verbunden",
          )
        ) {
          await page.getByText("Datei", { exact: true }).click();
          await openFileSubmenu(page, "Google Drive"); await page.locator("#drive-connect").click();
          const d = page.getByRole("dialog", {
            name: "Google Drive verbinden",
            exact: true,
          });
          await d
            .getByRole("button", { name: "Verbindung trennen", exact: true })
            .click();
          await d
            .getByRole("button", { name: "Schließen", exact: true })
            .click();
        }
        if (drive !== "off") {
          stage = "drive-connect"; save();
          if (
            !(
              await page.locator("#drive-account-status").textContent()
            )?.includes("Drive verbunden")
          )
            await connect(page);
          stage = "drive-save"; save();
          await test.step("Confirm Drive through the actual built Save As command before typing", async () => {
            // The preceding manual save may still be completing a newer
            // snapshot. A real user cannot invoke a disabled Save As command.
            // Only command setup waits here; typing still overlaps saving.
            await expect(page.locator("#save-as")).toBeEnabled({timeout:15000});
            await page.locator("#save-as").evaluate((button:HTMLButtonElement)=>button.click());
            const choice=page.getByRole("dialog",{name:"Speichern unter",exact:true});
            await expect(choice).toBeVisible();
            await choice.getByLabel("Speicherziel",{exact:true}).selectOption("drive");
            await choice.getByRole("button",{name:"Speichern",exact:true}).click();
            await expect(page.locator("#sync-status")).toContainText("Auf Drive gespeichert",{timeout:120000});
            await expect(page.locator("#sync-status")).toHaveClass(/confirmed/);
          }, { timeout: 120000 });
          if (drive === "upload") {
            google.holdNextUpload();
            await page.locator(".tiptap").click();
            await page.keyboard.type("X");
            // Exercise the ordinary shared save command. Built products have
            // no Vite source module URL or private debug API.
            await page.locator("#save").evaluate((button:HTMLButtonElement)=>button.click());
            await expect.poll(() => google.held, { timeout: 15000 }).toBe(true);
          }
        }
        for (const location of (
          process.env.STROM_PERF_LOCATIONS ?? "start,middle,end"
        ).split(",")) {
          activeCase = { copies, mode, drive, location };
          stage = "writing-case";
          save();
          const editor = page.locator(".tiptap"),
            paragraphs = editor.locator('p[data-kind="3"]'),
            total = await paragraphs.count();
          const n =
            location === "start"
              ? 0
              : ["quarter", "middle", "threequarters"].includes(location)
                ? Math.floor(
                    total *
                      (location === "quarter"
                        ? 0.25
                        : location === "middle"
                          ? 0.5
                          : 0.75),
                  )
                : total - 1;
          const paragraph = paragraphs.nth(n);
          if (process.env.STROM_PERF_SCENE_FOCUS === '1') {
            // Same instrument and budgets; only the real user view changes.
            if(await page.locator('#navigator-toggle').getAttribute('aria-expanded')!=='true')await page.locator('#navigator-toggle').click();
            await page.locator('#side-tab-scenes').click();
            const toggle=page.locator('#scene-focus-toggle');
            if(await toggle.getAttribute('aria-pressed')==='true')await toggle.click();
            await paragraph.evaluate((el:any)=>{const e=el.closest('.tiptap').editor;let at=0;e.state.doc.forEach((node:any,pos:number)=>{if(node.attrs.id===el.id)at=pos+1;});e.commands.setTextSelection(at);e.view.focus();});
            await toggle.click();
            await expect(toggle).toHaveAttribute('aria-pressed','true');
            await expect(page.locator('#paper')).toHaveAttribute('data-pagination','ready');
            await expect(paragraph).toBeVisible();
          }
          // STROM_PERF_RECORD=0: keine Bildschirm- oder CPU-Aufzeichnung,
          // damit sie die Grenzwertprüfung nicht selbst belastet.
          const video =
            process.env.STROM_PERF_RECORD !== "0" &&
            copies >= 7 &&
            ["quarter", "middle", "threequarters"].includes(location) &&
            mode === "pages";
          if (video && cdp) {
            recordingLabel = `${copies}-${mode}-${drive}-${location}`;
            recording = true;
            await cdp.send("Page.startScreencast", {
              format: "jpeg",
              quality: 65,
              maxWidth: 1200,
              maxHeight: 750,
              everyNthFrame: 1,
            });
          }
          if (video && cdp) await page.waitForTimeout(100);
          // Deliberate user browsing ends the semantic zoom lease before the
          // instrument positions its middle/end writing sample. Otherwise a
          // queued zoom restore can race the synthetic scroll and mouse click.
          const viewport=await page.locator('main').boundingBox();
          if(!viewport)throw Error('Writing viewport is not visible');
          await page.mouse.move(viewport.x+viewport.width/2,viewport.y+Math.min(120,viewport.height/2));
          await page.mouse.wheel(0,1);
          await paragraph.scrollIntoViewIfNeeded();
          const box = await paragraph.evaluate((el) => {
            const r = document.createRange();
            r.selectNodeContents(el);
            const main = document
              .querySelector("main")!
              .getBoundingClientRect();
            const editor=el.closest('.tiptap')!;
            const rect = [...r.getClientRects()].find(
              (r) => {
                const left=Math.max(r.left,main.left+2),right=Math.min(r.right,main.right-2);
                const x=left+Math.min(70,(right-left)/2),y=r.top+r.height/2;
                return r.width > 8 &&
                r.height > 0 &&
                r.height < 45 &&
                r.top > main.top + 5 &&
                r.bottom < main.bottom - 5 && right-left>8 && editor.contains(document.elementFromPoint(x,y));
              },
            );
            return rect
              ? { x: Math.max(rect.left,main.left+2), y: rect.y, width: Math.min(rect.right,main.right-2)-Math.max(rect.left,main.left+2), height: rect.height }
              : null;
          });
          if (!box) throw Error("Missing visible text line");
          await page.mouse.click(
            box.x + Math.min(70, box.width / 2),
            box.y + box.height / 2,
          );
          if(!await editor.evaluate(el=>document.activeElement===el))console.log('PERF_MOUSE_FOCUS',JSON.stringify(await page.evaluate(({x,y})=>({
            point:{x,y},hit:document.elementFromPoint(x,y)?.outerHTML.slice(0,250),active:document.activeElement?.outerHTML.slice(0,250),
            documentFocused:document.hasFocus(),mainInert:document.querySelector('main')?.inert,bodyClasses:document.body.className,
          }),{x:box.x+Math.min(70,box.width/2),y:box.y+box.height/2})));
          await expect(editor).toBeFocused();
          if (video && cdp) await page.waitForTimeout(100);
          await page.evaluate(() => {
            const w = window as any;
            w.perf063 = { keys: [], long: [] };
            if(w.__STROM_GDI)w.__STROM_GDI.samples=[];
            w.observer063?.disconnect();
            w.observer063 = new PerformanceObserver((list) =>
              w.perf063.long.push(
                ...list
                  .getEntries()
                  .map((e) => ({ start: e.startTime, duration: e.duration })),
              ),
            );
            w.observer063.observe({ type: "longtask", buffered: false });
            if (!w.key063) {
              w.key063 = true;
              let revision=0;const versions=new WeakMap();
              if(w.__STROM_GDI){const editor=w.__strom.editor;
                editor.on('transaction',({transaction}:any)=>{if(!transaction.docChanged)return;versions.set(editor.state.doc,++revision);const key=w.perf063?.keys.at(-1);if(key)key.version=revision;});
                window.addEventListener('strom-gdi-painted',(event:any)=>{if(event.detail.doc!==editor.state.doc)return;const version=versions.get(event.detail.doc);if(!version)return;for(const key of w.perf063.keys)if(key.version&&key.version<=version&&!key.paint&&!key.scheduled){key.scheduled=true;requestAnimationFrame(()=>requestAnimationFrame(()=>key.paint=performance.now()-key.at));}});
              }
              document.addEventListener(
                "keydown",
                (e) => {
                  const at = performance.now(),
                    rec = {
                      key: e.key,
                      trusted: e.isTrusted,
                      at,
                      delay: Math.max(0, at - e.timeStamp),
                      paint: 0,version:0,scheduled:false,
                    };
                  w.perf063.keys.push(rec);
                  // Every document-changing key, including Undo/Enter/Tab,
                  // waits for valid native ink. Cursor-only commands still use
                  // the unchanged two-frame caret measurement.
                  requestAnimationFrame(()=>requestAnimationFrame(()=>{if(!w.__STROM_GDI||!rec.version)rec.paint=performance.now()-at;}));
                },
                true,
              );
            }
          });
          if ((video || process.env.STROM_PERF_TRACE) && cdp) {
            await cdp.send("Profiler.enable");
            await cdp.send("Profiler.start");
            if (process.env.STROM_PERF_TRACE)
              await cdp.send("Tracing.start", {
                categories: "devtools.timeline,v8,blink.user_timing",
                transferMode: "ReturnAsStream",
              });
          }
          const before = await page.evaluate(async () => {
            const editor = (window as any).__strom?.editor ?? (await import("/Stromscript/src/main.ts" as string)).editor;
            const beginHistoryProbe = (window as any).beginHistoryProbe ??
              (await import("/Stromscript/tests/helpers/history063.ts" as string)).beginHistoryProbe;
            (window as any).before063 = editor.state.doc;
            const expected = editor.state.tr.insertText(" messbar");
            // Independent oracle for this collapsed-caret insertion: every
            // pre-existing boundary at/after the caret moves by eight UTF-16
            // units. Keep the FULL document/metadata equality assertion.
            const native = expected.doc.attrs.native, notes = native?.project?.scriptNotes;
            if(notes?.format==='stromscript.script-notes'&&notes.version===1){
              const from=editor.state.selection.from;
              expected.setDocAttribute('native',{...native,project:{...native.project,scriptNotes:{...notes,items:notes.items.map((n:any)=>({...n,position:typeof n.position==='number'&&n.position>=from?n.position+8:n.position}))}}});
            }
            (window as any).expectedTyped063 = expected.doc;
            (window as any).historyProbe063 = beginHistoryProbe(editor);
            return {
              text: editor.state.doc.textContent,
              from: editor.state.selection.from,
              environment: {
                viewport: { width: innerWidth, height: innerHeight, dpr: devicePixelRatio },
                main: { left: document.querySelector("main")!.getBoundingClientRect().left, width: document.querySelector("main")!.getBoundingClientRect().width },
                navigationOpen: document.querySelector("#workshop-toggle")?.getAttribute("aria-expanded"),
                paperZoom: getComputedStyle(document.querySelector("#paper")!)
                  .zoom,
                paperTransform: getComputedStyle(
                  document.querySelector("#paper")!,
                ).transform,
                paragraphContain: getComputedStyle(
                  editor.view.dom.querySelector("p")!,
                ).contain,
              },
              textOffset: editor.state.doc.textBetween(
                0,
                editor.state.selection.from,
                "",
                "",
              ).length,
              scroll: document.querySelector("main")!.scrollTop,
            };
          });
          if (process.env.STROM_PERF_SAVE_DURING_TYPING)
            await page.evaluate(() => {
              (window as any).saving063 = { start: 0, end: 0 };
              setTimeout(() => {
                void import("/Stromscript/src/workspace.ts" as string).then(
                  async (m) => {
                    (window as any).saving063.start = performance.now();
                    await m.persistWorkspace(false);
                    (window as any).saving063.end = performance.now();
                  },
                );
              }, 180);
            });
          if (process.env.STROM_PERF_NAV_SLIDE) await page.evaluate(() => {
            document.querySelector<HTMLButtonElement>("#workshop-toggle")!.click();
            document.querySelector<HTMLElement>(".tiptap")!.focus({ preventScroll: true });
          });
          const t = Date.now();
          await page.keyboard.type(typedWord, { delay: keyIntervalMs });
          const typeMs = Date.now() - t;
          await page.waitForTimeout(600);
          const typed = await page.evaluate(async () => {
            const editor = (window as any).__strom?.editor ?? (await import("/Stromscript/src/main.ts" as string)).editor,
              main = document.querySelector("main")!.getBoundingClientRect(),
              r = editor.view.coordsAtPos(editor.state.selection.head);
            return {
              from: editor.state.selection.from,
              head: editor.state.selection.head,
              exact: editor.state.doc.eq((window as any).expectedTyped063),
              visible: r.top >= main.top && r.bottom <= main.bottom,
              focused: editor.isFocused,
              length: editor.state.doc.textContent.length,
              text: editor.state.doc.textContent,
              saving: (window as any).saving063,
              lastTypedAt: (window as any).perf063.keys[7]?.at,
              scroll: document.querySelector("main")!.scrollTop,
            };
          });
          delete (typed as Partial<typeof typed>).text;
          const record: any = {
            copies,
            mode,
            drive,
            location,
            typeMs,
            typed,
            typedExact: typed.exact,
            typedCursorExact:
              typed.from === before.from + typedWord.length &&
              typed.head === before.from + typedWord.length,
            undoExact: false,
            undoCursorExact: false,
          };
          results.push(record);
          save();
          expect(
            typed.exact,
            "Typed document preserves every node, mark, identity and character",
          ).toBe(true);
          if (process.env.STROM_PERF_SAVE_DURING_TYPING) {
            expect(typed.saving.end).toBeGreaterThan(typed.saving.start);
            expect(typed.saving.end).toBeLessThan(typed.lastTypedAt);
          }
          expect(record.typedCursorExact).toBe(true);
          expect(typed.focused).toBe(true);
          expect(typed.visible).toBe(true);
          await page.keyboard.press("Backspace");
          await page.keyboard.press("Control+z");
          await page.keyboard.press("ArrowLeft");
          await page.keyboard.press("ArrowRight");
          await page.keyboard.press("Enter");
          await page.keyboard.press("Tab");
          await page.waitForTimeout(600);
          const after = await page.evaluate(async () => {
            const editor = (window as any).__strom?.editor ?? (await import("/Stromscript/src/main.ts" as string)).editor,
              main = document.querySelector("main")!,
              pos = editor.state.selection.from,
              rect = editor.view.coordsAtPos(pos),
              viewport = main.getBoundingClientRect();
            return {
              metrics: (window as any).perf063,
              gdi: (window as any).__STROM_GDI,
              text: editor.state.doc.textContent,
              from: pos,
              scroll: main.scrollTop,
              visible:
                rect.bottom >= viewport.top && rect.top <= viewport.bottom,
              focused: editor.isFocused,
              pages: Number(
                document.querySelector<HTMLElement>("#paper")!.dataset.pages,
              ),
              blocks: editor.state.doc.childCount,
            };
          });
          if ((video || process.env.STROM_PERF_TRACE) && cdp) {
            const profile = (await cdp.send("Profiler.stop")).profile;
            writeFileSync(join(folder, `cpu-${copies}-${drive}.json`), JSON.stringify(profile));
            console.log("CPU_PROFILE_SUMMARY", JSON.stringify(cpuSummary(profile)));
            if (process.env.STROM_PERF_TRACE) {
              const complete = new Promise<any>((r) =>
                cdp.once("Tracing.tracingComplete", r),
              );
              await cdp.send("Tracing.end");
              const { stream } = await complete;
              let json = "";
              while (true) {
                const chunk = await cdp.send("IO.read", { handle: stream });
                json += chunk.data;
                if (chunk.eof) break;
              }
              await cdp.send("IO.close", { handle: stream });
              console.log("MAIN_THREAD_SUMMARY", JSON.stringify(mainThreadSummary(JSON.parse(json))));
              writeFileSync(
                join(folder, `trace-${copies}-${drive}.json`),
                json,
              );
            }
            if(video)await cdp.send("Page.stopScreencast");
            recording = false;
          }
          Object.assign(record, {
            copies,
            mode,
            drive,
            location,
            typeMs,
            navigationSliding: !!process.env.STROM_PERF_NAV_SLIDE,
            nativeFile: !!process.env.STROM_PERF_FILE,
            visiblePlanningIdeas: planningIdeas,
            environment: before.environment,
            zoom: process.env.STROM_PERF_ZOOM ?? "150",
            typed,
            frameSamples: after.metrics.keys,
            gdi: after.gdi,
            blocking: after.metrics.long,
            pages: after.pages,
            blocks: after.blocks,
            visible: after.visible,
            focused: after.focused,
            scrollDelta: after.scroll - before.scroll,
            selectionShift: after.from - before.from,
            textAdded: after.text.length - before.text.length,
          });
          save();
          if(process.env.STROM_PERF_TYPEWRITER==='1'){Object.assign(record,{typewriterEnabled:true});save();}
          if(after.gdi)console.log("GDI_CASE_PHASES",JSON.stringify({copies,mode,drive,location,samples:after.gdi.samples}));
          if(process.env.STROM_PERF_SCENE_FOCUS==='1') {
            await expect(page.locator('#scene-focus-toggle')).toHaveAttribute('aria-pressed','true');
            Object.assign(record,{sceneFocus:true,completeScriptBlocks:after.blocks});save();
          }
          console.log(
            JSON.stringify({
              copies,
              mode,
              drive,
              location,
              pages: after.pages,
              typeMs,
              gdi:after.gdi?{...after.gdi,samples:undefined}:undefined,
              paintMax: Math.max(
                ...after.metrics.keys.map((x: any) => x.paint),
              ),
              blocked: after.metrics.long.reduce(
                (s: number, x: any) => s + x.duration,
                0,
              ),
              visible: after.visible,
              focused: after.focused,
            }),
          );
          const history = await page.evaluate(() => {
            const w = window as any,
              probe = w.historyProbe063;
            probe.stop();
            w.historyLimit063 = probe.states.length - 1;
            w.lastUndoDoc063 = probe.states.at(-1);
            return {
              states: probe.states.length,
              unrelatedUnchanged: probe.unrelatedUnchanged(),
            };
          });
          expect(
            history.unrelatedUnchanged,
            "No transaction may change other paragraphs, marks or IDs",
          ).toBe(true);
          let restored = false,
            undoSteps = 0;
          // A slow key can create its own history group. Bound the guard by
          // recorded document changes, not an arbitrary number of Undo presses.
          for (; undoSteps < history.states - 1 && !restored; undoSteps++) {
            await page.keyboard.press("Control+z");
            const state = await page.evaluate(async () => {
              const editor = (window as any).__strom?.editor ?? (await import("/Stromscript/src/main.ts" as string)).editor;
              const w = window as any,
                probe = w.historyProbe063;
              const changed = !editor.state.doc.eq(w.lastUndoDoc063);
              const index = changed
                ? probe.before(editor.state.doc, w.historyLimit063)
                : -1;
              if (index >= 0) {
                w.historyLimit063 = index;
                w.lastUndoDoc063 = editor.state.doc;
              }
              return {
                index,
                exact: editor.state.doc.eq(w.before063),
                cursorExact:
                  editor.state.selection.anchor === probe.selection.anchor &&
                  editor.state.selection.head === probe.selection.head,
              };
            });
            expect(
              state.index,
              "Every Undo must return to a strictly earlier recorded document",
            ).toBeGreaterThanOrEqual(0);
            restored = state.exact;
            if (restored) record.undoCursorExact = state.cursorExact;
          }
          record.undoSteps = undoSteps;
          record.historyStates = history.states;
          record.undoExact = restored;
          save();
          expect(
            restored,
            "Undo restores every paragraph, mark, identity and character",
          ).toBe(true);
          expect(
            record.undoCursorExact,
            "Undo restores the original logical cursor",
          ).toBe(true);
        }
        if (drive === "upload") {
          google.releaseUpload();
          await expect.poll(() => google.held).toBe(false);
          await page.waitForTimeout(200);
        }
      }
    }
  }
  save(true);
});
