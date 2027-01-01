#!/usr/bin/env node
/**
 * Build the public, static Scalekit frontend for Cloudflare Pages.
 *
 * The full-stack Next.js app (API routes, admin CRM, database) is not touched.
 * This script builds a separate Next.js project in static-site/ that reuses the
 * same components, then packages the export into cloudflare-deploy/.
 *
 * Usage:
 *   NEXT_PUBLIC_API_BASE_URL=https://api.example.com node scripts/build-cloudflare.mjs
 *
 * Optional environment:
 *   SITE_URL (default https://scalekit.in)
 *   NEXT_PUBLIC_CONTACT_EMAIL
 *   NEXT_PUBLIC_WHATSAPP_NUMBER
 */
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { validateExportSeo, canonicalRoute } from './seo-export.mjs';

const require = createRequire(import.meta.url);
const root = process.cwd();
const staticDir = path.join(root, 'static-site');
const exportDir = path.join(staticDir, 'out');
const deployDir = path.resolve(root, process.env.CF_OUT_DIR || 'cloudflare-deploy');
const zipPath = path.resolve(root, process.env.CF_ZIP_NAME || 'scalekit-cloudflare.zip');

const siteUrl = (process.env.SITE_URL || 'https://scalekit.in').replace(/\/+$/, '');
// The exported metadata, JSON-LD and XML must use the same origin.
process.env.NEXT_PUBLIC_SITE_URL = siteUrl;
const apiBase = (process.env.NEXT_PUBLIC_API_BASE_URL || '').replace(/\/+$/, '');

if (!apiBase) {
  console.warn('[build] WARNING: NEXT_PUBLIC_API_BASE_URL is empty.');
  console.warn('[build] The static site will post the brief and chat to its own origin and fail.');
  console.warn('[build] Set it to the backend origin before you deploy.');
}

function fail(message) {
  console.error(`[build] ${message}`);
  process.exit(1);
}

function run(command, args) {
  const result = spawnSync(command, args, { stdio: 'inherit', cwd: root, env: process.env });
  if (result.status !== 0) fail(`${command} ${args.join(' ')} failed with exit code ${result.status}`);
}

function walk(dir, list = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, list);
    else list.push(full);
  }
  return list;
}

fs.rmSync(path.join(staticDir, '.next'), { recursive: true, force: true });
fs.rmSync(exportDir, { recursive: true, force: true });
fs.rmSync(deployDir, { recursive: true, force: true });

console.log(`[build] Static export for ${siteUrl}`);
console.log(`[build] API base: ${apiBase || '(same origin)'}`);

run(process.execPath, [
  require.resolve('next/dist/bin/next'),
  'build',
  'static-site'
]);

if (!fs.existsSync(path.join(exportDir, 'index.html'))) fail('Static export produced no index.html');

fs.cpSync(exportDir, deployDir, { recursive: true });

// Cloudflare Pages does not use Apache configuration.
fs.rmSync(path.join(deployDir, '.htaccess'), { force: true });

// Public assets and the favicon come from the main project.
for (const item of ['assets', 'fonts', 'images', 'icon.svg', 'favicon.ico']) {
  const from = path.join(root, 'public', item);
  if (fs.existsSync(from)) {
    fs.cpSync(from, path.join(deployDir, item), { recursive: true });
  }
}

// Lock the runtime backend address to the build value. This file is read at
// page load, so the contact form and chat always reach the right backend.
fs.writeFileSync(
  path.join(deployDir, 'runtime-config.js'),
  `// Scalekit static site — backend API address (written at build time).\n// Replace it or rebuild with NEXT_PUBLIC_API_BASE_URL to change the backend.\nwindow.__SCALEKIT_API_BASE__ = ${JSON.stringify(apiBase)};\n`,
  'utf8'
);

fs.writeFileSync(
  path.join(deployDir, 'robots.txt'),
  `User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /admin/\n\nUser-agent: OAI-SearchBot\nAllow: /\nDisallow: /api/\nDisallow: /admin/\n\nSitemap: ${siteUrl}/sitemap.xml\n`,
  'utf8'
);

// Sitemap is generated from the exported HTML so new service and industry
// pages can never be forgotten. Utility pages are excluded.
const sitemapFiles = walk(deployDir).filter((file) => file.endsWith('.html'));
validateExportSeo(deployDir, siteUrl, sitemapFiles);
const sitemapUrls = sitemapFiles
  .map((file) => {
    const relative = path.relative(deployDir, file).split(path.sep).join('/');
    if (relative === '404.html' || relative.startsWith('404/') || relative.startsWith('_')) return null;
    if (relative === 'index.html') return '/';
    if (relative.endsWith('/index.html')) return `/${relative.slice(0, -'index.html'.length)}`;
    return `/${relative}`;
  })
  .filter((route) => route && canonicalRoute(route) === route)
  .sort((a, b) => (a === '/' ? -1 : b === '/' ? 1 : a.localeCompare(b)));
const today = new Date().toISOString().slice(0, 10);
const sitemapEntries = sitemapUrls
  .map((url) => {
    const priority = url === '/' ? '1.0' : url === '/privacy/' ? '0.3' : '0.8';
    const changefreq = url === '/' || url.startsWith('/services') || url.startsWith('/industries') ? 'monthly' : 'yearly';
    return `  <url>\n    <loc>${siteUrl}${url}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
  })
  .join('\n');
fs.writeFileSync(
  path.join(deployDir, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapEntries}\n</urlset>\n`,
  'utf8'
);

// Deployment check: required files, no secrets, host limits.
const required = [
  'index.html',
  '404.html',
  'robots.txt',
  'sitemap.xml',
  '_headers',
  '_redirects',
  'runtime-config.js',
  'privacy/index.html'
];
const missing = required.filter((file) => !fs.existsSync(path.join(deployDir, file)));
if (missing.length) fail(`Missing deployment files: ${missing.join(', ')}`);

const files = walk(deployDir);
const PRIVATE_TOP_LEVEL = new Set(['node_modules', 'lib', 'components', 'scripts', 'supabase', 'app', 'data', '.git']);
const forbidden = files.filter((file) => {
  const relative = path.relative(deployDir, file).split(path.sep).join('/');
  const top = relative.split('/')[0];
  if (PRIVATE_TOP_LEVEL.has(top)) return true;
  if (/^\.env/.test(top)) return true;
  if (top === '.htaccess' || top === '.gitignore') return true;
  return /\.(db|sqlite|sqlite3|sql|log|map)$/i.test(relative);
});
if (forbidden.length) fail(`Private files found in the deployment: ${forbidden.slice(0, 5).join(', ')}`);

// Cloudflare Pages checks the headers file in the output root.
const headersFile = fs.readFileSync(path.join(deployDir, '_headers'), 'utf8');
for (const name of ['X-Content-Type-Options', 'X-Frame-Options', 'Referrer-Policy', 'Permissions-Policy', 'Content-Security-Policy']) {
  if (!headersFile.includes(name)) fail(`_headers is missing ${name}`);
}

const sizes = files.map((file) => ({ file: path.relative(deployDir, file), bytes: fs.statSync(file).size }));
const totalBytes = sizes.reduce((sum, item) => sum + item.bytes, 0);
const largest = sizes.sort((a, b) => b.bytes - a.bytes)[0];
const LIMIT_PER_FILE = 25 * 1024 * 1024; // Cloudflare Pages: 25 MB per file
if (largest.bytes > LIMIT_PER_FILE) fail(`A file is larger than 25 MB: ${largest.file}`);

// Zip for upload.
fs.rmSync(zipPath, { force: true });

let zipped = false;
const hasZip = spawnSync('zip', ['-v'], { stdio: 'ignore' }).status === 0;
if (hasZip) {
  const zip = spawnSync('zip', ['-rq', zipPath, '.'], { cwd: deployDir, stdio: 'inherit' });
  zipped = zip.status === 0;
}
if (!zipped && process.platform === 'win32') {
  const ps = spawnSync(
    'powershell.exe',
    [
      '-NoProfile',
      '-Command',
      `Compress-Archive -Path '${deployDir}\\*' -DestinationPath '${zipPath}' -Force`
    ],
    { stdio: 'inherit' }
  );
  zipped = ps.status === 0;
}

let zipInfo = null;
if (zipped && fs.existsSync(zipPath)) {
  const buffer = fs.readFileSync(zipPath);
  zipInfo = {
    path: path.basename(zipPath),
    megabytes: Number((buffer.length / 1024 / 1024).toFixed(2)),
    sha256: crypto.createHash('sha256').update(buffer).digest('hex')
  };
} else {
  console.warn('[build] Could not create the ZIP. Deploy the cloudflare-deploy folder instead.');
}

console.log(
  JSON.stringify(
    {
      deployDir: path.relative(root, deployDir),
      siteUrl,
      apiBase: apiBase || null,
      files: files.length,
      megabytes: Number((totalBytes / 1024 / 1024).toFixed(2)),
      largestFile: { name: largest.file, kilobytes: Math.round(largest.bytes / 1024) },
      zip: zipInfo
    },
    null,
    2
  )
);
