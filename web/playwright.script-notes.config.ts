import { writingDevice } from './writing-device';
import {defineConfig} from '@playwright/test';
import {resolve} from 'node:path';
const publicURL=process.env.STROM_NOTES_PUBLIC,built=process.env.STROM_NOTES_BUILT==='1',port=built?5191:5187;
export default defineConfig({testDir:'./tests',testMatch:'script-notes.spec.ts',outputDir:'test-results/script-notes',workers:1,timeout:60000,
 use: { storageState: writingDevice,baseURL:publicURL??`http://127.0.0.1:${port}/Stromscript/`,headless:true,actionTimeout:15000,screenshot:'only-on-failure',viewport:{width:1600,height:1000}},
 webServer:publicURL?undefined:{command:built?`PORT=${port} node ../ci/workplace/serve.mjs`:`npm run dev -- --port ${port}`,url:`http://127.0.0.1:${port}/Stromscript/`,env:built?{STROM_WEB_ROOT:resolve('dist')}:{},reuseExistingServer:!built},
 projects:[{name:'chromium',use: { storageState: writingDevice,browserName:'chromium',launchOptions:{executablePath:process.env.CHROMIUM_PATH}}},{name:'webkit',use: { storageState: writingDevice,browserName:'webkit'}}],
});
