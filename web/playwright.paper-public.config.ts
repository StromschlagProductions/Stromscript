import {defineConfig} from '@playwright/test';
import base from './playwright.paper.config';
export default defineConfig({...base,webServer:undefined,use:{...base.use,baseURL:'https://larseickstaedt.de/Stromscript/'},projects:base.projects?.filter(p=>p.name==='chromium')});
