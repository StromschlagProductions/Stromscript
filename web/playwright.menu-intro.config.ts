import { defineConfig } from '@playwright/test';
const publicURL = process.env.STROM_INTRO_PUBLIC, built = process.env.STROM_INTRO_BUILT === '1';
export default defineConfig({
  testDir: './tests', testMatch: 'menu-intro.spec.ts', workers: 1, timeout: 45000, outputDir: 'test-results/menu-intro',
  use: { baseURL: publicURL || 'http://127.0.0.1:5217/Stromscript/', headless: true, viewport: { width: 1440, height: 1000 }, screenshot: 'only-on-failure' },
  webServer: publicURL ? undefined : { command: built ? 'node ../ci/workplace/serve.mjs' : 'npm run dev -- --port 5217 --strictPort', env: { PORT: '5217', ...(built ? { STROM_WEB_ROOT: 'dist' } : {}) }, url: 'http://127.0.0.1:5217/Stromscript/', reuseExistingServer: false },
  projects: [{ name: 'chromium', use: { browserName: 'chromium', launchOptions: { executablePath: process.env.CHROMIUM_PATH } } }, { name: 'webkit', use: { browserName: 'webkit' } }],
});
