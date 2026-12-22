import {defineConfig} from '@playwright/test';
import {resolve} from 'node:path';
const publicURL=process.env.STROM_SCENE_FOCUS_PUBLIC,built=process.env.STROM_SCENE_FOCUS_BUILT==='1';
const baseURL=publicURL||'http://127.0.0.1:5231/Stromscript/';
export default defineConfig({
  testDir:'./tests',testMatch:'scene-focus.spec.ts',workers:1,timeout:90000,
  metadata:{sceneFocusBuilt:built||!!publicURL},
  use:{baseURL,headless:true,viewport:{width:1600,height:1000},actionTimeout:15000},
  webServer:publicURL?undefined:{command:built?'node ../ci/workplace/serve.mjs':'npm run dev -- --port 5231 --strictPort',url:baseURL,reuseExistingServer:false,env:built?{PORT:'5231',STROM_WEB_ROOT:resolve('dist')}:undefined},
  projects:[{name:'chromium',use:{browserName:'chromium',launchOptions:{executablePath:process.env.CHROMIUM_PATH}}},{name:'webkit',use:{browserName:'webkit'}}],
});
