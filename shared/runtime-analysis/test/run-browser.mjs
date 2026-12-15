// Developer-only HTTP fixture server; never runs from the application or worker.
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve, extname, sep} from 'node:path';
import assert from 'node:assert/strict';
import {chromium, webkit} from 'playwright-core';

const root = fileURLToPath(new URL('../', import.meta.url));
const types = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json'};
const server = createServer(async (req, res) => {
  try {
    const path = resolve(root, `.${decodeURIComponent(new URL(req.url, 'http://localhost').pathname)}`);
    if (!path.startsWith(root.endsWith(sep) ? root : root + sep)) throw Error('path');
    const data = await readFile(path);
    res.writeHead(200, {'Content-Type': types[extname(path)] ?? 'application/octet-stream'}).end(data);
  } catch { res.writeHead(404).end(); }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const engine = process.env.RUNTIME_BROWSER === 'webkit' ? webkit : chromium;
let browser;
try {
  browser = await engine.launch({headless: true,
    ...(process.env.RUNTIME_BROWSER === 'webkit' ? {} : {executablePath: process.env.CHROMIUM_PATH ?? '/usr/bin/chromium'})});
  const page = await browser.newPage();
  for (const path of ['test/browser-smoke.html', 'test/browser-worker.html', 'examples/worker-example.html']) {
    await page.goto(`http://127.0.0.1:${server.address().port}/${path}`);
    await page.waitForFunction(() => document.body.dataset.result !== 'pending', {timeout: 30000});
    assert.equal(await page.locator('body').getAttribute('data-result'), 'passed',
      `${path}: ${await page.evaluate(() => window.testFailure ?? '')}`);
    console.log(`PASS ${engine.name()}: ${path}`);
  }
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
