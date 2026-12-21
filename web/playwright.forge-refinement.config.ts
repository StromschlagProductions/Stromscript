import {writingDevice} from './writing-device';
import {defineConfig} from '@playwright/test';
import {resolve} from 'node:path';
const publicURL=process.env.STROM_REFINE_PUBLIC;
const built=process.env.STROM_REFINE_BUILT==='1';
export default defineConfig({testDir:'./tests',testMatch:process.env.STROM_REFINE_REGRESSION==='1'?'**/*.spec.ts':'forge-refinement*.spec.ts',workers:1,timeout:120000,
 use:{storageState:writingDevice,baseURL:publicURL||'http://127.0.0.1:5193/Stromscript/',headless:true,actionTimeout:15000,viewport:{width:1600,height:1000}},
 webServer:publicURL?undefined:{command:built?'node ../ci/workplace/serve.mjs':'npm run dev -- --port 5193',url:'http://127.0.0.1:5193/Stromscript/',reuseExistingServer:false,env:built?{PORT:'5193',STROM_WEB_ROOT:resolve('dist')}:undefined},
 projects:[{name:'chromium',use:{storageState:writingDevice,browserName:'chromium',launchOptions:{executablePath:process.env.CHROMIUM_PATH}}},{name:'webkit',use:{storageState:writingDevice,browserName:'webkit'}}]});
