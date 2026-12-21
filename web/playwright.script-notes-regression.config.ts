import {defineConfig} from '@playwright/test';
import base from './playwright.script-notes.config';
export default defineConfig({...base,testMatch:['forge-planning.spec.ts','planning-colors.spec.ts','consultation.spec.ts'],outputDir:'test-results/script-notes-regression',timeout:120000});
