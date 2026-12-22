import {defineConfig} from '@playwright/test';
import {resolve} from 'node:path';
const publicURL=process.env.STROM_FOUR_PUBLIC,built=process.env.STROM_FOUR_BUILT==='1',baseURL=publicURL||'http://127.0.0.1:5241/Stromscript/';
export default defineConfig({
 testDir:'./tests',testMatch:'four-improvements*.spec.ts',workers:1,timeout:120000,
 metadata:{fourImprovementsBuilt:built||!!publicURL},
 use:{baseURL,headless:true,viewport:{width:1600,height:1000},actionTimeout:15000,
 storageState:{cookies:[],origins:[{origin:new URL(baseURL).origin,localStorage:[{name:'stromscript-show-intro',value:'false'}]}]}},
 webServer:publicURL?undefined:{command:built?'node ../ci/workplace/serve.mjs':'npm run dev -- --port 5241',url:baseURL,reuseExistingServer:false,env:built?{PORT:'5241',STROM_WEB_ROOT:resolve('dist')}:undefined},
 projects:[{name:'chromium',use:{browserName:'chromium',launchOptions:{executablePath:process.env.CHROMIUM_PATH}}},{name:'webkit',use:{browserName:'webkit'}}]
});
