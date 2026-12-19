/// Startet und steuert den Windows-Prototyp (Tauri/WebView2) über das
/// Chrome-DevTools-Protokoll. WebView2 öffnet dafür einen Debugging-Port; ohne
/// STROM_TAURI_EXE gibt es keine App, dann bleiben alle Tests übersprungen.
/// STROM_TAURI=fake ersetzt die Rust-Befehle durch einen kleinen Node-Ersatz
/// und prüft damit nur die Bedienoberfläche (nicht die Rust-Speicherlogik).
import { chromium, type Browser, type Page } from "@playwright/test";
import {registerNativeInput,disposeNativeInput} from './native-input';
import { spawn, spawnSync, type ChildProcess } from "node:child_process";
import os from 'node:os';
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  renameSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { basename, dirname, join } from "node:path";
import { createHash, randomUUID } from "node:crypto";

export interface NativeApp {
  page: Page;
  readonly pid?: number;
  /// Nächste Dateidialog-Antworten (Pfad oder null für „Abbrechen“).
  dialogs(paths: (string | null)[]): void;
  closeWindow(): Promise<void>;
  /// true, sobald der Prozess beendet ist (echte App) bzw. destroy() lief (Ersatz).
  exited(timeoutMs?: number): Promise<boolean>;
  stop(): Promise<void>;
  /// Beendet (falls nötig) und startet neu mit denselben Programmdaten.
  restart(): Promise<NativeApp>;
}
export const mode = () =>
  process.env.STROM_TAURI === "fake"
    ? "fake"
    : process.env.STROM_TAURI_EXE
      ? "real"
      : "off";

async function until<T>(fn: () => Promise<T | undefined>, ms: number) {
  const end = Date.now() + ms;
  let last: unknown;
  while (Date.now() < end) {
    try {
      const v = await fn();
      if (v !== undefined) return v;
    } catch (e) {
      last = e;
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  throw Error(`Zeitüberschreitung: ${String(last ?? "")}`);
}

export async function launchReal(
  work: string,
  port = 9333,
  extraArgs = "",
): Promise<NativeApp> {
  const occupied = await fetch(`http://127.0.0.1:${port}/json/version`, { signal: AbortSignal.timeout(600) }).catch(() => undefined);
  if (occupied?.ok) throw Error(`Debug-Port ${port} ist bereits belegt; keine Verbindung mit einer älteren App.`);
  mkdirSync(work, { recursive: true });
  const queue = join(work, "dialogs.json");
  if (!existsSync(queue)) writeFileSync(queue, "[]");
  const launchEnv={...process.env};
  if(process.env.STROM_PORTABLE_PATH==='1'){
    for(const key of Object.keys(launchEnv))if(['PATH','QT_PLUGIN_PATH','QT_QPA_PLATFORM_PLUGIN_PATH','QML2_IMPORT_PATH'].includes(key.toUpperCase()))delete launchEnv[key];
    launchEnv.PATH=[process.env.SystemRoot+'\\System32',process.env.SystemRoot].join(';');
  }
  if(process.env.STROM_DIAG_HOST_TRACE)console.log('NATIVE_HOST_PRIORITY_BEFORE_LAUNCH',os.getPriority(0));
  const child: ChildProcess = spawn(process.env.STROM_TAURI_EXE!, [], {
    env: {
      ...launchEnv,
      STROMSCRIPT_TEST_DIALOGS: queue,
      WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: `--remote-debugging-port=${port} ${extraArgs}`.trim(),
      WEBVIEW2_USER_DATA_FOLDER: join(work, "webview-data"),
    },
    stdio: "ignore",
  });
  const terminateOwned = () => {
    if (process.platform === 'win32' && child.pid) {
      // Terminate only this test-owned tree, including its WebView children.
      // Killing just the host can leave renderer/GPU processes between cases.
      const stopped = spawnSync('taskkill.exe',['/PID',String(child.pid),'/T','/F'],{stdio:'ignore',timeout:10000});
      console.log('OWNED_NATIVE_TREE_CLEANUP',JSON.stringify({pid:child.pid,status:stopped.status}));
      if (stopped.status !== 0) child.kill();
    } else child.kill();
  };
  let exitCode: number | null | undefined;
  child.on("exit", (c) => (exitCode = c ?? -1));
  try {
    await until(async () => {
      const r = await fetch(`http://127.0.0.1:${port}/json/version`).catch(
        () => undefined,
      );
      return r?.ok ? true : undefined;
    }, 60000);
  } catch (error) {
    // A failed fixture cannot hand ownership to its teardown. Do not leave an
    // unconnected owned host alive or hide its exit state behind an empty error.
    const state = exitCode === undefined ? "noch aktiv" : `beendet (${exitCode})`;
    if (exitCode === undefined) terminateOwned();
    throw Error(`WebView-Prüfanschluss an Port ${port} nicht bereit; eigener Prozess ${state}. ${error}`);
  }
  const browser: Browser = await chromium.connectOverCDP(
    `http://127.0.0.1:${port}`,
  );
  const page = await until(async () => {
    for (const c of browser.contexts())
      for (const p of c.pages()) if (p.url().includes("Stromscript")) return p;
  }, 30000);
  await page.waitForSelector("#status", { state: "attached", timeout: 60000 });
  if(process.env.STROM_DIAG_HOST_TRACE)console.log('NATIVE_APP_PRIORITY',os.getPriority(child.pid!));
  const targetSession=await page.context().newCDPSession(page);
  try {
    const {targetInfo}=await targetSession.send('Target.getTargetInfo');
    const targets=await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    const target=targets.find((item:any)=>item.id===targetInfo.targetId);
    if(!target?.webSocketDebuggerUrl)throw Error('Owned native input target is missing');
    await registerNativeInput(page,target.webSocketDebuggerUrl);
  } finally {await targetSession.detach();}
  return {
    page,pid:child.pid,
    dialogs: (paths) => writeFileSync(queue, JSON.stringify(paths)),
    // Wie der Schließknopf: Windows schickt WM_CLOSE an das Hauptfenster der App.
    closeWindow: async () => {
      spawnSync(
        "powershell",
        [
          "-NoProfile",
          "-Command",
          `(Get-Process -Id ${child.pid}).CloseMainWindow() | Out-Null`,
        ],
        { stdio: "ignore" },
      );
    },
    exited: async (ms = 15000) => {
      const end = Date.now() + ms;
      while (Date.now() < end) {
        if (exitCode !== undefined) return true;
        await new Promise((r) => setTimeout(r, 200));
      }
      return false;
    },
    stop: async () => {
      await disposeNativeInput(page);
      // CDP Browser.close can wait indefinitely for a WebView host to exit.
      // Stop only this owned process first, then bound protocol shutdown.
      if (exitCode === undefined) terminateOwned();
      await Promise.race([browser.close().catch(() => {}),new Promise(resolve=>setTimeout(resolve,3000))]);
      await until(async () => exitCode !== undefined ? true : undefined, 10000);
      await until(async () => {
        const response = await fetch(`http://127.0.0.1:${port}/json/version`, { signal: AbortSignal.timeout(600) }).catch(() => undefined);
        return response?.ok ? undefined : true;
      }, 10000);
    },
    restart: async function () {
      await this.stop();
      return launchReal(work, port);
    },
  };
}

/// Node-Ersatz der Rust-Befehle für schnelle lokale Läufe der Oberfläche.
export async function launchFake(work: string): Promise<NativeApp> {
  mkdirSync(work, { recursive: true });
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
  });
  const page = await (
    await browser.newContext({ baseURL: "http://127.0.0.1:5173/Stromscript/" })
  ).newPage();
  let queue: (string | null)[] = [];
  let destroyed = false;
  const next = () => (queue.length ? queue.shift()! : null);
  const folders = new Map<string, string>();
  const registry = join(work, "fake-file-grants.json");
  const grants = new Map<string, { path: string; project: boolean }>(existsSync(registry) ? Object.entries(JSON.parse(readFileSync(registry, "utf8"))) : []);
  const version = (path: string) => existsSync(path) ? "sha256:" + createHash("sha256").update(readFileSync(path)).digest("hex") : "missing";
  const issue = (path: string, project: boolean) => {
    const grant = project ? [...grants].find(([, v]) => v.path === path && v.project)?.[0] ?? randomUUID() : randomUUID();
    grants.set(grant, { path, project });
    if (project) writeFileSync(registry, JSON.stringify(Object.fromEntries([...grants].filter(([, v]) => v.project))));
    return { path, grant, version: version(path) };
  };
  const backups = (p: string) =>
    join(dirname(p), basename(p).replace(/\.[^.]*$/, "") + ".sicherungen");
  const writeAtomic = (p: string, b: Buffer, keep: boolean) => {
    if (!existsSync(dirname(p)))
      throw Error("Datei oder Ordner wurde nicht gefunden.");
    let backup = null;
    if (keep && existsSync(p) && !readFileSync(p).equals(b)) {
      mkdirSync(backups(p), { recursive: true });
      backup = `${String(Date.now()).padStart(20, "0")}.stromscript`;
      writeFileSync(join(backups(p), backup), readFileSync(p));
    }
    writeFileSync(p + ".tmp", b);
    renameSync(p + ".tmp", p);
    return { path: p, bytes: b.length, backup };
  };
  page.on("pageerror", (e) =>
    console.log("PAGEERROR", e.message.slice(0, 300)),
  );
  await page.exposeFunction(
    "__nativeCall",
    (cmd: string, args: any, headers: Record<string, string> | undefined) => {
      const selected = headers?.["x-grant"] ? grants.get(decodeURIComponent(headers["x-grant"])) : undefined;
      const path = selected?.path;
      switch (cmd) {
        // OAuth protocol tests override the native provider explicitly; this
        // fake has no credential store or Google-console configuration.
        case "native_drive_configuration": return { configured: true, clientId: "SYNTH.apps.googleusercontent.com", warning: null };
        case "native_info":
          return { version: "fake", keepBackups: 10, scriptedDialogs: true };
        case "native_open": {
          const p = next();
          return p ? { ...issue(p, true), text: readFileSync(p, "utf8") } : null;
        }
        case "native_choose_save": {
          const path = next(); return path ? issue(path, args.kind === "project") : null;
        }
        case "native_write":
        case "native_write_export": {
          const project = cmd === "native_write";
          if (!path || selected?.project !== project) throw Error("Dateifreigabe fehlt.");
          const bytes = Buffer.from(args);
          if (decodeURIComponent(headers!["x-expected"]) !== version(path) && !(existsSync(path) && readFileSync(path).equals(bytes))) throw Error("Datei wurde außerhalb dieses Dokumentstands geändert.");
          return { ...writeAtomic(path, bytes, project), version: version(path), commit: headers!["x-commit"] };
        }
        // I25: Zielordner der Sammelausgabe; nie stilles Überschreiben.
        case "native_choose_folder": {
          const folder = next(); if (!folder) return null;
          const grant = randomUUID(); folders.set(grant, folder); return { grant, path: folder };
        }
        case "native_folder_existing": {
          const folder = folders.get(args.grant); if (!folder) throw Error("Ordnerfreigabe fehlt.");
          return (args.names as string[]).filter(n => existsSync(join(folder, n)));
        }
        case "native_folder_write": {
          const folder = folders.get(decodeURIComponent(headers!["x-grant"])); if (!folder) throw Error("Ordnerfreigabe fehlt.");
          const name = decodeURIComponent(headers!["x-name"]);
          if (/[<>:"/\\|?*]/.test(name) || !/\.pdf$/i.test(name)) throw Error("Ungültiger Dateiname.");
          const target = join(folder, name);
          if (headers!["x-replace"] !== "1" && existsSync(target)) throw Error(`Datei besteht bereits: ${name}`);
          writeFileSync(target + ".tmp", Buffer.from(args)); renameSync(target + ".tmp", target); return target;
        }
        case "native_backups": {
          const target = grants.get(args.grant); if (!target?.project) throw Error("Dateifreigabe fehlt.");
          return existsSync(backups(target.path))
            ? readdirSync(backups(target.path))
                .sort()
                .reverse()
                .map((id) => ({
                  id,
                  bytes: statSync(join(backups(target.path), id)).size,
                  atMs: Number(id.split(".")[0]),
                }))
            : [];
        }
        case "native_read_backup": {
          const target = grants.get(args.grant); if (!target?.project) throw Error("Dateifreigabe fehlt.");
          return readFileSync(join(backups(target.path), args.id), "utf8");
        }
      }
      throw Error("Unbekannter Befehl " + cmd);
    },
  );
  await page.exposeFunction("__nativeDestroy", () => (destroyed = true));
  await page.addInitScript(() => {
    (window as any).__TAURI__ = {
      core: {
        invoke: (cmd: string, args: any, options: any) =>
          (window as any).__nativeCall(
            cmd,
            args instanceof Uint8Array ? Array.from(args) : args,
            options?.headers,
          ),
      },
      window: {
        getCurrentWindow: () => ({
          onCloseRequested: async (h: any) => {
            (window as any).__closeHandler = h;
          },
          destroy: async () => (window as any).__nativeDestroy(),
          close: async () => {
            let prevented = false;
            await (window as any).__closeHandler?.({
              preventDefault: () => (prevented = true),
            });
            if (!prevented) await (window as any).__nativeDestroy();
          },
        }),
      },
    };
  });
  await page.goto("./");
  return {
    page,
    dialogs: (p) => (queue = [...p]),
    closeWindow: () =>
      page.evaluate(() => {
        void (window as any).__TAURI__.window.getCurrentWindow().close();
      }),
    exited: async (ms = 15000) => {
      const end = Date.now() + ms;
      while (Date.now() < end) {
        if (destroyed) return true;
        await new Promise((r) => setTimeout(r, 100));
      }
      return false;
    },
    stop: async () => {
      await browser.close().catch(() => {});
    },
    restart: async function () {
      destroyed = false;
      await page.reload();
      return this;
    },
  };
}
