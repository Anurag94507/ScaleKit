#!/usr/bin/env node
import { chromium } from 'playwright';
const SITE = 'http://127.0.0.1:4175';
const API = 'http://127.0.0.1:3110';
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
page.on('console', (msg) => console.log('CONSOLE', msg.type(), msg.text().slice(0, 200)));
page.on('requestfailed', (req) => console.log('REQFAIL', req.url(), req.failure()?.errorText));
page.on('response', (res) => { if (res.url().includes('3110')) console.log('API', res.status(), res.url()); });
await page.route('**/*', async (route) => {
  const url = route.request().url();
  if (url.endsWith('/runtime-config.js')) {
    return route.fulfill({ status: 200, contentType: 'application/javascript', body: `window.__SCALEKIT_API_BASE__ = "${API}";` });
  }
  if (route.request().resourceType() !== 'document') return route.continue();
  const response = await route.fetch();
  let body = await response.text();
  body = body.split('https://scalekit-api-t8hc.onrender.com').join(API);
  body = body.replace("connect-src 'self' https:", `connect-src 'self' https: ${API}`);
  await route.fulfill({ response, body });
});
await page.goto(`${SITE}/contact/`, { waitUntil: 'networkidle' });
console.log('BASE', await page.evaluate(() => window.__SCALEKIT_API_BASE__));
const result = await page.evaluate(async (api) => {
  try {
    const r = await fetch(`${api}/api/demo/session`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ scope: 'pharmacy' }) });
    return { status: r.status, text: (await r.text()).slice(0, 120) };
  } catch (e) { return { error: String(e) }; }
}, API);
console.log('FETCH', result);
await page.getByPlaceholder('Your name').fill('Debug Contact');
await page.getByPlaceholder('+91').fill('9876500022');
await page.getByRole('button', { name: 'Request Callback' }).click();
await page.waitForTimeout(4000);
console.log('STATUS', await page.locator('.v4-form-status').innerText().catch(() => 'none'));
console.log('SUCCESS', await page.locator('.v4-form-success').count());
await browser.close();
