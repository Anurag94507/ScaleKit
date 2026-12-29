#!/usr/bin/env node
/**
 * Capture real screenshots of the exported demo routes and write optimized
 * WebP previews for the experience centre. Must run against the built site.
 *
 * Usage: node scripts/capture-screenshots.mjs http://127.0.0.1:4174
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { chromium } from 'playwright';

const base = (process.argv[2] || 'http://127.0.0.1:4174').replace(/\/$/, '');
const outDir = 'public/assets/demos/shots';
fs.mkdirSync(outDir, { recursive: true });

const shots = [
  { slug: 'medinova', ready: '.mn-hero' },
  { slug: 'aurevia', ready: '.av-hero, .av-public-hero, header' },
  { slug: 'restaurants', ready: 'body' },
  { slug: 'gyms', ready: 'body' },
  { slug: 'salons', ready: 'body' },
  { slug: 'real-estate', ready: 'body' },
  { slug: 'ecommerce', ready: 'body' },
  { slug: 'education', ready: 'body' }
];

const browser = await chromium.launch({ channel: 'chrome' });
const desktop = await browser.newContext({ viewport: { width: 1440, height: 960 }, deviceScaleFactor: 1 });
const mobile = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true
});

for (const shot of shots) {
  for (const [label, context] of [
    ['desktop', desktop],
    ['mobile', mobile]
  ]) {
    const page = await context.newPage();
    await page.goto(`${base}/demos/${shot.slug}/`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(900);
    const png = `${outDir}/${shot.slug}-${label}.png`;
    await page.screenshot({ path: png, fullPage: false });
    const raw = await sharp(png).metadata();
    const target = label === 'desktop' ? 1600 : 780;
    if (raw.width > target) {
      const resized = await sharp(png).resize({ width: target }).webp({ quality: 80, effort: 5 }).toBuffer();
      await sharp(resized).toFile(`${outDir}/${shot.slug}-${label}.webp`);
    } else {
      await sharp(png).webp({ quality: 80, effort: 5 }).toFile(`${outDir}/${shot.slug}-${label}.webp`);
    }
    fs.unlinkSync(png);
    console.log(`${shot.slug} ${label} ${raw.width}x${raw.height}`);
    await page.close();
  }
}

await browser.close();
