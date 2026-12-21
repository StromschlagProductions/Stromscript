import { writingDevice } from './writing-device';
import {defineConfig} from '@playwright/test';
import {resolve} from 'node:path';
const built=process.env.STROM_PAPER_BUILT==='1';
export default defineConfig({testDir:'./tests',testMatch:'paper-reload.spec.ts',workers:1,timeout:120000,
 use: { storageState: writingDevice,baseURL:'http://127.0.0.1:5203/Stromscript/',headless:true,viewport:{width:1600,height:1000}},
 webServer:{command:built?'PORT=5203 node ../ci/workplace/serve.mjs':'npm run dev -- --host 127.0.0.1 --port 5203',url:'http://127.0.0.1:5203/Stromscript/',env:built?{STROM_WEB_ROOT:resolve('dist')}:{},reuseExistingServer:false},
 projects:[{name:'chromium',use: { storageState: writingDevice,browserName:'chromium',launchOptions:{executablePath:process.env.CHROMIUM_PATH}}},{name:'webkit',use: { storageState: writingDevice,browserName:'webkit'}}],
});
