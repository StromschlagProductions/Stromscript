import {defineConfig} from '@playwright/test';
const baseURL='http://127.0.0.1:5250/Stromscript/';
export default defineConfig({testDir:'./tests',testMatch:'idea-lab-storage.spec.ts',workers:1,use:{baseURL,headless:true},webServer:{command:'npm run dev -- --port 5250 --strictPort',url:baseURL,reuseExistingServer:false},projects:[{name:'chromium',use:{browserName:'chromium',launchOptions:{executablePath:process.env.CHROMIUM_PATH}}},{name:'webkit',use:{browserName:'webkit'}}]});
