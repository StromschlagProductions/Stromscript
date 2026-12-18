import { test, expect } from "@playwright/test";
import { launchReal, type NativeApp } from "./helpers/native-app";
import { mkdtempSync, writeFileSync, readFileSync, rmSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createServer } from "node:http";
import { spawnSync } from "node:child_process";

test.skip(!process.env.STROM_TAURI_EXE, "Requires packaged desktop application");
const comparisonProject = join(mkdtempSync(join(tmpdir(), "strom-guided-comparison-")), "Teststoff.stromscript");
test("one portable EXE opens and saves a project without Ollama", async () => {
  const work = mkdtempSync(join(tmpdir(), "strom-guided-"));
  const project = comparisonProject;
  writeFileSync(project, JSON.stringify({ format: "stromscript", version: 1, blocks: [{ id: "00000000-0000-4000-8000-000000000001", kind: 0, runs: [["TESTSZENE", false, false]] }] }));
  const app: NativeApp = await launchReal(work);
  try {
    await expect(app.page.locator("#status")).toHaveText(/Lokal bereit/);
    app.dialogs([project]);
    await app.page.locator("nav > details > summary", { hasText: "Datei" }).first().click();
    await app.page.locator("#open").click();
    await app.page.locator('button[data-action="native-open"]').click();
    await expect(app.page.locator(".tiptap")).toContainText("TESTSZENE");
    await app.page.locator("#workshop-section-6").click();
    const room = app.page.locator(".guided-development");
    await expect(room.getByText("KI ausgeschaltet")).toBeVisible();
    await expect(room.getByRole("combobox", { name: "Lokale KI" })).toHaveValue("off");
    await room.getByRole("textbox", { name: "Idee oder Antwort" }).fill("Eine Funkerin hört eine Warnung aus der Zukunft.");
    await room.getByRole("button", { name: "Idee festhalten" }).click();
    await room.getByRole("textbox", { name: "Eigene Arbeitsnotizen" }).fill("Der Schluss ist noch offen.");
    await room.getByRole("textbox", { name: "Eigene Arbeitsnotizen" }).blur();
    await app.page.locator("#save").click();
    await expect.poll(() => JSON.parse(readFileSync(project, "utf8")).project?.development?.notes).toBe("Der Schluss ist noch offen.");
    await app.closeWindow();
    expect(await app.exited(20000)).toBe(true);
  } finally { await app.stop(); }
});

test("starts and unloads only its own service on the next launch", async () => {
  const work = mkdtempSync(join(tmpdir(), "strom-guided-owned-"));
  const script = join(process.cwd(), "serve");
  const pidFile = join(work, "fake-ollama.pid"), unloadFile = join(work, "unloaded.txt");
  writeFileSync(script, `import { createServer } from 'node:http';\nimport { writeFileSync } from 'node:fs';\nwriteFileSync(process.env.STROM_TEST_FAKE_PID_FILE, String(process.pid));\nlet loaded=false;\ncreateServer((req,res)=>{res.setHeader('Content-Type','application/json');if(req.url==='/api/version')return res.end(JSON.stringify({version:'test'}));if(req.url==='/api/tags')return res.end(JSON.stringify({models:[{name:'synthetic:1'}]}));if(req.url==='/api/ps')return res.end(JSON.stringify({models:loaded?[{name:'synthetic:1'}]:[]}));if(req.url==='/api/generate'){let body='';req.on('data',c=>body+=c);req.on('end',()=>{const v=JSON.parse(body);loaded=v.keep_alive!==0;if(!loaded)writeFileSync(process.env.STROM_TEST_FAKE_UNLOAD_FILE,'yes');res.end(JSON.stringify({response:'',done:true}));});return;}res.statusCode=404;res.end('{}');}).listen(11440,'127.0.0.1');\n`);
  process.env.STROM_TEST_FAKE_PID_FILE = pidFile;
  process.env.STROM_TEST_FAKE_UNLOAD_FILE = unloadFile;
  let app = await launchReal(work, 9335);
  try {
    await expect(app.page.locator("#status")).toHaveText(/Lokal bereit/);
    await app.page.locator("#workshop-section-6").click();
    const room = app.page.locator(".guided-development");
    await expect(room.getByText("KI ausgeschaltet")).toBeVisible();
    await room.getByRole("textbox", { name: "Lokaler Ollama-Endpunkt" }).fill("http://127.0.0.1:11440");
    await room.getByRole("textbox", { name: "Lokal verfügbares Modell" }).fill("synthetic:1");
    await room.getByRole("textbox", { name: "Ollama-Programmpfad" }).fill(process.execPath);
    await room.getByRole("combobox", { name: "Lokale KI" }).selectOption("automatic");
    await expect.poll(() => app.page.evaluate(async () => (await (window as any).__TAURI__.core.invoke("native_ollama_settings")).mode)).toBe("automatic");
    await app.closeWindow();
    expect(await app.exited(20000)).toBe(true);
    app = await app.restart();
    await expect.poll(() => existsSync(pidFile), { timeout: 30000 }).toBe(true);
    await expect.poll(() => app.page.evaluate(async () => (await (window as any).__TAURI__.core.invoke("native_ollama_status")).status), { timeout: 30000 }).toBe("ready");
    const pid = Number(readFileSync(pidFile, "utf8"));
    await app.closeWindow();
    expect(await app.exited(20000)).toBe(true);
    expect(existsSync(unloadFile)).toBe(true);
    expect(spawnSync("powershell", ["-NoProfile", "-Command", `Get-Process -Id ${pid} -ErrorAction SilentlyContinue`], { encoding: "utf8" }).stdout.trim()).toBe("");
  } finally { await app.stop(); rmSync(script, { force: true }); delete process.env.STROM_TEST_FAKE_PID_FILE; delete process.env.STROM_TEST_FAKE_UNLOAD_FILE; }
});

test("uses an existing local service and leaves it running", async () => {
  const server = createServer((request, response) => {
    response.setHeader("Content-Type", "application/json");
    if (request.url === "/api/version") response.end(JSON.stringify({ version: "test" }));
    else if (request.url === "/api/tags") response.end(JSON.stringify({ models: [{ name: "synthetic:1" }] }));
    else if (request.url === "/api/ps") response.end(JSON.stringify({ models: [] }));
    else if (request.url === "/api/generate") {
      let body = ""; request.on("data", chunk => body += chunk); request.on("end", () => response.end(JSON.stringify({ response: JSON.parse(body).prompt ? "Welche Entscheidung löst die Warnung aus?" : "", done: true })));
    } else { response.statusCode = 404; response.end("{}"); }
  });
  await new Promise<void>(resolve => server.listen(11439, "127.0.0.1", resolve));
  const work = mkdtempSync(join(tmpdir(), "strom-guided-shared-"));
  const app = await launchReal(work, 9334);
  try {
    await expect(app.page.locator("#status")).toHaveText(/Lokal bereit/);
    app.dialogs([comparisonProject]);
    await app.page.locator("nav > details > summary", { hasText: "Datei" }).first().click();
    await app.page.locator("#open").click();
    await app.page.locator('button[data-action="native-open"]').click();
    await expect(app.page.locator(".tiptap")).toContainText("TESTSZENE");
    await app.page.locator("#workshop-section-6").click();
    const room = app.page.locator(".guided-development");
    await expect(room.getByRole("textbox", { name: "Eigene Arbeitsnotizen" })).toHaveValue("Der Schluss ist noch offen.");
    await expect(room.getByText("KI ausgeschaltet")).toBeVisible();
    await room.getByRole("textbox", { name: "Lokaler Ollama-Endpunkt" }).fill("http://127.0.0.1:11439");
    await room.getByRole("textbox", { name: "Lokal verfügbares Modell" }).fill("synthetic:1");
    await room.getByRole("combobox", { name: "Lokale KI" }).selectOption("onDemand");
    await expect(room.getByText("Ollama erreichbar; Modell nicht geladen")).toBeVisible({ timeout: 10000 });
    await room.getByRole("textbox", { name: "Idee oder Antwort" }).fill("Eine Funkerin hört eine Warnung.");
    await room.getByRole("button", { name: "GEORGE antworten lassen" }).click();
    await expect(room.locator(".guided-dialogue")).toContainText("Welche Entscheidung löst die Warnung aus?", { timeout: 30000 });
    await app.closeWindow();
    await expect(app.page.getByRole("button", { name: "Verwerfen und beenden" })).toBeVisible();
    await app.page.getByRole("button", { name: "Verwerfen und beenden" }).click();
    expect(await app.exited(20000)).toBe(true);
    expect((await fetch("http://127.0.0.1:11439/api/version")).ok).toBe(true);
  } finally { await app.stop(); await new Promise<void>(resolve => server.close(() => resolve())); }
});
