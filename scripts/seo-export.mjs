import fs from 'node:fs';
import path from 'node:path';

/** Fail the build if the server-rendered tags are missing or conflict.
 * Do not rewrite the Next HTML after export: hydration would restore original tags.
 */
const CANONICAL_ALIASES = new Map([
  ['/work/', '/testimonials/'],
  ['/services/web-development/', '/services/website-development/'],
  ['/services/automation/', '/services/ai-business-automation/']
]);
export const canonicalRoute = route => CANONICAL_ALIASES.get(route) ?? route;
export function validateExportSeo(root, siteUrl, files) {
  const expectedImage = siteUrl + '/images/social/scalekit-share-v53.jpg';
  for (const file of files) {
    const rel = path.relative(root,file).split(path.sep).join('/');
    if (rel === '404.html' || rel.startsWith('404/') || rel.startsWith('_')) continue;
    const route = rel === 'index.html' ? '/' : '/' + rel.replace(/index\.html$/, '');
    const expectedUrl = siteUrl + canonicalRoute(route);
    const html = fs.readFileSync(file,'utf8');
    const head = html.slice(0,html.indexOf('</head>'));
    for (const [pattern, expected, label] of [
      [/<link\b[^>]*rel="canonical"[^>]*href="([^"]+)"/g, expectedUrl, 'canonical'],
      [/<meta\b[^>]*property="og:url"[^>]*content="([^"]+)"/g, expectedUrl, 'og:url'],
      [/<meta\b[^>]*property="og:image"[^>]*content="([^"]+)"/g, expectedImage, 'og:image'],
      [/<meta\b[^>]*name="twitter:image"[^>]*content="([^"]+)"/g, expectedImage, 'twitter:image']
    ]) {
      const matches = [...head.matchAll(pattern)].map(m=>m[1]);
      if(matches.length !== 1 || matches[0] !== expected) throw new Error(`SEO ${rel} ${label}: expected ${expected}, found ${matches.join(', ')}`);
    }
  }
  console.log('[seo] All public HTML routes have one consistent canonical and social image.');
}
