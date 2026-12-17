import {defineConfig} from '@playwright/test';
import workplace from './playwright.workplace.config';
export default defineConfig({...workplace,testMatch:'writing-performance063.spec.ts',projects:workplace.projects?.filter(p=>p.name==='chromium')});
