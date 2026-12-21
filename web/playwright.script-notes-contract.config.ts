import {defineConfig} from '@playwright/test';
export default defineConfig({testDir:'./tests',testMatch:'script-notes-contract.spec.ts',outputDir:'test-results/script-notes-contract',workers:1});
