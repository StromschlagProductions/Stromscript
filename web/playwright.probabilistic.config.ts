import { writingDevice } from './writing-device';
import {defineConfig} from '@playwright/test';
const built=process.env.RUNTIME_CANDIDATE_BUILT==='1';
export default defineConfig({testDir:'./tests',testMatch:'runtime-probabilistic.spec.ts',workers:1,timeout:90000,metadata:{candidateBuilt:built},
 use: { storageState: writingDevice,baseURL:'http://127.0.0.1:5197/Stromscript/',headless:true,viewport:{width:1600,height:1000}},
 webServer:{command:built?'PORT=5197 node ../ci/workplace/serve.mjs':'npm run dev -- --host 127.0.0.1 --port 5197',url:'http://127.0.0.1:5197/Stromscript/',env:built?{STROM_WEB_ROOT:process.cwd()+'/dist'}:{},reuseExistingServer:false},
 projects:[{name:'chromium',use: { storageState: writingDevice,browserName:'chromium',launchOptions:{executablePath:process.env.CHROMIUM_PATH}}},{name:'webkit',use: { storageState: writingDevice,browserName:'webkit'}}]
});
