#!/usr/bin/env node
/**
 * Browser check: the built demo UI writes through the API into PostgreSQL.
 * Usage: node --env-file=.env scripts/verify-demo-ui.mjs
 * Requires: static build on :4175, API on :3110.
 */
import { chromium } from 'playwright';
import { Pool } from 'pg';

const SITE = 'http://127.0.0.1:4175';
const API = 'http://127.0.0.1:3110';
const PUBLIC_API = SITE; // same-origin proxy below avoids local-network CORS blocking
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });

// Point the production build at the local API for this check only.
await page.route('**/*', async (route) => {
  const url = route.request().url();
  if (url.startsWith(`${SITE}/api/`)) {
    const request = route.request();
    const upstream = await fetch(`${API}${url.slice(SITE.length)}`, {
      method: request.method(),
      headers: { 'Content-Type': 'application/json', 'X-Demo-Token': request.headers()['x-demo-token'] || '' },
      body: ['GET', 'HEAD'].includes(request.method()) ? undefined : request.postData() || undefined
    });
    const text = await upstream.text();
    return route.fulfill({ status: upstream.status, contentType: 'application/json', body: text });
  }
  if (url.endsWith('/runtime-config.js')) {
    return route.fulfill({
      status: 200,
      contentType: 'application/javascript',
      body: `window.__SCALEKIT_API_BASE__ = "${PUBLIC_API}";`
    });
  }
  if (route.request().resourceType() !== 'document') return route.continue();
  const response = await route.fetch();
  let body = await response.text();
  body = body.split('https://scalekit-api-t8hc.onrender.com').join(PUBLIC_API);
  await route.fulfill({ response, body });
});

const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
let failed = 0;
function check(name, ok, detail = '') {
  if (!ok) failed += 1;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ` — ${detail}` : ''}`);
}

try {
  await page.goto(`${SITE}/demos/medinova/`, { waitUntil: 'networkidle' });
  const close = page.locator('.v4-pop-close');
  if (await close.isVisible().catch(() => false)) await close.click();
  await page.locator('.mn-product .mn-add').first().click();
  await page.locator('.mn-cart-btn').click();
  await page.getByRole('button', { name: /Continue to checkout/i }).click();
  await page.getByPlaceholder('Demo customer').fill('UI Verify Customer');
  await page.getByPlaceholder('10-digit number').fill('9876500011');
  await page.getByPlaceholder('Flat, street, area').fill('1 Verify Road');
  await page.getByRole('button', { name: /Place demo order/i }).click();
  await page.getByRole('heading', { name: /placed/i }).waitFor();
  await page.waitForTimeout(2500);

  const state = await pool.query(
    `SELECT s.scope, d.state_key, d.value, d.updated_at
       FROM demo_state d JOIN demo_sessions s ON s.id = d.session_id
      WHERE s.scope = 'pharmacy' AND d.state_key = 'orders'
      ORDER BY d.updated_at DESC LIMIT 1`
  );
  const row = state.rows[0];
  const orders = row ? (typeof row.value === 'string' ? JSON.parse(row.value) : row.value) : null;
  const found = Array.isArray(orders) && orders.some((order) => order.customer === 'UI Verify Customer');
  check('browser order persisted in demo_state', Boolean(found), row ? `updated ${row.updated_at}` : 'no row');

  const phone = `9${Date.now().toString().slice(-9)}`;
  await page.goto(`${SITE}/contact/`, { waitUntil: 'networkidle' });
  await page.getByPlaceholder('Your name').fill('UI Verify Contact');
  await page.getByPlaceholder('+91').fill(phone);
  await page.getByRole('button', { name: 'Request Callback' }).click();
  await page.getByText('Request received.').waitFor({ timeout: 20_000 });
  await page.waitForTimeout(500);

  const lead = await pool.query('SELECT id, service, source_page, consent_at FROM leads WHERE phone = $1 ORDER BY id DESC LIMIT 1', [phone]);
  check('contact form saved a real lead', Boolean(lead.rows[0]?.id), lead.rows[0] ? `lead ${lead.rows[0].id}` : 'no row');
  check('lead records consent timestamp', Boolean(lead.rows[0]?.consent_at));

  if (lead.rows[0]) await pool.query('DELETE FROM leads WHERE id = $1', [lead.rows[0].id]);
} catch (error) {
  failed += 1;
  console.error('FAIL browser journey:', error.message);
} finally {
  await browser.close();
  await pool.end();
}

process.exitCode = failed ? 1 : 0;
console.log(failed ? `\n${failed} check(s) failed` : '\nAll browser checks passed');
