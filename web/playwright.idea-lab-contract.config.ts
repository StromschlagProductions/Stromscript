import {defineConfig} from '@playwright/test';
export default defineConfig({testDir:'./tests',testMatch:['idea-lab-model.spec.ts','idea-lab-drive-codec.spec.ts','idea-lab-drive-transport.spec.ts','idea-lab-sync-contract.spec.ts','model-stations-contract.spec.ts','product-version-contract.spec.ts'],workers:1,projects:[{name:'protocol'}]});
