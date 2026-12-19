import {defineConfig} from '@playwright/test';
import base from './playwright.probabilistic.config';
export default defineConfig({...base, metadata:{candidateBuilt:true},
 testMatch:['runtime-probabilistic.spec.ts','story-room-analysis.spec.ts','story-room-analysis-offline.spec.ts','combined-runtime.spec.ts'],
 webServer:{command:'PORT=5197 node ../ci/workplace/serve.mjs',url:'http://127.0.0.1:5197/Stromscript/',env:{STROM_WEB_ROOT:process.cwd()+'/dist'},reuseExistingServer:false},
});
