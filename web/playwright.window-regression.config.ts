import {defineConfig} from '@playwright/test';
import {writingDevice} from './writing-device';
const origin='http://127.0.0.1:5222';const storageState={cookies:[],origins:[...writingDevice.origins,{origin,localStorage:[{name:'stromscript-show-intro',value:'false'}]}]};
export default defineConfig({testDir:'./tests',workers:1,timeout:90000,use:{baseURL:origin+'/Stromscript/',headless:true,storageState,viewport:{width:1600,height:1000}},webServer:{command:'npm run dev -- --port 5222 --strictPort',url:origin+'/Stromscript/',reuseExistingServer:false},projects:[{name:'chromium',use:{browserName:'chromium',launchOptions:{executablePath:process.env.CHROMIUM_PATH}}},{name:'webkit',use:{browserName:'webkit'}}]});
