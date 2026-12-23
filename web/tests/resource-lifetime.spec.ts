import {spawnSync} from 'node:child_process';
import { test, expect } from "./helpers/platform-test";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { writingFixture } from "./helpers/writing";

test("large-document sessions release closed editors, runtime workers and DOM while keeping durable projects", async ({ page, nativeApp, browserName }, testInfo) => {
  test.skip(!process.env.STROM_SOAK || browserName !== "chromium", "Explicit Chromium/WebView2 resource recording");
  test.setTimeout(600000);
  await page.addInitScript(() => localStorage.setItem("stromscript-status-display", JSON.stringify(["runtimeTotal", "runtimeScene", "runtimeCursor"])));
  await page.goto("./");
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await expect(page.getByRole("tab")).toHaveCount(0);
  const cdp = await page.context().newCDPSession(page);
  const folder = mkdtempSync(join(tmpdir(), "strom-resource-files-"));
  const samples: any[] = [];
  const batches = Number(process.env.STROM_SOAK_BATCHES ?? 6);
  const sample = async (batch: number) => {
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    await cdp.send("HeapProfiler.collectGarbage");
    const heap = await cdp.send("Runtime.getHeapUsage"), dom = await cdp.send("Memory.getDOMCounters");
    // Independent read of the durable small manifest, not an exported app cache.
    const stored = await page.evaluate(() => new Promise<{ open: number; closed: number; inlineDocuments: number }>((resolve, reject) => {
      const request = indexedDB.open("keyval-store");
      request.onerror = () => reject(Error("Synthetic resource probe could not read IndexedDB"));
      request.onsuccess = () => {
        const db = request.result, tx = db.transaction("keyval", "readonly");
        const value = tx.objectStore("keyval").get(localStorage.getItem("stromscript-workspace-key") || "stromscript-workspace-04");
        value.onsuccess = () => {
          const root = value.result;
          resolve({ open: root.order.length, closed: Object.keys(root.documents).length - root.order.length,
            inlineDocuments: Object.values<any>(root.documents).filter(entry => !!entry.document).length });
        };
        tx.oncomplete = () => db.close(); tx.onerror = () => reject(Error("Synthetic manifest read failed"));
      };
    }));
    let nativeProcesses:unknown;
    if(nativeApp?.pid){
      // Read only numeric process resource counters; no command lines, paths,
      // project text or secrets. Outside every typing measurement.
      const pid=nativeApp.pid;
      const script=`$owned=@(${pid});$c=Get-CimInstance Win32_Process -Filter "Name='msedgewebview2.exe' OR Name='stromscript-gdi.exe'" | Select-Object ProcessId,ParentProcessId; do {$new=@($c|Where-Object {$owned -contains $_.ParentProcessId -and $owned -notcontains $_.ProcessId}|ForEach-Object {$_.ProcessId});$owned+=$new} while($new.Count); @($owned|ForEach-Object {Get-Process -Id $_ -ErrorAction SilentlyContinue}|Select-Object Id,ProcessName,WorkingSet64,PrivateMemorySize64)|ConvertTo-Json -Compress`;
      const read=spawnSync('powershell',['-NoProfile','-Command',script],{encoding:'utf8',timeout:15000});
      nativeProcesses=read.status===0?JSON.parse(read.stdout):{available:false,status:read.status};
    }
    const result = { batch,nativeProcesses, usedHeap: heap.usedSize, totalHeap: heap.totalSize,
      domDocuments: dom.documents, nodes: dom.nodes, jsEventListeners: dom.jsEventListeners,
      workers: page.workers().length, ...stored };
    samples.push(result);
    expect(stored.open).toBe(0); expect(stored.inlineDocuments).toBe(0);
    expect(stored.closed).toBe((batch + 1) * 3);
    const baseline = samples[0];
    expect(result.usedHeap, JSON.stringify(samples)).toBeLessThanOrEqual(baseline.usedHeap + 32 * 1024 * 1024);
    expect(result.nodes, JSON.stringify(samples)).toBeLessThanOrEqual(baseline.nodes + 1000);
    expect(result.jsEventListeners, JSON.stringify(samples)).toBeLessThanOrEqual(baseline.jsEventListeners + 64);
    expect(result.workers).toBe(baseline.workers);
  };
  const output = testInfo.outputPath("resources.json");
  mkdirSync(testInfo.outputDir, { recursive: true });
  let latestFile = "", latestName = "", reopened = false;
  try {
    for (let batch = 0; batch < batches; batch++) {
      const open: { name: string; path: string }[] = [];
      for (let index = 0; index < 3; index++) {
        const name = `SYNTHETISCH-${batch}-${index}`, path = join(folder, name + ".stromscript");
        const doc = writingFixture(12); doc.version = 2;
        doc.project = { layout: { profile: index === 1 ? "compact" : "classic" } };
        const json = JSON.stringify(doc);
        if (nativeApp) {
          writeFileSync(path, json); nativeApp.dialogs([path]);
          await page.getByText("Datei", { exact: true }).click(); await page.locator("#open").click();
          await page.locator('[data-action="native-open"]').click();
        } else await page.locator("#file").setInputFiles({ name: name + ".stromscript", mimeType: "application/json", buffer: Buffer.from(json) });
        await expect(page.getByRole("tab", { name: new RegExp(`^${name}(?: •)?$`) })).toHaveAttribute("aria-selected", "true");
        await expect(page.locator("#paper")).toHaveAttribute("data-pagination", "ready", { timeout: 60000 });
        await expect(page.locator("#navigator-statistics")).toContainText("Spielzeit ≈", { timeout: 30000 });
        open.push({ name, path });
      }
      // Real tab activation, keyboard input, author history and primary save.
      for (const { name, path } of open) {
        await page.getByRole("tab", { name: new RegExp(`^${name}(?: •)?$`) }).click();
        await page.locator("#cover-editor-open").evaluate((b:HTMLButtonElement)=>b.click());
        await expect(page.locator(".cover-visual-page")).toBeVisible();
        await page.getByRole("dialog", { name: "Titelblatt-Editor", exact: true }).getByRole("button", { name: "Schließen", exact: true }).click();
        await expect(page.locator("dialog[open]")).toHaveCount(0);
        await page.locator(".tiptap").press("Control+End"); await page.keyboard.type(" TEST");
        await expect(page.locator(".tiptap")).toContainText(" TEST");
        await page.keyboard.press("Control+z");
        await expect(page.locator(".tiptap")).not.toContainText(" TEST");
        await page.keyboard.press("Control+Shift+z");
        await expect(page.locator(".tiptap")).toContainText(" TEST");
        await page.keyboard.press("Control+s");
        if (!nativeApp) {
          const choice = page.getByRole("dialog", { name: "Speichern unter", exact: true });
          await choice.getByLabel("Geräteabgleich", { exact: true }).uncheck();
          await choice.getByRole("button", { name: "Speichern", exact: true }).click();
          await expect(page.locator("#sync-status")).toContainText("Lokal gesichert");
        } else {
          await expect(page.locator("#native-target")).toHaveAttribute("data-state", "saved");
          expect(readFileSync(path, "utf8")).toContain(" TEST");
        }
        await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
        latestFile = path; latestName = name;
      }
      for (const { name } of [...open].reverse()) await page.getByRole("button", { name: name + " schließen", exact: true }).click();
      await expect(page.getByRole("tab")).toHaveCount(0);
      await expect(page.locator(".tiptap")).toBeHidden();
      await sample(batch);
    }
    // Retention on disk is intentional and independently reopened after GC.
    if (nativeApp) {
      nativeApp.dialogs([latestFile]); await page.getByText("Datei", { exact: true }).click();
      await page.locator("#open").click(); await page.locator('[data-action="native-open"]').click();
    } else {
      await page.getByText("Datei", { exact: true }).click(); await page.locator("#recent-projects").click();
      await page.getByRole("group", { name: "Letzte Projekte", exact: true }).getByRole("button", { name: new RegExp(latestName) }).click();
    }
    await expect(page.locator(".tiptap")).toContainText(" TEST");
    reopened = true;
  } finally {
    if(samples.length!==batches||!reopened)console.log('RESOURCE_FAILURE_CONTEXT',JSON.stringify(await page.evaluate(()=>{
      const w=window as any;return{status:document.querySelector('#status')?.textContent,tabs:[...document.querySelectorAll('[role=tab]')].map(x=>x.textContent),dialogs:[...document.querySelectorAll('dialog[open]')].map(x=>({name:x.getAttribute('aria-label'),heading:x.querySelector('h1,h2,h3')?.textContent,message:x.querySelector('[role=alert]')?.textContent})),native:w.__STROM_GDI?{status:w.__STROM_GDI.status,error:w.__STROM_GDI.lastError,pending:w.__STROM_GDI.pending,requests:w.__STROM_GDI.requests}:null,shared:w.__STROM_GDI_TRANSPORT,visibility:document.visibilityState,focused:document.hasFocus()};
    }).catch(()=>({available:false}))));
    writeFileSync(output, JSON.stringify({ sourceCommit: process.env.STROM_SOAK_SOURCE ?? process.env.GITHUB_SHA ?? "unrecorded-local-source",
      platform: nativeApp ? "WebView2" : browserName, plannedBatches: batches, completedBatches: samples.length,
      completedDocuments: samples.length * 3, reopened, complete: samples.length === batches && reopened, samples }, null, 2));
    console.log("RESOURCE_LIFETIME " + JSON.stringify(samples));
    await testInfo.attach("resource-lifetime", { path: output, contentType: "application/json" });
  }
});
