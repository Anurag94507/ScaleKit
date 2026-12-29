import fs from 'node:fs';
import path from 'node:path';

const dir = 'screenshots/lighthouse';
const files = fs.readdirSync(dir).filter((file) => file.startsWith('v41-') && file.endsWith('.json')).sort();

for (const file of files) {
  const report = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
  const score = (id) => Math.round((report.categories[id]?.score ?? 0) * 100);
  const value = (id) => report.audits[id]?.numericValue ?? 0;
  const details = report.audits['network-requests']?.details?.items ?? [];
  const initialJs = details
    .filter((item) => item.url?.includes('/_next/static/') && item.url?.endsWith('.js') && item.transferSize)
    .reduce((sum, item) => sum + item.transferSize, 0);
  console.log(
    [
      file.replace('.json', ''),
      `perf ${score('performance')}`,
      `a11y ${score('accessibility')}`,
      `bp ${score('best-practices')}`,
      `seo ${score('seo')}`,
      `LCP ${(value('largest-contentful-paint') / 1000).toFixed(2)}s`,
      `TBT ${Math.round(value('total-blocking-time'))}ms`,
      `CLS ${(report.audits['cumulative-layout-shift']?.numericValue ?? 0).toFixed(3)}`,
      `FCP ${(value('first-contentful-paint') / 1000).toFixed(2)}s`,
      `SI ${(value('speed-index') / 1000).toFixed(2)}s`,
      `JS ${Math.round(initialJs / 1024)}KB`,
      `total ${Math.round(details.reduce((sum, item) => sum + (item.transferSize || 0), 0) / 1024)}KB`
    ].join(' | ')
  );
}
