import { writingDevice } from './writing-device';
import { defineConfig } from '@playwright/test';
const baseURL = process.env.STROM_PUBLIC_URL ?? 'https://larseickstaedt.de/Stromscript/';
const target = new URL(baseURL);
const local = ['127.0.0.1','localhost'].includes(target.hostname);
export default defineConfig({
  testDir:'./tests', testMatch:['spelling.spec.ts','spelling-context.spec.ts','spelling-offline.spec.ts'],
  // This one case inspects a development-only module. All UI actions run
  // against the same production bundle that the public HTTPS origin serves.
  grepInvert:/word shortcuts only operate in the focused script editor/,
  globalSetup:'./tests/helpers/spelling-public-setup.ts',
  workers:1, timeout:90000,
  use: { storageState: writingDevice,baseURL,headless:true},
  ...(local ? {webServer:{command:'node ../dist/STROMSCRIPT-Web-Testversion/serve.mjs',
    url:baseURL,env:{PORT:target.port||'4179'},reuseExistingServer:false}} : {}),
  projects:[
    {name:'chromium',use: { storageState: writingDevice,browserName:'chromium',launchOptions:{executablePath:process.env.CHROMIUM_PATH}}},
    {name:'webkit',use: { storageState: writingDevice,browserName:'webkit'}},
  ],
});
