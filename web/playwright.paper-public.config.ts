import { writingDevice } from './writing-device';
import {defineConfig} from '@playwright/test';
import base from './playwright.paper.config';
export default defineConfig({...base,webServer:undefined,use: { storageState: writingDevice,...base.use,baseURL:'https://larseickstaedt.de/Stromscript/'},projects:base.projects?.filter(p=>p.name==='chromium')});
