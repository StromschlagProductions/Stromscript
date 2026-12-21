import { writingDevice } from './writing-device';
import {defineConfig} from '@playwright/test';
import {resolve} from 'node:path';
export default defineConfig({
  metadata:{workplacePackaged:true},
  testDir:'./tests',testMatch:'workplace-packaged.spec.ts',workers:1,timeout:90000,
  use: { storageState: writingDevice,baseURL:'http://127.0.0.1:4187/Stromscript/',headless:true,viewport:{width:1600,height:1000}},
  webServer:{command:'node ../ci/workplace/serve.mjs',url:'http://127.0.0.1:4187/Stromscript/',
    env:{PORT:'4187',STROM_WEB_ROOT:process.env.STROM_WEB_ROOT||resolve('dist'),STROM_UPDATE_FROM:process.env.STROM_UPDATE_FROM||''},reuseExistingServer:false},
  projects:[{name:'chromium',use: { storageState: writingDevice,browserName:'chromium',launchOptions:{executablePath:process.env.CHROMIUM_PATH}}},{name:'webkit',use: { storageState: writingDevice,browserName:'webkit'}}],
});
