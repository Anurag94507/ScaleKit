import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = file => fs.readFileSync(new URL('../' + file, import.meta.url), 'utf8');

test('legacy web development URL permanently redirects to canonical page', () => {
  const redirects = read('static-site/public/_redirects');
  for (const route of ['/services/web-development', '/services/web-development/', '/services/web-development/index.html']) {
    assert.ok(redirects.split('\n').includes(route + ' /services/website-development/ 301'));
  }
  assert.match(read('components/experience/PremiumHero.tsx'), /href="\/services\/website-development\/"/);
});

test('demo count derives from shared published route registry', () => {
  const catalog = read('lib/demo-catalog.ts');
  const slugs = catalog.match(/'[^']+'/g);
  assert.equal(slugs.length, 8);
  assert.match(read('components/experience/PremiumHero.tsx'), /demoSlugs\.length/);
  assert.match(read('static-site/app/demos/page.tsx'), /demoSlugs\.length/);
  assert.match(read('static-site/app/demos/[slug]/page.tsx'), /demoSlugs as slugs/);
});

test('callback stays available by intent and automatic greeting waits 20 seconds', () => {
  const popup = read('components/experience/WelcomePopup.tsx');
  assert.match(popup, /}, 20000\);/);
  assert.match(popup, /sessionStorage/);
  assert.match(popup, /<svg aria-hidden="true"/);
  assert.match(read('components/experience/ConsultLauncher.tsx'), /hidden=\{active \|\| hidden \|\| chatOpen \|\| footerVisible\}/);
});

test('public contact uses the business email and independent WhatsApp label', () => {
  const contact = read('static-site/app/contact/page.tsx');
  assert.doesNotMatch(contact, /ownerEmail|mranurag0007@gmail/);
  assert.match(contact, /<strong>WhatsApp<\/strong>/);
});

test('local and niche pages use canonical routes and static generation', () => {
  for (const section of ['locations', 'solutions']) {
    const route = read('static-site/app/' + section + '/[slug]/page.tsx');
    assert.match(route, /generateStaticParams/);
    assert.match(route, /canonical:/);
    assert.ok(route.includes('/' + section + '/'));
  }
  assert.doesNotMatch(read('static-site/app/page.tsx'), /className="sk-local-coverage"/);
  assert.match(read('static-site/app/page.tsx'), /areaServed:/);
  assert.match(read('static-site/app/locations/page.tsx'), /locationPages\.map/);
  assert.match(read('static-site/app/locations/page.tsx'), /solutionPages\.map/);
  assert.match(read('components/experience/XpFooter.tsx'), /href: '\/locations\/'/);
});
