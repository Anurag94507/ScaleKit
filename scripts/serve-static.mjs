#!/usr/bin/env node
/**
 * Minimal static file server for the exported site. Used by the Playwright
 * config and for local review. Handles extension-less routes and directories.
 *
 * Usage: node scripts/serve-static.mjs <dir> <port>
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const root = path.resolve(process.argv[2] || 'cloudflare-preview');
const port = Number(process.argv[3] || 4174);

const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml'
};

function resolveFile(urlPath) {
  const clean = decodeURIComponent(urlPath.split('?')[0]);
  const target = path.join(root, clean);
  const candidates = [target, `${target}.html`, path.join(target, 'index.html')];
  if (clean.endsWith('/')) candidates.unshift(path.join(target, 'index.html'));
  for (const candidate of candidates) {
    try {
      const stat = fs.statSync(candidate);
      if (stat.isFile()) return candidate;
    } catch {
      /* try next */
    }
  }
  return null;
}

http
  .createServer((req, res) => {
    const file = resolveFile(req.url || '/');
    if (!file) {
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(fs.existsSync(path.join(root, '404.html')) ? fs.readFileSync(path.join(root, '404.html')) : 'Not found');
      return;
    }
    const type = types[path.extname(file)] || 'application/octet-stream';
    const compressible = /text|javascript|json|svg|xml/.test(type);
    const acceptsGzip = /gzip/.test(req.headers['accept-encoding'] || '');
    const headers = {
      'Content-Type': type,
      'Cache-Control': file.includes(`${path.sep}_next${path.sep}`) ? 'public, max-age=31536000, immutable' : 'no-cache',
      Vary: 'Accept-Encoding'
    };

    if (compressible && acceptsGzip) {
      res.writeHead(200, { ...headers, 'Content-Encoding': 'gzip' });
      fs.createReadStream(file).pipe(zlib.createGzip({ level: 6 })).pipe(res);
      return;
    }

    res.writeHead(200, headers);
    fs.createReadStream(file).pipe(res);
  })
  .listen(port, '127.0.0.1', () => {
    console.log(`Serving ${root} at http://127.0.0.1:${port}`);
  });
