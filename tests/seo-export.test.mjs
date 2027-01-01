import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { canonicalRoute, enhanceExportSeo } from '../scripts/seo-export.mjs';

test('known duplicate routes retain canonical target and are excluded from sitemap candidates', () => {
  const routes = ['/work/', '/testimonials/', '/services/web-development/', '/services/website-development/', '/services/automation/', '/services/ai-business-automation/', '/work/laheri-collection/'];
  assert.deepEqual(routes.filter(route => canonicalRoute(route) === route), ['/testimonials/', '/services/website-development/', '/services/ai-business-automation/', '/work/laheri-collection/']);
});
test('export rewrites canonical and social URL consistently on production and preview', () => {
  for (const origin of ['https://scalekit.in','https://preview.example.com']) {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'scalekit-seo-'));
    try {
      const files = ['work/index.html','testimonials/index.html','work/laheri-collection/index.html','404.html'].map(rel => {
        const file = path.join(root,rel);
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, '<html><head><title>Case study</title><meta name="description" content="Project detail"/><link rel="canonical" href="https://old.example/"/><meta property="og:url" content="https://old.example/"/></head><body>Preserve content</body></html>');
        return file;
      });
      enhanceExportSeo(root,origin,files);
      for (const [i,route] of ['/testimonials/','/testimonials/','/work/laheri-collection/'].entries()) {
        const html = fs.readFileSync(files[i],'utf8');
        assert.equal((html.match(/rel="canonical"/g)||[]).length,1);
        assert.ok(html.includes('href="'+origin+route+'"'));
        assert.ok(html.includes('property="og:url" content="'+origin+route+'"'));
        assert.ok(html.includes('<body>Preserve content</body>'));
      }
      assert.ok(fs.readFileSync(files[3],'utf8').includes('https://old.example/'));
    } finally { fs.rmSync(root,{recursive:true,force:true}); }
  }
});
