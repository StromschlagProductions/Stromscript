# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: audit33-native.spec.ts >> K2/K3 actual Windows file, repeated restart and real speaker PDFs keep role ownership and authored text
- Location: tests\audit33-native.spec.ts:9:1

# Error details

```
Test timeout of 600000ms exceeded.
```

```
Error: Zeitüberschreitung: 
```

# Page snapshot

```yaml
- generic [ref=e1]:
  - generic [ref=e2]:
    - banner [ref=e3]:
      - navigation "Menü" [ref=e4]:
        - group [ref=e5]:
          - generic "Datei" [ref=e6] [cursor=pointer]
          - text: › › › ›
        - group [ref=e7]:
          - generic "Bearbeiten" [ref=e8] [cursor=pointer]
          - text: ›
        - group [ref=e9]:
          - generic "Ansicht" [ref=e10] [cursor=pointer]
        - group [ref=e11]:
          - generic "Werkzeuge" [ref=e12] [cursor=pointer]
    - generic [ref=e14]:
      - generic [ref=e15]:
        - button "Neu · Strg+N" [ref=e16] [cursor=pointer]
        - button "Öffnen" [ref=e19] [cursor=pointer]
        - button "Speichern · Strg+S" [ref=e22] [cursor=pointer]
        - button "PDF exportieren" [ref=e25] [cursor=pointer]
      - generic [ref=e28]:
        - button "Rückgängig · Strg+Z" [ref=e29] [cursor=pointer]
        - button "Wiederholen · Strg+Umschalt+Z" [ref=e32] [cursor=pointer]
        - button "Suchen · Strg+F" [ref=e35] [cursor=pointer]
      - generic [ref=e38]:
        - combobox "Skriptformat" [ref=e40] [cursor=pointer]:
          - option "Szene" [selected]
          - option "Atmo"
          - option "SFX"
          - option "Musik"
          - option "Regiehinweis"
          - option "Rolle"
          - option "Spielanweisung"
          - option "Dialog"
        - button "Fett · Strg+B" [ref=e41] [cursor=pointer]
        - button "Kursiv · Strg+I" [ref=e44] [cursor=pointer]
        - button "Unterstreichen · Strg+U" [ref=e47] [cursor=pointer]
        - button "Linksbündig" [ref=e50] [cursor=pointer]
        - button "Zentriert" [ref=e53] [cursor=pointer]
        - button "Rechtsbündig" [ref=e56] [cursor=pointer]
        - button "Blocksatz" [ref=e59] [cursor=pointer]
        - button "Profilausrichtung wiederherstellen" [pressed] [ref=e62] [cursor=pointer]
      - generic [ref=e65]:
        - button "Titelblatt" [ref=e66] [cursor=pointer]
        - button "Rollen & Casting" [ref=e69] [cursor=pointer]
        - button "Berichte" [ref=e72] [cursor=pointer]
      - generic [ref=e75]:
        - combobox "Layoutprofil" [ref=e76] [cursor=pointer]:
          - option "CALVARIA Classic" [selected]
          - option "KADAITCHA Compact"
        - button "Seitenansicht" [pressed] [ref=e77] [cursor=pointer]
        - combobox "Skriptzoom" [ref=e81] [cursor=pointer]:
          - option "50 %"
          - option "75 %"
          - option "100 %"
          - option "125 %"
          - option "150 %" [selected]
          - option "200 %"
        - button "Fokusmodus · F11" [ref=e82] [cursor=pointer]
    - tablist [ref=e85]:
      - generic [ref=e86]:
        - tab "AUDIT33" [selected] [ref=e87] [cursor=pointer]
        - button "AUDIT33 schließen" [ref=e88] [cursor=pointer]: ×
    - main "Skriptarbeitsfläche" [ref=e89]:
      - region "Drehbuch" [ref=e91]:
        - textbox "Skript schreiben" [active] [ref=e92]:
          - paragraph [ref=e93]: 1 INT. PRÜFRAUM – TAG
          - generic "Szenenbesetzung" [ref=e94]:
            - strong [ref=e95]: "BESETZUNG:"
            - text: GROSS, GROSS
          - paragraph [ref=e96]: 1 GROSS 1
          - paragraph [ref=e97]: Erster Dialog.
          - paragraph [ref=e98]: 2 GROSS 2
          - paragraph [ref=e99]: Zweiter Dialog.
          - paragraph [ref=e100]: 2 INT. Küche – Abend
        - generic: "1."
    - complementary [ref=e101]:
      - group "Seitenleiste umschalten" [ref=e102]:
        - button "Szenen" [pressed] [ref=e103] [cursor=pointer]
        - button "Ideenpool" [ref=e104] [cursor=pointer]
      - generic [ref=e105]:
        - button "01 INT. PRÜFRAUM – TAG Seite 1 · 1 Seite" [ref=e106] [cursor=pointer]
        - button "02 INT. Küche – Abend Seite 1 · 1 Seite" [ref=e107] [cursor=pointer]
      - text: ⋮⋮
      - region "Speicherstatus und Infos" [ref=e108]:
        - generic [ref=e109]:
          - status "Lokal bereit" [ref=e110]
          - generic [ref=e111]: ○ Nicht verbunden
          - group [ref=e112]:
            - generic "Infos" [ref=e113] [cursor=pointer]
        - generic "AUDIT33 · Datei \\\\?\\D:\\a\\_temp\\audit33-file-Ie3OG6\\AUDIT33.stromscript" [ref=e114]
        - status [ref=e115]: "✓ In Datei gesichert um 20:26:20 · Datei: \\\\?\\D:\\a\\_temp\\audit33-file-Ie3OG6\\AUDIT33.stromscript"
  - listbox "Schreibvorschläge" [ref=e116]:
    - option "INT. Küche - ABEND" [selected] [ref=e117] [cursor=pointer]
  - button "Projektbereiche öffnen" [ref=e119] [cursor=pointer]: ›
  - region [aria-hidden]:
    - generic:
      - strong: STROMSCRIPT
    - navigation:
      - button: Skript
      - button: Story Forge
      - button: Rollen und Besetzung
      - button: Casting und Bewerber
      - button: Sprecherkoordination
      - button: Castingtexte
      - button: Unterlagen und Berichte
  - button "Szenenleiste einklappen" [expanded] [ref=e120] [cursor=pointer]: ›
  - separator "Breite des Szenennavigators" [ref=e121]
```

# Test source

```ts
  1   | /// Startet und steuert den Windows-Prototyp (Tauri/WebView2) über das
  2   | /// Chrome-DevTools-Protokoll. WebView2 öffnet dafür einen Debugging-Port; ohne
  3   | /// STROM_TAURI_EXE gibt es keine App, dann bleiben alle Tests übersprungen.
  4   | /// STROM_TAURI=fake ersetzt die Rust-Befehle durch einen kleinen Node-Ersatz
  5   | /// und prüft damit nur die Bedienoberfläche (nicht die Rust-Speicherlogik).
  6   | import { chromium, type Browser, type Page } from "@playwright/test";
  7   | import {registerNativeInput,disposeNativeInput} from './native-input';
  8   | import { spawn, spawnSync, type ChildProcess } from "node:child_process";
  9   | import os from 'node:os';
  10  | import {
  11  |   existsSync,
  12  |   mkdirSync,
  13  |   readFileSync,
  14  |   readdirSync,
  15  |   renameSync,
  16  |   statSync,
  17  |   writeFileSync,
  18  | } from "node:fs";
  19  | import { basename, dirname, join } from "node:path";
  20  | import { createHash, randomUUID } from "node:crypto";
  21  | 
  22  | export interface NativeApp {
  23  |   page: Page;
  24  |   readonly pid?: number;
  25  |   /// Nächste Dateidialog-Antworten (Pfad oder null für „Abbrechen“).
  26  |   dialogs(paths: (string | null)[]): void;
  27  |   closeWindow(): Promise<void>;
  28  |   /// true, sobald der Prozess beendet ist (echte App) bzw. destroy() lief (Ersatz).
  29  |   exited(timeoutMs?: number): Promise<boolean>;
  30  |   stop(): Promise<void>;
  31  |   /// Beendet (falls nötig) und startet neu mit denselben Programmdaten.
  32  |   restart(): Promise<NativeApp>;
  33  | }
  34  | export const mode = () =>
  35  |   process.env.STROM_TAURI === "fake"
  36  |     ? "fake"
  37  |     : process.env.STROM_TAURI_EXE
  38  |       ? "real"
  39  |       : "off";
  40  | 
  41  | async function until<T>(fn: () => Promise<T | undefined>, ms: number) {
  42  |   const end = Date.now() + ms;
  43  |   let last: unknown;
  44  |   while (Date.now() < end) {
  45  |     try {
  46  |       const v = await fn();
  47  |       if (v !== undefined) return v;
  48  |     } catch (e) {
  49  |       last = e;
  50  |     }
  51  |     await new Promise((r) => setTimeout(r, 300));
  52  |   }
> 53  |   throw Error(`Zeitüberschreitung: ${String(last ?? "")}`);
      |         ^ Error: Zeitüberschreitung: 
  54  | }
  55  | 
  56  | export async function launchReal(
  57  |   work: string,
  58  |   port = 9333,
  59  |   extraArgs = "",
  60  | ): Promise<NativeApp> {
  61  |   const occupied = await fetch(`http://127.0.0.1:${port}/json/version`, { signal: AbortSignal.timeout(600) }).catch(() => undefined);
  62  |   if (occupied?.ok) throw Error(`Debug-Port ${port} ist bereits belegt; keine Verbindung mit einer älteren App.`);
  63  |   mkdirSync(work, { recursive: true });
  64  |   const queue = join(work, "dialogs.json");
  65  |   if (!existsSync(queue)) writeFileSync(queue, "[]");
  66  |   const launchEnv={...process.env};
  67  |   if(process.env.STROM_PORTABLE_PATH==='1'){
  68  |     for(const key of Object.keys(launchEnv))if(['PATH','QT_PLUGIN_PATH','QT_QPA_PLATFORM_PLUGIN_PATH','QML2_IMPORT_PATH'].includes(key.toUpperCase()))delete launchEnv[key];
  69  |     launchEnv.PATH=[process.env.SystemRoot+'\\System32',process.env.SystemRoot].join(';');
  70  |   }
  71  |   if(process.env.STROM_DIAG_HOST_TRACE)console.log('NATIVE_HOST_PRIORITY_BEFORE_LAUNCH',os.getPriority(0));
  72  |   const child: ChildProcess = spawn(process.env.STROM_TAURI_EXE!, [], {
  73  |     env: {
  74  |       ...launchEnv,
  75  |       STROMSCRIPT_TEST_DIALOGS: queue,
  76  |       WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: `--remote-debugging-port=${port} ${extraArgs}`.trim(),
  77  |       WEBVIEW2_USER_DATA_FOLDER: join(work, "webview-data"),
  78  |     },
  79  |     stdio: "ignore",
  80  |   });
  81  |   const terminateOwned = () => {
  82  |     if (process.platform === 'win32' && child.pid) {
  83  |       // Terminate only this test-owned tree, including its WebView children.
  84  |       // Killing just the host can leave renderer/GPU processes between cases.
  85  |       const stopped = spawnSync('taskkill.exe',['/PID',String(child.pid),'/T','/F'],{stdio:'ignore',timeout:10000});
  86  |       console.log('OWNED_NATIVE_TREE_CLEANUP',JSON.stringify({pid:child.pid,status:stopped.status}));
  87  |       if (stopped.status !== 0) child.kill();
  88  |     } else child.kill();
  89  |   };
  90  |   let exitCode: number | null | undefined;
  91  |   child.on("exit", (c) => (exitCode = c ?? -1));
  92  |   try {
  93  |     await until(async () => {
  94  |       const r = await fetch(`http://127.0.0.1:${port}/json/version`).catch(
  95  |         () => undefined,
  96  |       );
  97  |       return r?.ok ? true : undefined;
  98  |     }, 60000);
  99  |   } catch (error) {
  100 |     // A failed fixture cannot hand ownership to its teardown. Do not leave an
  101 |     // unconnected owned host alive or hide its exit state behind an empty error.
  102 |     const state = exitCode === undefined ? "noch aktiv" : `beendet (${exitCode})`;
  103 |     if (exitCode === undefined) terminateOwned();
  104 |     throw Error(`WebView-Prüfanschluss an Port ${port} nicht bereit; eigener Prozess ${state}. ${error}`);
  105 |   }
  106 |   const browser: Browser = await chromium.connectOverCDP(
  107 |     `http://127.0.0.1:${port}`,
  108 |   );
  109 |   const page = await until(async () => {
  110 |     for (const c of browser.contexts())
  111 |       for (const p of c.pages()) if (p.url().includes("Stromscript")) return p;
  112 |   }, 30000);
  113 |   await page.waitForSelector("#status", { state: "attached", timeout: 60000 });
  114 |   if(process.env.STROM_DIAG_HOST_TRACE)console.log('NATIVE_APP_PRIORITY',os.getPriority(child.pid!));
  115 |   const targetSession=await page.context().newCDPSession(page);
  116 |   try {
  117 |     const {targetInfo}=await targetSession.send('Target.getTargetInfo');
  118 |     const targets=await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  119 |     const target=targets.find((item:any)=>item.id===targetInfo.targetId);
  120 |     if(!target?.webSocketDebuggerUrl)throw Error('Owned native input target is missing');
  121 |     await registerNativeInput(page,target.webSocketDebuggerUrl);
  122 |   } finally {await targetSession.detach();}
  123 |   return {
  124 |     page,pid:child.pid,
  125 |     dialogs: (paths) => writeFileSync(queue, JSON.stringify(paths)),
  126 |     // Wie der Schließknopf: Windows schickt WM_CLOSE an das Hauptfenster der App.
  127 |     closeWindow: async () => {
  128 |       spawnSync(
  129 |         "powershell",
  130 |         [
  131 |           "-NoProfile",
  132 |           "-Command",
  133 |           `(Get-Process -Id ${child.pid}).CloseMainWindow() | Out-Null`,
  134 |         ],
  135 |         { stdio: "ignore" },
  136 |       );
  137 |     },
  138 |     exited: async (ms = 15000) => {
  139 |       const end = Date.now() + ms;
  140 |       while (Date.now() < end) {
  141 |         if (exitCode !== undefined) return true;
  142 |         await new Promise((r) => setTimeout(r, 200));
  143 |       }
  144 |       return false;
  145 |     },
  146 |     stop: async () => {
  147 |       await disposeNativeInput(page);
  148 |       // CDP Browser.close can wait indefinitely for a WebView host to exit.
  149 |       // Stop only this owned process first, then bound protocol shutdown.
  150 |       if (exitCode === undefined) terminateOwned();
  151 |       await Promise.race([browser.close().catch(() => {}),new Promise(resolve=>setTimeout(resolve,3000))]);
  152 |       await until(async () => exitCode !== undefined ? true : undefined, 10000);
  153 |       await until(async () => {
```