#!/usr/bin/env node
/**
 * Create lighter WebP variants for large below-the-fold photographs.
 * The originals stay in place for other pages and downloads.
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const jobs = [
  { from: 'public/assets/work/office.jpg', to: 'public/assets/work/office-900.webp', width: 900 },
  { from: 'public/assets/work/hotel.jpg', to: 'public/assets/work/hotel-900.webp', width: 900 },
  { from: 'public/assets/work/dash.jpg', to: 'public/assets/work/dash-900.webp', width: 900 },
  { from: 'public/assets/work/aura.jpg', to: 'public/assets/work/aura-900.webp', width: 900 },
  { from: 'public/assets/work/orbit.jpg', to: 'public/assets/work/orbit-900.webp', width: 900 },
  { from: 'public/assets/work/casa.jpg', to: 'public/assets/work/casa-900.webp', width: 900 },
  { from: 'public/assets/work/restaurant.jpg', to: 'public/assets/work/restaurant-900.webp', width: 900 },
  { from: 'public/assets/demos/shots/aurevia-mobile.webp', to: 'public/assets/demos/shots/aurevia-mobile-360.webp', width: 360 },
  { from: 'public/images/team/anurag-mishra.webp', to: 'public/images/team/anurag-mishra-96.webp', width: 96 }
];

for (const job of jobs) {
  if (!fs.existsSync(job.from)) {
    console.log(`skip ${job.from}`);
    continue;
  }
  const info = await sharp(job.from)
    .resize({ width: job.width, withoutEnlargement: true })
    .webp({ quality: 72, effort: 5 })
    .toFile(job.to);
  console.log(`${path.basename(job.to)} ${Math.round(info.size / 1024)}kB`);
}
