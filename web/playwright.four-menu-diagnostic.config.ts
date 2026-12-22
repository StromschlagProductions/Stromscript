import {defineConfig} from '@playwright/test';
import base from './playwright.four-improvements.config';
export default defineConfig({...base,testMatch:'page-overview.spec.ts',use:{...base.use,screenshot:'only-on-failure',trace:'retain-on-failure'}});
