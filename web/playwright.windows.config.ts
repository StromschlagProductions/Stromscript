import {defineConfig} from '@playwright/test';
import {resolve} from 'node:path';
const publicURL=process.env.STROM_WINDOWS_PUBLIC,built=process.env.STROM_WINDOWS_BUILT==='1',baseURL=publicURL||'http://127.0.0.1:5221/Stromscript/';
export default defineConfig({testDir:'./tests',testMatch:'window-workspaces.spec.ts',workers:1,timeout:90000,use:{baseURL,headless:true,viewport:{width:1600,height:1000},actionTimeout:15000},webServer:publicURL?undefined:{command:built?'node ../ci/workplace/serve.mjs':'npm run dev -- --port 5221',url:baseURL,reuseExistingServer:false,env:built?{PORT:'5221',STROM_WEB_ROOT:resolve('dist')}:undefined},projects:[{name:'chromium',use:{browserName:'chromium',launchOptions:{executablePath:process.env.CHROMIUM_PATH}}},{name:'webkit',use:{browserName:'webkit'}}]});
