/**
 * Public API origin for the browser.
 *
 * Two ways to set it:
 * 1. NEXT_PUBLIC_API_BASE_URL at build time (full-stack deployment, dev).
 * 2. window.__SCALEKIT_API_BASE__ from /runtime-config.js on the static host,
 *    so the backend URL can be set or changed without a rebuild.
 *
 * An empty value keeps same-origin behaviour.
 */
const buildTimeBase = (process.env.NEXT_PUBLIC_API_BASE_URL || '').trim().replace(/\/+$/, '');

declare global {
  interface Window {
    __SCALEKIT_API_BASE__?: string;
  }
}

export function apiBaseUrl(): string {
  if (typeof window !== 'undefined') {
    const runtime = typeof window.__SCALEKIT_API_BASE__ === 'string' ? window.__SCALEKIT_API_BASE__ : '';
    const clean = runtime.trim().replace(/\/+$/, '');
    if (clean) return clean;
  }
  return buildTimeBase;
}

export function apiUrl(path: string): string {
  const base = apiBaseUrl();
  if (!base) return path;
  return `${base}${path.startsWith('/') ? path : `/${path}`}`;
}
