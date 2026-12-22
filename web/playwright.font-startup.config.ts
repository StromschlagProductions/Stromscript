import {defineConfig} from '@playwright/test';
import {resolve} from 'node:path';
import {writingDevice} from './writing-device';
const built=process.env.STROM_FONTS_BUILT==='1',baseURL='http://127.0.0.1:5232/Stromscript/';
const device={...writingDevice,origins:[...writingDevice.origins,{origin:new URL(baseURL).origin,localStorage:[{name:'stromscript-show-intro',value:'false'}]}]};
export default defineConfig({
  testDir:'./tests',testMatch:['script-font-startup.spec.ts','common-renderer.spec.ts'],workers:1,
  use:{baseURL,headless:true,storageState:device},
  webServer:{command:built?'node ../ci/workplace/serve.mjs':'npm run dev -- --port 5232 --strictPort',url:baseURL,reuseExistingServer:false,env:built?{PORT:'5232',STROM_WEB_ROOT:resolve('dist')}:undefined},
  projects:[{name:'chromium',use:{browserName:'chromium',launchOptions:{executablePath:process.env.CHROMIUM_PATH}}},{name:'webkit',use:{browserName:'webkit'}}],
});
