import { writingDevice } from './writing-device';
import {defineConfig} from '@playwright/test';
const publicURL=process.env.STROM_CONSULTATION_PUBLIC;
const built=process.env.STROM_CONSULTATION_BUILT==='1';
export default defineConfig({
 testDir:'./tests',testMatch:'consultation.spec.ts',outputDir:'test-results/consultation',workers:1,timeout:90000,
 use: { storageState: writingDevice,baseURL:publicURL||'http://127.0.0.1:5198/Stromscript/',headless:true,viewport:{width:1600,height:1000}},
 ...(publicURL?{}:{webServer:{command:built?'node ../ci/workplace/serve.mjs':'npm run dev -- --port 5198',env:{PORT:'5198',STROM_WEB_ROOT:'dist'},url:'http://127.0.0.1:5198/Stromscript/',reuseExistingServer:false}}),
 projects:[{name:'chromium',use: { storageState: writingDevice,browserName:'chromium',launchOptions:{executablePath:process.env.CHROMIUM_PATH}}},{name:'webkit',use: { storageState: writingDevice,browserName:'webkit'}}]
});
