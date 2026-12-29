#!/usr/bin/env node
/**
 * Print the scores and core metrics from Lighthouse JSON reports.
 * Usage: node scripts/lighthouse-report.mjs <report.json ...>
 */
import fs from 'node:fs';
import path from 'node:path';

for (const file of process.argv.slice(2)) {
  const report = JSON.parse(fs.readFileSync(file, 'utf8'));
  const audit = report.audits;
  console.log(
    JSON.stringify(
      {
        report: path.basename(file),
        url: report.finalDisplayedUrl,
        formFactor: report.configSettings.formFactor,
        performance: Math.round(report.categories.performance.score * 100),
        accessibility: Math.round(report.categories.accessibility.score * 100),
        bestPractices: Math.round(report.categories['best-practices'].score * 100),
        seo: Math.round(report.categories.seo.score * 100),
        FCP: audit['first-contentful-paint'].displayValue,
        LCP: audit['largest-contentful-paint'].displayValue,
        LCPms: audit['largest-contentful-paint'].numericValue,
        TBT: audit['total-blocking-time'].displayValue,
        CLS: audit['cumulative-layout-shift'].displayValue,
        speedIndex: audit['speed-index'].displayValue
      },
      null,
      2
    )
  );
}
