import {defineConfig} from '@playwright/test';
export default defineConfig({testDir:'./tests',testMatch:'consultation-contract.spec.ts',outputDir:'test-results/consultation-contract',workers:1});
