import { apiUrl } from './api-base';

/**
 * Helpers for a backend on a free host that sleeps when idle (Render free web
 * service). The first request after sleep can take up to a minute.
 */

// Request timeout: long enough for a cold start, short enough to fail cleanly.
export const COLD_START_TIMEOUT_MS = 90_000;

// After this long, show a "waking the server" message so the visitor waits.
export const COLD_START_HINT_MS = 3_500;

let lastWakeAt = 0;

/**
 * Wake the backend early with a tiny health request. Safe to call often: it
 * sends at most one ping per minute and ignores every error.
 */
export function wakeBackend(): void {
  if (typeof window === 'undefined') return;
  const now = Date.now();
  if (now - lastWakeAt < 60_000) return;
  lastWakeAt = now;

  try {
    void fetch(apiUrl('/api/health'), {
      mode: 'no-cors',
      cache: 'no-store',
      credentials: 'omit'
    }).catch(() => {});
  } catch {
    /* A failed wake-up is harmless. The real request still runs. */
  }
}

/** fetch() with a timeout, so a sleeping server cannot hang the button forever. */
export async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs: number = COLD_START_TIMEOUT_MS
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

/** True when a request failed at the network level or hit the timeout. */
export function isColdStartError(error: unknown): boolean {
  if (typeof DOMException !== 'undefined' && error instanceof DOMException) {
    return error.name === 'AbortError' || error.name === 'TimeoutError';
  }
  if (error instanceof Error) {
    return error.name === 'AbortError' || error.name === 'TimeoutError' || error.name === 'TypeError';
  }
  return true;
}
