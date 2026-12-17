import { openFileSubmenu } from "./menus";
import { ensureDocument } from "./document";
import { expect, type Page } from "@playwright/test";
export type Stored = { meta: any; revision?: any };
let deviceCounter = 0;
export async function fakeGoogle(
  page: Page,
  sharedFiles?: Map<string, Stored>,
  settings: { workerSafe?: boolean; intercept?: boolean } | boolean = {},
) {
  const options = typeof settings === "boolean" ? { intercept: settings } : settings;
  const intercept = options.intercept !== false;
  const files = sharedFiles ?? new Map<string, Stored>();
  const device = ++deviceCounter;
  let storageDelay = 0;
  let count = 0,
    folders = 0,
    uploads = 0,
    failUpload = false,
    account = "synthetic-account-a";
  let guardOverride: string | undefined;
  let guardEtag = true,
    raceCurrent = false,
    failCurrent = false,
    currentWrites = 0;
  let denyWrite = false,
    failMove = false,
    gate: Promise<void> | undefined,
    release: (() => void) | undefined,
    held = false;
  if(intercept) await page.route("https://accounts.google.com/gsi/client", (route) =>
    route.fulfill({
      contentType: "application/javascript",
      body: `window.google={accounts:{oauth2:{initTokenClient:(o)=>{window.syntheticOAuth=o;return{requestAccessToken:()=>o.callback({access_token:'SYNTHETIC_ACCESS_TOKEN',expires_in:3600,scope:'https://www.googleapis.com/auth/drive.file'})}}}}};`,
    }),
  );
  const handle = async (route: any) => {
    const request = route.request(),
      u = new URL(request.url()),
      method = request.method();
    const send = (v: any, status = 200, headers: Record<string, string> = {}) =>
      route.fulfill({
        status,
        contentType: "application/json",
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Headers":
            "authorization,content-type,x-upload-content-type,x-upload-content-length,if-match",
          "Access-Control-Allow-Methods": "GET,POST,PUT,PATCH,OPTIONS",
          "Access-Control-Expose-Headers": "Location",
          ...headers,
        },
        body: JSON.stringify(v),
      });
    if (method === "OPTIONS") return send({}, 200);
    if (denyWrite && method !== "GET") return send({}, 403);
    expect(request.headers().authorization).toBe(
      "Bearer SYNTHETIC_ACCESS_TOKEN",
    );
    if (u.pathname.endsWith("/about"))
      return send({
        user: { permissionId: account, displayName: "Synthetisches Testkonto" },
      });
    if (u.pathname.endsWith("/generateIds"))
      return send({ ids: [`generated-${device}-${++count}`] });
    if (u.pathname === "/drive/v3/files" && method === "GET") {
      const q = u.searchParams.get("q") ?? "";
      if (storageDelay && q.includes("value='storage'")) {
        const delay = storageDelay;
        storageDelay = 0;
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
      const mime = q.match(/mimeType='([^']+)'/),
        parent = q.match(/'([^']+)' in parents/);
      const name = q.match(/name='((?:\\.|[^'])+)'/);
      const props = [...q.matchAll(/key='([^']+)' and value='([^']+)'/g)];
      return send({
        files: [...files.values()]
          .filter(
            (f) =>
              (!mime || f.meta.mimeType === mime[1]) &&
              (!name || f.meta.name === name[1].replace(/\\([\\'])/g, "$1")) &&
              (!parent || (f.meta.parents ?? ["root"]).includes(parent[1])) &&
              props.every((m) => f.meta.appProperties?.[m[1]] === m[2]),
          )
          .map((f) => f.meta),
      });
    }
    if (u.pathname === "/drive/v3/files" && method === "POST") {
      const value = request.postDataJSON();
      const isFolder = value.mimeType === "application/vnd.google-apps.folder";
      if (isFolder) folders++;
      const meta = {
        ...value,
        id: value.id || `folder-${folders}`,
        createdTime: new Date(
          Date.UTC(2026, 0, 1, 0, 0, files.size),
        ).toISOString(),
        ...(isFolder ? { capabilities: { canAddChildren: true } } : {}),
      };
      expect(files.has(meta.id)).toBe(false);
      files.set(meta.id, { meta });
      return send(meta);
    }
    if (u.pathname === "/upload/drive/v3/files" && method === "POST") {
      const meta = request.postDataJSON();
      expect(files.has(meta.id)).toBe(false);
      files.set(meta.id, { meta });
      return send({}, 200, {
        Location: `https://www.googleapis.com/upload/drive/v3/files?upload_id=${meta.id}`,
      });
    }
    if (u.pathname.startsWith("/upload/drive/v2/files/") && method === "PUT") {
      expect(u.searchParams.get("uploadType")).toBe("multipart");
      const id = u.pathname.split("/").at(-1)!,
        f = files.get(id)!;
      if (raceCurrent) {
        raceCurrent = false;
        f.meta.testVersion = (f.meta.testVersion ?? 0) + 1;
      }
      if (
        request.headers()["if-match"] !==
        '"' + (f.meta.testVersion ?? 0) + '"'
      )
        return send({}, 412);
      const text = request.postDataBuffer()!.toString("utf8");
      const boundary = request.headers()["content-type"].split("boundary=")[1];
      const parts = text.split("--" + boundary);
      const meta = JSON.parse(parts[1].split("\r\n\r\n")[1].trim());
      const content = JSON.parse(parts[2].split("\r\n\r\n")[1].trim());
      f.meta.name = meta.title;
      for (const p of meta.properties)
        if (p.visibility === "PRIVATE") f.meta.appProperties[p.key] = p.value;
      f.revision = content;
      f.meta.testVersion = (f.meta.testVersion ?? 0) + 1;
      currentWrites++;
      if (failCurrent) {
        failCurrent = false;
        return route.abort("failed");
      }
      return send({ id, etag: '"' + f.meta.testVersion + '"' });
    }
    if (u.pathname === "/upload/drive/v3/files" && method === "PUT") {
      const key = u.searchParams.get("upload_id")!,
        record = files.get(key)!;
      if (gate) {
        held = true;
        await gate;
        gate = undefined;
        held = false;
      }
      record.revision = request.postDataJSON();
      record.meta.testVersion = (record.meta.testVersion ?? 0) + 1;
      if (record.revision.application) uploads++;
      if (failUpload) {
        failUpload = false;
        return route.abort("failed");
      }
      return send(record.meta);
    }
    const fileId = decodeURIComponent(u.pathname.split("/").at(-1)!);
    const f = files.get(fileId);
    if (method === "PATCH" && f) {
      const add = u.searchParams.get("addParents"),
        remove = u.searchParams.get("removeParents");
      if (remove)
        f.meta.parents = (f.meta.parents ?? []).filter(
          (p: string) => !remove.split(",").includes(p),
        );
      if (add)
        f.meta.parents = [
          ...new Set([...(f.meta.parents ?? []), ...add.split(",")]),
        ];
      Object.assign(f.meta, request.postDataJSON());
      if (failMove) {
        failMove = false;
        return route.abort("failed");
      }
      return send(f.meta);
    }
    if (method === "GET" && u.pathname.startsWith("/drive/v2/files/"))
      return !f
        ? send({}, 404)
        : send({
            id: fileId,
            ...(guardEtag
              ? { etag: guardOverride ?? '"' + (f.meta.testVersion ?? 0) + '"' }
              : {}),
            properties: Object.entries(f.meta.appProperties ?? {}).map(
              ([key, value]) => ({ key, value, visibility: "PRIVATE" }),
            ),
          });
    if (method === "GET")
      return !f || (u.searchParams.get("alt") === "media" && !f.revision)
        ? send({}, 404)
        : send(
            u.searchParams.get("alt") === "media" ? f.revision : f.meta,
            200,
            {},
          );
    throw Error(`Unzulässige Anfrage ${method} ${u.pathname}`);
  };
  if (intercept) await page.route("https://www.googleapis.com/**", handle);
  if (options.workerSafe) {
    // WebKit does not route requests that pass a service worker, even when its
    // fetch handler leaves them alone. Keep this synthetic service IN the test
    // page instead; never allow a real Google request carrying a fake token.
    await page.exposeBinding("__workplaceDriveFetch", async (_, input) => {
      let result: any;
      await handle({
        request: () => ({url: () => input.url, method: () => input.method,
          headers: () => input.headers, postDataJSON: () => JSON.parse(input.body),
          postDataBuffer: () => Buffer.from(input.body)}),
        fulfill: (response: any) => {result = response;},
        abort: () => {throw Error("Synthetic network failure");},
      });
      return result;
    });
    await page.addInitScript(() => {
      (window as any).google = {accounts: {oauth2: {initTokenClient: (o: any) => ({
        requestAccessToken: () => o.callback({access_token: 'SYNTHETIC_ACCESS_TOKEN',
          expires_in: 3600, scope: 'https://www.googleapis.com/auth/drive.file'}),
      })}}};
      const original = window.fetch.bind(window);
      window.fetch = async (input, init) => {
        const req = new Request(input, init);
        if (new URL(req.url).hostname !== 'www.googleapis.com') return original(input, init);
        if (!navigator.onLine) throw new TypeError('Synthetic offline network');
        req.signal.throwIfAborted();
        const payload = {url: req.url, method: req.method,
          headers: Object.fromEntries(req.headers), body: await req.text()};
        let cancel: () => void;
        const abort = new Promise<never>((_, reject) => {
          cancel = () => reject(new DOMException('Aborted', 'AbortError'));
          req.signal.addEventListener('abort', cancel, {once: true});
        });
        try {
          const response: any = await Promise.race([(window as any).__workplaceDriveFetch(payload), abort]);
          if (new URL(req.url).pathname === '/drive/v3/files' &&
              (new URL(req.url).searchParams.get('q') ?? '').includes("value='storage'"))
            (window as any).__workplaceStorageLookup = JSON.parse(response.body);
          return new Response(response.body, {status: response.status ?? 200,
            headers: {'Content-Type': response.contentType, ...response.headers}});
        } finally {req.signal.removeEventListener('abort', cancel!);}
      };
    });
  }
  return {
    files,
    delayStorageLookup(ms: number) {
      storageDelay = ms;
    },
    guardValue(value: string | undefined) {
      guardOverride = value;
    },
    omitGuard(value: boolean) {
      guardEtag = !value;
    },
    raceNextCurrent() {
      raceCurrent = true;
    },
    failNextCurrentResponse() {
      failCurrent = true;
    },
    get currentWrites() {
      return currentWrites;
    },
    denyWrites(value: boolean) {
      denyWrite = value;
    },
    failNextMove() {
      failMove = true;
    },
    holdNextUpload() {
      gate = new Promise<void>((resolve) => {
        release = resolve;
      });
    },
    releaseUpload() {
      release?.();
    },
    get held() {
      return held;
    },
    get folders() {
      return folders;
    },
    get uploads() {
      return uploads;
    },
    failNextUpload() {
      failUpload = true;
    },
    setAccount(v: string) {
      account = v;
    },
  };
}
export async function ready(page: Page) {
  await page.goto("./");
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await ensureDocument(page);
}
export async function connect(page: Page, options: {workerSafe?: boolean} = {}) {
  if (options.workerSafe) await page.evaluate(() => {delete (window as any).__workplaceStorageLookup;});
  await page.getByText("Datei", { exact: true }).click();
  // The publication rollback deliberately exercises the older flat menu.
  if (await page.locator("#file-drive-menu").count()) await openFileSubmenu(page, "Google Drive");
  await page.locator("#drive-connect").click();
  const storageLookup = options.workerSafe
    ? page.waitForFunction(() => (window as any).__workplaceStorageLookup).then(h => h.jsonValue())
    : page.waitForResponse((response) => {
    const u = new URL(response.url());
    return (
      u.hostname === "www.googleapis.com" &&
      u.pathname === "/drive/v3/files" &&
      (u.searchParams.get("q") ?? "").includes("value='storage'")
    );
  }).then(response => response.json());
  await page
    .getByRole("dialog", { name: "Google Drive verbinden", exact: true })
    .getByRole("button", { name: "Mit Google anmelden", exact: true })
    .click();
  await expect(
    page.getByRole("dialog", { name: "Google Drive verbinden", exact: true }),
  ).toHaveCount(0);
  const storage = page.getByRole("dialog", {
    name: "Google-Drive-Speicherort",
    exact: true,
  });
  // Wait for this login's storage lookup, not an earlier sticky network-idle event.
  // An empty marker list requires the user's storage choice before saving.
  const marker = await storageLookup;
  if (!(marker.files ?? []).length) await expect(storage).toBeVisible();
  else await expect(page.locator("#drive-account-status")).toContainText("Drive verbunden");
  if (await storage.count()) {
    await expect(storage).toBeVisible();
    await storage
      .getByRole("button", { name: "Speicherort speichern", exact: true })
      .click();
    await expect(storage).toHaveCount(0);
  }
}
export async function manager(page: Page) {
  await page.getByText("Datei", { exact: true }).click();
  await openFileSubmenu(page, "Google Drive"); await page.locator("#drive-documents").click();
  return page.getByRole("dialog", {
    name: "Google Drive – gemeinsame Dokumente",
    exact: true,
  });
}
export async function manualSync(page: Page) {
  await page.getByText("Datei", { exact: true }).click();
  await openFileSubmenu(page, "Google Drive"); await page.locator("#drive-sync").click();
}
