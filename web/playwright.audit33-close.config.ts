import { writingDevice } from './writing-device';
import {defineConfig} from '@playwright/test';
import base from './playwright.config';
// Never reuse another worktree's dev server during immutable-source proof.
export default defineConfig({...base,testMatch:['file-menu.spec.ts','audit33-*.spec.ts'],workers:1,
 use: { storageState: writingDevice,...base.use,baseURL:'http://127.0.0.1:5214/Stromscript/'},
 webServer:{command:'npm run dev -- --host 127.0.0.1 --port 5214',url:'http://127.0.0.1:5214/Stromscript/',reuseExistingServer:false}});
