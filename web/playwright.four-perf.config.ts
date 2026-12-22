import {defineConfig} from '@playwright/test';
import base from './playwright.four-improvements.config';
export default defineConfig({...base,testMatch:'writing-performance063.spec.ts',use:{...base.use,viewport:{width:1280,height:720}}});
