import { test as base, expect } from "@playwright/test";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { launchReal, type NativeApp } from "./native-app";
import type {Page} from '@playwright/test';
const hosts=new WeakMap<Page,NativeApp>();
export const nativeHostFor=(page:Page)=>hosts.get(page);

/** Same UI scenario against Chromium or a fresh packaged Windows process. */
export const test = base.extend<{ nativeApp: NativeApp | undefined }>({
  nativeApp: async ({}, use) => {
    if (!process.env.STROM_TAURI_EXE) { await use(undefined); return; }
    const app = await launchReal(mkdtempSync(join(tmpdir(), "strom-platform-app-")), 9336);
    hosts.set(app.page,app);
    const goto = app.page.goto.bind(app.page), home = app.page.url().replace(/[^/]*$/, "");
    app.page.goto = ((url: string, options?: any) => {const target=new URL(url,home);return goto(target.toString(), options);}) as typeof app.page.goto;
    try { await use(app); } finally { await app.stop(); }
  },
  ...(process.env.STROM_TAURI_EXE ? { page: async ({ nativeApp }: { nativeApp: NativeApp | undefined }, use: (page: NativeApp["page"]) => Promise<void>) => { await use(nativeApp!.page); } } : {}),
});
export { expect };
