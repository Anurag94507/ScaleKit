#!/usr/bin/env node
/**
 * Build the ScaleKit 2.0 preview into its own folder and ZIP.
 * Production keeps cloudflare-deploy/ and scalekit-cloudflare.zip untouched.
 *
 * Usage: npm run build:preview
 * Optional: PREVIEW_SITE_URL, NEXT_PUBLIC_API_BASE_URL
 */
import { spawnSync } from 'node:child_process';
import path from 'node:path';

const root = process.cwd();
const siteUrl = (process.env.PREVIEW_SITE_URL || 'https://scalekit-v2.pages.dev').replace(/\/+$/, '');
const apiBase = (process.env.NEXT_PUBLIC_API_BASE_URL || 'https://scalekit-api-t8hc.onrender.com').replace(/\/+$/, '');

const env = {
  ...process.env,
  CF_OUT_DIR: 'cloudflare-preview',
  CF_ZIP_NAME: 'scalekit-cloudflare-preview.zip',
  SITE_URL: siteUrl,
  NEXT_PUBLIC_SITE_URL: siteUrl,
  NEXT_PUBLIC_API_BASE_URL: apiBase
};

const result = spawnSync(process.execPath, [path.join(root, 'scripts', 'build-cloudflare.mjs')], {
  cwd: root,
  env,
  stdio: 'inherit'
});

process.exit(result.status ?? 1);
