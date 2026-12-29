#!/usr/bin/env node
/**
 * Capture review screenshots from the built site with Playwright.
 * Usage: node scripts/capture-qa.mjs http://127.0.0.1:4174
 * Output: screenshots/v4/
 */
import fs from 'node:fs';
import { chromium } from 'playwright';

const base = (process.argv[2] || 'http://127.0.0.1:4174').replace(/\/$/, '');
const out = 'screenshots/v4';
fs.mkdirSync(out, { recursive: true });

const browser = await chromium.launch({ channel: 'chrome' });
const errors = [];
const consoleProblems = [];

async function context(width, height, mobile = false) {
  const ctx = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: mobile ? 2 : 1,
    isMobile: mobile,
    hasTouch: mobile
  });
  ctx.on('page', (page) => {
    page.on('pageerror', (error) => errors.push(`${page.url()} :: ${error.message}`));
    page.on('console', (message) => {
      if (message.type() === 'error') consoleProblems.push(`${page.url()} :: ${message.text()}`);
    });
  });
  return ctx;
}

const desktop = await context(1440, 1000);
const mobile = await context(390, 844, true);

const pages = [
  { name: 'home-desktop', path: '/', ctx: desktop, height: 1000 },
  { name: 'home-full', path: '/', ctx: desktop, full: true },
  { name: 'team', path: '/#team', ctx: desktop, selector: '#team' },
  { name: 'work', path: '/#work', ctx: desktop, selector: '#work' },
  { name: 'process', path: '/#process', ctx: desktop, selector: '#process' },
  { name: 'estimator', path: '/#estimate', ctx: desktop, selector: '#estimate' },
  { name: 'demo-explorer', path: '/#demos', ctx: desktop, selector: '#demos' },
  { name: 'about', path: '/about/', ctx: desktop },
  { name: 'demos-centre', path: '/demos/', ctx: desktop },
  { name: 'medinova', path: '/demos/medinova/', ctx: desktop },
  { name: 'aurevia', path: '/demos/aurevia/', ctx: desktop },
  { name: 'gyms', path: '/demos/gyms/', ctx: desktop },
  { name: 'salons', path: '/demos/salons/', ctx: desktop },
  { name: 'real-estate', path: '/demos/real-estate/', ctx: desktop },
  { name: 'ecommerce', path: '/demos/ecommerce/', ctx: desktop },
  { name: 'restaurant', path: '/demos/restaurants/', ctx: desktop },
  { name: 'home-mobile', path: '/', ctx: mobile }
];

for (const item of pages) {
  const page = await item.ctx.newPage();
  const response = await page.goto(`${base}${item.path}`, { waitUntil: 'networkidle' });
  if (!response || !response.ok()) console.log(`ROUTE WARN ${item.name} ${response?.status()}`);
  await page.waitForTimeout(700);
  if (item.name !== 'welcome-popup') {
    const close = page.locator('.v4-pop-close');
    if (await close.isVisible().catch(() => false)) {
      await close.click();
      await page.waitForTimeout(300);
    }
  }
  if (item.selector) {
    const target = page.locator(item.selector).first();
    await target.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
  }
  await page.screenshot({ path: `${out}/${item.name}.png`, fullPage: Boolean(item.full) });
  console.log(`${item.name} done`);
  await page.close();
}

// Welcome popup on a fresh session.
const popupContext = await context(1440, 1000);
const popupPage = await popupContext.newPage();
await popupPage.goto(`${base}/`, { waitUntil: 'networkidle' });
await popupPage.waitForSelector('.v4-pop-dialog', { timeout: 13000 }).catch(() => null);
await popupPage.waitForTimeout(450);
await popupPage.screenshot({ path: `${out}/welcome-popup.png` });
console.log('welcome popup done');

const mobilePopup = await context(390, 844, true);
const mobilePopupPage = await mobilePopup.newPage();
await mobilePopupPage.goto(`${base}/`, { waitUntil: 'networkidle' });
await mobilePopupPage.waitForSelector('.v4-pop-dialog', { timeout: 13000 }).catch(() => null);
await mobilePopupPage.waitForTimeout(450);
await mobilePopupPage.screenshot({ path: `${out}/welcome-popup-mobile.png` });
console.log('welcome popup mobile done');

console.log('\nPAGE ERRORS:', errors.length ? JSON.stringify(errors, null, 2) : 'none');
console.log('CONSOLE ERRORS:', consoleProblems.length ? JSON.stringify(consoleProblems.slice(0, 20), null, 2) : 'none');

await browser.close();
