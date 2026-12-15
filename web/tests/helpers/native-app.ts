/// Startet und steuert den Windows-Prototyp (Tauri/WebView2) über das
/// Chrome-DevTools-Protokoll. WebView2 öffnet dafür einen Debugging-Port; ohne
/// STROM_TAURI_EXE gibt es keine App, dann bleiben alle Tests übersprungen.
/// STROM_TAURI=fake ersetzt die Rust-Befehle durch einen kleinen Node-Ersatz
/// und prüft damit nur die Bedienoberfläche (nicht die Rust-Speicherlogik).
import { chromium, type Browser, type Page } from "@playwright/test";
import { spawn, spawnSync, type ChildProcess } from "node:child_process";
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

export interface NativeApp {
  page: Page;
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
  mkdirSync(work, { recursive: true });
  const queue = join(work, "dialogs.json");
  if (!existsSync(queue)) writeFileSync(queue, "[]");
  const child: ChildProcess = spawn(process.env.STROM_TAURI_EXE!, [], {
    env: {
      ...process.env,
      STROMSCRIPT_TEST_DIALOGS: queue,
      WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: `--remote-debugging-port=${port} ${extraArgs}`.trim(),
      WEBVIEW2_USER_DATA_FOLDER: join(work, "webview-data"),
    },
    stdio: "ignore",
  });
  let exitCode: number | null | undefined;
  child.on("exit", (c) => (exitCode = c ?? -1));
  await until(async () => {
    const r = await fetch(`http://127.0.0.1:${port}/json/version`).catch(
      () => undefined,
    );
    return r?.ok ? true : undefined;
  }, 60000);
  const browser: Browser = await chromium.connectOverCDP(
    `http://127.0.0.1:${port}`,
  );
  const page = await until(async () => {
    for (const c of browser.contexts())
      for (const p of c.pages()) if (p.url().includes("Stromscript")) return p;
  }, 30000);
  await page.waitForSelector("#status", { state: "attached", timeout: 60000 });
  return {
    page,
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
      await browser.close().catch(() => {});
      if (exitCode === undefined) child.kill();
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
      const path = headers?.["x-path"]
        ? decodeURIComponent(headers["x-path"])
        : undefined;
      switch (cmd) {
        case "native_info":
          return { version: "fake", keepBackups: 10, scriptedDialogs: true };
        case "native_open": {
          const p = next();
          return p ? { path: p, text: readFileSync(p, "utf8") } : null;
        }
        case "native_choose_save":
          return next();
        case "native_write":
          return writeAtomic(path!, Buffer.from(args), true);
        case "native_write_export":
          return writeAtomic(path!, Buffer.from(args), false);
        case "native_backups":
          return existsSync(backups(args.path))
            ? readdirSync(backups(args.path))
                .sort()
                .reverse()
                .map((id) => ({
                  id,
                  bytes: statSync(join(backups(args.path), id)).size,
                  atMs: Number(id.split(".")[0]),
                }))
            : [];
        case "native_read_backup":
          return readFileSync(join(backups(args.path), args.id), "utf8");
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
