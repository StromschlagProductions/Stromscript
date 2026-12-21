import { writingDevice } from './writing-device';
import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './tests', testMatch: ['audit33-*.spec.ts'], workers: 1, timeout: 60000,
  use: { storageState: writingDevice, baseURL: 'http://127.0.0.1:5200/Stromscript/', headless: true },
  webServer: { command: 'npm run dev -- --host 127.0.0.1 --port 5200', url: 'http://127.0.0.1:5200/Stromscript/', reuseExistingServer: false },
  projects: [
    { name:'chromium', use: { storageState: writingDevice,browserName:'chromium', launchOptions:{executablePath:process.env.CHROMIUM_PATH}} },
    { name:'webkit', use: { storageState: writingDevice,browserName:'webkit'} },
  ],
});
