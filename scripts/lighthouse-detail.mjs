#!/usr/bin/env node
/** Print LCP/CLS diagnostics and biggest transfer items from a Lighthouse report. */
import fs from 'node:fs';

const file = process.argv[2];
const r = JSON.parse(fs.readFileSync(file, 'utf8'));
const lcp = r.audits['largest-contentful-paint-element']?.details?.items?.[0]?.items?.[0];
const shifts = r.audits['layout-shift-elements']?.details?.items || [];
const requests = r.audits['network-requests']?.details?.items || [];
const unused = r.audits['unused-javascript']?.details?.items || [];

console.log('LCP element:', JSON.stringify(lcp, null, 2));
console.log('Shift sources:', JSON.stringify(shifts.slice(0, 4).map((s) => ({ selector: s.node?.selector, score: s.score })), null, 2));
console.log(
  'Largest transfers:',
  requests
    .filter((item) => item.transferSize)
    .sort((a, b) => b.transferSize - a.transferSize)
    .slice(0, 12)
    .map((item) => `${Math.round(item.transferSize / 1024)}kB ${item.url.split('/').slice(-2).join('/')}`)
);
console.log('Unused JS:', unused.slice(0, 6).map((item) => `${item.url?.split('/').slice(-2).join('/')} ${Math.round(item.wastedBytes / 1024)}kB`));
