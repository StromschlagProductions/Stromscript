import {defineConfig} from '@playwright/test';
import base from './playwright.packaged.config';
export default defineConfig({...base,testMatch:'writing-performance063.spec.ts'});
