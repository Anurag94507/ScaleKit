#!/usr/bin/env node
/**
 * Extract the embedded JPEG/PNG photograph from a PDF, then write optimized
 * web images. The PDF holds one photo; this script finds the largest image
 * stream and decodes it with sharp.
 *
 * Usage: node scripts/extract-photo.mjs <input.pdf> <out-basename>
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const input = process.argv[2];
const outBase = process.argv[3] || 'public/images/team/anurag-mishra';
if (!input) {
  console.error('Usage: node scripts/extract-photo.mjs <input.pdf> <out-basename>');
  process.exit(1);
}

const buffer = fs.readFileSync(input);
const candidates = [];

for (const type of ['jpg', 'png']) {
  let start = -1;
  for (let i = 0; i < buffer.length - 4; i += 1) {
    if (type === 'jpg') {
      if (buffer[i] === 0xff && buffer[i + 1] === 0xd8 && buffer[i + 2] === 0xff) start = i;
      if (start >= 0 && buffer[i] === 0xff && buffer[i + 1] === 0xd9) {
        candidates.push({ type, start, end: i + 2, size: i + 2 - start, data: buffer.subarray(start, i + 2) });
        start = -1;
      }
    } else if (buffer[i] === 0x89 && buffer[i + 1] === 0x50 && buffer[i + 2] === 0x4e && buffer[i + 3] === 0x47) {
      start = i;
    }
    if (type === 'png' && start >= 0 && buffer[i] === 0x49 && buffer[i + 1] === 0x45 && buffer[i + 2] === 0x4e && buffer[i + 3] === 0x44) {
      candidates.push({ type, start, end: i + 8, size: i + 8 - start, data: buffer.subarray(start, i + 8) });
      start = -1;
    }
  }
}

candidates.sort((a, b) => b.size - a.size);
const best = candidates[0];
if (!best || best.size < 20000) {
  console.error('No usable embedded image found. Sizes:', candidates.map((c) => c.size).join(', '));
  process.exit(1);
}

fs.mkdirSync(path.dirname(outBase), { recursive: true });
const raw = `${outBase}.source.${best.type}`;
fs.writeFileSync(raw, best.data);

const meta = await sharp(best.data).metadata();
const pipeline = sharp(best.data).rotate();
const out = path.parse(outBase);

await pipeline
  .clone()
  .resize({ width: 1200, height: 1500, fit: 'inside', withoutEnlargement: true })
  .webp({ quality: 86, effort: 5 })
  .toFile(`${out.dir}/${out.name}.webp`);
await pipeline
  .clone()
  .resize({ width: 640, height: 800, fit: 'inside', withoutEnlargement: true })
  .webp({ quality: 82, effort: 5 })
  .toFile(`${out.dir}/${out.name}-640.webp`);
await pipeline
  .clone()
  .resize({ width: 1200, height: 1500, fit: 'inside', withoutEnlargement: true })
  .avif({ quality: 55, effort: 5 })
  .toFile(`${out.dir}/${out.name}.avif`);

fs.unlinkSync(raw);
console.log(JSON.stringify({ source: meta.format, width: meta.width, height: meta.height, best: best.size }, null, 2));
