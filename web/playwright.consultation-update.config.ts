import { writingDevice } from './writing-device';
import {defineConfig} from '@playwright/test';
export default defineConfig({testDir:'./tests',testMatch:'consultation-update.spec.ts',outputDir:'test-results/consultation-update',workers:1,timeout:120000,
 use: { storageState: writingDevice,baseURL:'http://127.0.0.1:5199/Stromscript/',headless:true},
 webServer:{command:'node ../ci/workplace/serve.mjs',env:{PORT:'5199',STROM_WEB_ROOT:'dist',STROM_UPDATE_FROM:process.env.STROM_UPDATE_FROM||''},url:'http://127.0.0.1:5199/Stromscript/',reuseExistingServer:false},
 projects:[{name:'chromium',use: { storageState: writingDevice,browserName:'chromium'}},{name:'webkit',use: { storageState: writingDevice,browserName:'webkit'}}]
});
