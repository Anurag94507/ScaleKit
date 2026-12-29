#!/usr/bin/env node
/** Print request timing and priority from a Lighthouse JSON report. */
import fs from 'node:fs';

const r = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const items = (r.audits['network-requests']?.details?.items || [])
  .filter((item) => item.transferSize > 0)
  .sort((a, b) => b.networkEndTime - a.networkEndTime)
  .slice(0, 30);
for (const item of items) {
  console.log(
    `${String(Math.round(item.networkRequestTime)).padStart(5)}→${String(Math.round(item.networkEndTime)).padStart(5)}ms ` +
      `${String(Math.round(item.transferSize / 1024)).padStart(4)}kB ${item.resourceType} ` +
      `${item.url.replace(/^https?:\/\/[^/]+/, '').slice(0, 80)}`
  );
}
