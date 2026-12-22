import {defineConfig} from '@playwright/test';
import base from './playwright.four-improvements.config';
export default defineConfig({...base,testMatch:['script-tools*.spec.ts','window-workspaces.spec.ts','menu-intro.spec.ts','program-help.spec.ts','role-solo.spec.ts','workflow042.spec.ts','font-slot.spec.ts','drive05.spec.ts','drive062.spec.ts','drive-lifetime.spec.ts']});
