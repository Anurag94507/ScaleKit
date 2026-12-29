#!/usr/bin/env node
/** Record LCP entries and font timing under Lighthouse-like throttling. */
import { chromium } from 'playwright';

const browser = await chromium.launch({ channel: 'chrome' });
const context = await browser.newContext({ viewport: { width: 412, height: 823 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const page = await context.newPage();
const cdp = await context.newCDPSession(page);
await cdp.send('Network.enable');
await cdp.send('Network.emulateNetworkConditions', {
  offline: false,
  latency: 150,
  downloadThroughput: (1.6 * 1024 * 1024) / 8,
  uploadThroughput: (750 * 1024) / 8
});
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });

await page.addInitScript(() => {
  window.__lcp = [];
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      window.__lcp.push({
        time: Math.round(entry.startTime),
        size: entry.size,
        tag: entry.element?.tagName,
        cls: entry.element?.className,
        text: entry.element?.textContent?.slice(0, 50)
      });
    }
  }).observe({ type: 'largest-contentful-paint', buffered: true });
  window.__fcp = [];
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) window.__fcp.push(Math.round(entry.startTime));
  }).observe({ type: 'paint', buffered: true });
});

const t0 = Date.now();
await page.goto('http://127.0.0.1:4174/', { waitUntil: 'load' });
const loadAt = Date.now() - t0;
await page.waitForTimeout(5000);
const data = await page.evaluate(() => ({
  lcp: window.__lcp,
  fcp: window.__fcp,
  fonts: [...document.fonts].map((font) => ({ family: font.family, weight: font.weight, status: font.status }))
}));
console.log(JSON.stringify({ loadAt, ...data }, null, 2));
await browser.close();
