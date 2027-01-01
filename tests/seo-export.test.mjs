import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { canonicalRoute, validateExportSeo } from '../scripts/seo-export.mjs';

test('known duplicates are excluded from sitemap candidates', () => {
  const routes = ['/work/', '/testimonials/', '/services/web-development/', '/services/website-development/', '/services/automation/', '/services/ai-business-automation/'];
  assert.deepEqual(routes.filter(route => canonicalRoute(route) === route), ['/testimonials/', '/services/website-development/', '/services/ai-business-automation/']);
});
test('source canonical and social metadata agree without HTML mutation', () => {
  for (const origin of ['https://scalekit.in','https://preview.example.com']) {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'scalekit-seo-'));
    try {
      const file=path.join(root,'work','index.html');
      fs.mkdirSync(path.dirname(file),{recursive:true});
      const image=origin+'/images/social/scalekit-share-v53.jpg';
      const canonical=origin+'/testimonials/';
      const html='<html><head><link rel="canonical" href="'+canonical+'"/><meta property="og:url" content="'+canonical+'"/><meta property="og:image" content="'+image+'"/><meta name="twitter:image" content="'+image+'"/></head><body>Preserve content</body></html>';
      fs.writeFileSync(file,html);
      validateExportSeo(root,origin,[file]);
      assert.equal(fs.readFileSync(file,'utf8'),html);
      fs.writeFileSync(file,html.replace(canonical,origin+'/work/'));
      assert.throws(()=>validateExportSeo(root,origin,[file]),/canonical/);
    } finally { fs.rmSync(root,{recursive:true,force:true}); }
  }
});
