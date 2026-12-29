#!/usr/bin/env node
import { chromium } from 'playwright';
import fs from 'node:fs';

const SITE = 'http://127.0.0.1:4175';
const OUT = 'screenshots/v41';
fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });

async function shot(name, path, viewport = { width: 1440, height: 900 }, fullPage = false) {
  const page = await browser.newPage({ viewport });
  await page.goto(`${SITE}${path}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${OUT}/${name}.png`, fullPage });
  await page.close();
  console.log('saved', name);
}

await shot('home-desktop', '/');
await shot('home-mobile', '/', { width: 390, height: 844 });
await shot('contact', '/contact/');
await shot('planner', '/project-planner/');
await shot('services-branding', '/services/branding/');
await shot('demos-labs', '/demos/');
await shot('demo-medinova-panel', '/demos/medinova/');

// Popup
{
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(`${SITE}/`, { waitUntil: 'networkidle' });
  const dialog = page.getByRole('dialog', { name: /Hi, I'm Anurag/i });
  await dialog.waitFor({ timeout: 20_000 });
  await page.screenshot({ path: `${OUT}/popup-mobile.png` });
  await page.close();
  console.log('saved popup-mobile');
}

// Journey videos
for (const [name, viewport, path] of [
  ['journey-desktop', { width: 1440, height: 900 }, '/demos/medinova/'],
  ['journey-mobile', { width: 390, height: 844 }, '/demos/aurevia/']
]) {
  const context = await browser.newContext({ viewport, recordVideo: { dir: OUT, size: viewport } });
  const page = await context.newPage();
  await page.goto(`${SITE}${path}`, { waitUntil: 'networkidle' });
  await page.mouse.wheel(0, 700);
  await page.waitForTimeout(1200);
  await page.mouse.wheel(0, 900);
  await page.waitForTimeout(1200);
  await page.mouse.wheel(0, 900);
  await page.waitForTimeout(1500);
  await context.close();
  const video = await page.video()?.path();
  console.log('video', name, video);
}

await browser.close();
