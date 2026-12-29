#!/usr/bin/env node
/**
 * End-to-end check of the consultation form against the local Next server and
 * its SQLite database. Start the server first: npm run dev
 * Usage: node scripts/test-consultation.mjs [base-url]
 */
import path from 'node:path';
import Database from 'better-sqlite3';
import { chromium } from 'playwright';

const base = (process.argv[2] || 'http://127.0.0.1:3000').replace(/\/$/, '');
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const problems = [];
page.on('pageerror', (error) => problems.push(error.message));

await page.goto(`${base}/`, { waitUntil: 'networkidle' });
const dialog = page.getByRole('dialog', { name: /Hi, I'm Anurag/i });
await dialog.waitFor({ state: 'visible', timeout: 20_000 });

const stamp = Date.now().toString().slice(-6);
const name = `Demo Test ${stamp}`;
const phone = `90000${stamp}`;

await dialog.getByPlaceholder('Your name').fill(name);
await dialog.getByPlaceholder('+91').fill(phone);
await dialog.getByLabel('Service needed *').selectOption({ label: 'Website Development' });
await dialog.getByRole('checkbox').check();
await dialog.getByRole('button', { name: 'Request a Free Consultation' }).click();

const success = dialog.getByRole('heading', { name: /Request received/i });
try {
  await success.waitFor({ state: 'visible', timeout: 20_000 });
} catch (error) {
  console.error('FORM STATE:', await dialog.innerText());
  throw error;
}
console.log(`FORM: success shown for ${name}`);

await page.screenshot({ path: 'screenshots/v4/consultation-success.png' });
await browser.close();

const db = new Database(path.join(process.cwd(), 'data', 'scalekit.db'), { readonly: true });
const lead = db
  .prepare("SELECT id, name, phone, service, source, status, created_at FROM leads WHERE phone = ? ORDER BY id DESC LIMIT 1")
  .get(phone.replace(/[^\d+]/g, ''));
console.log('DB ROW:', JSON.stringify(lead));
console.log('PAGE ERRORS:', problems.length ? problems : 'none');

if (!lead || lead.name !== name || lead.source !== 'consultation') {
  console.error('FAIL: the lead was not stored in the local database.');
  process.exit(1);
}
console.log('PASS: consultation stored in the private leads table.');
