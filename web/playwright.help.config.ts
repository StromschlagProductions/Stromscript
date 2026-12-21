import { defineConfig } from '@playwright/test';
// STROMSCRIPT-Hilfe: development server, built offline package (STROM_HELP_BUILT=1) or public URL (STROM_HELP_PUBLIC).
const publicURL = process.env.STROM_HELP_PUBLIC, built = process.env.STROM_HELP_BUILT === '1';
export default defineConfig({
  testDir: './tests', testMatch: 'program-help.spec.ts', workers: 1, timeout: 60000, outputDir: 'test-results/program-help',
  use: { baseURL: publicURL || 'http://127.0.0.1:5218/Stromscript/', headless: true, viewport: { width: 1440, height: 1000 }, screenshot: 'only-on-failure' },
  webServer: publicURL ? undefined : { command: built ? 'node ../ci/workplace/serve.mjs' : 'npm run dev -- --port 5218 --strictPort', env: { PORT: '5218', ...(built ? { STROM_WEB_ROOT: 'dist' } : {}) }, url: 'http://127.0.0.1:5218/Stromscript/', reuseExistingServer: false },
  projects: [{ name: 'chromium', use: { browserName: 'chromium', launchOptions: { executablePath: process.env.CHROMIUM_PATH } } }, { name: 'webkit', use: { browserName: 'webkit' } }],
});
