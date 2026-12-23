import {defineConfig} from '@playwright/test';
import {writingDevice} from './writing-device';
const baseURL='http://127.0.0.1:5250/Stromscript/';
export default defineConfig({testDir:'./tests',testMatch:['idea-lab-ui.spec.ts','package-corrections.spec.ts','model-stations-ui.spec.ts','idea-lab-sync-browser.spec.ts'],workers:1,use:{baseURL,headless:true,storageState:{cookies:[],origins:[...writingDevice.origins,{origin:'http://127.0.0.1:5250',localStorage:[{name:'stromscript-show-intro',value:'false'}]}]}},webServer:{command:'npm run dev -- --port 5250 --strictPort',url:baseURL,reuseExistingServer:false},projects:[{name:'chromium',use:{browserName:'chromium',launchOptions:{executablePath:process.env.CHROMIUM_PATH}}},{name:'webkit',use:{browserName:'webkit'}}]});
