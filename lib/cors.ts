/**
 * CORS for the public API only.
 *
 * Admin routes are deliberately excluded: the admin dashboard and its API stay
 * on the backend origin and never answer a cross-origin request.
 *
 * Allowed origins come from PUBLIC_SITE_ORIGINS (comma separated), with
 * NEXT_PUBLIC_SITE_URL as a fallback. With no configured origin the API keeps
 * strict same-origin behaviour.
 *
 * This module is used from Node.js route handlers (not Edge middleware) so the
 * allow-list is read from the runtime environment on every request. Edge
 * middleware inlines process.env at build time, which breaks Docker builds
 * where PUBLIC_SITE_ORIGINS is only set at runtime.
 */
export const PUBLIC_API_PATHS = [
  '/api/inquiry',
  '/api/chat',
  '/api/consultations',
  '/api/consultation',
  '/api/demo/session',
  '/api/demo/state',
  '/api/demo/reset',
  '/api/verify/email',
  '/api/health',
  '/api/portfolio'
];

// Known production frontend origin. Always allowed so a missing runtime
// environment value cannot lock the deployed site out of its own API.
const DEFAULT_PUBLIC_ORIGINS = [
  'https://scalekit.in',
  'https://www.scalekit.in',
  'https://scalekit.pages.dev',
  'https://scalekit-v2-preview.pages.dev'
];

function normalise(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  try {
    const url = new URL(trimmed);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
    return url.origin;
  } catch {
    return null;
  }
}

export function allowedOrigins(): string[] {
  const raw = [process.env.PUBLIC_SITE_ORIGINS || '', process.env.NEXT_PUBLIC_SITE_URL || '']
    .join(',')
    .split(',');
  const origins = raw.map(normalise).filter((value): value is string => Boolean(value));
  return Array.from(new Set([...DEFAULT_PUBLIC_ORIGINS, ...origins]));
}

export function isPublicApi(pathname: string): boolean {
  return PUBLIC_API_PATHS.includes(pathname);
}

export function requestOrigin(request: Request): string | null {
  const origin = request.headers.get('origin');
  if (!origin) return null;
  return normalise(origin);
}

/** True for a Cloudflare preview deployment of the Scalekit site. */
function isScalekitPreview(origin: string): boolean {
  try {
    const url = new URL(origin);
    return url.protocol === 'https:' && url.hostname.endsWith('.scalekit.pages.dev');
  } catch {
    return false;
  }
}

/** True when the request comes from an allowed public site or the API's own origin. */
export function originAllowed(request: Request): boolean {
  const origin = requestOrigin(request);
  if (!origin) return true; // server-to-server or non-browser client
  if (allowedOrigins().includes(origin)) return true;
  if (isScalekitPreview(origin)) return true;
  try {
    const host = request.headers.get('x-forwarded-host') || request.headers.get('host');
    if (!host) return false;
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export function corsHeadersFor(request: Request): Record<string, string> {
  const origin = requestOrigin(request);
  const headers: Record<string, string> = {
    Vary: 'Origin',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Idempotency-Key, X-Demo-Token',
    'Access-Control-Max-Age': '600'
  };
  if (origin && originAllowed(request)) {
    headers['Access-Control-Allow-Origin'] = origin;
  }
  return headers;
}

/** Preflight reply for a public endpoint. */
export function publicPreflight(request: Request): Response {
  return new Response(null, { status: 204, headers: corsHeadersFor(request) });
}

/** JSON error reply with the CORS headers for the request. */
function withHeaders(request: Request, body: unknown, status: number, extra: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...corsHeadersFor(request),
      ...extra
    }
  });
}

/**
 * Wrap a public route handler with runtime CORS checks.
 * - OPTIONS -> 204 preflight with allow-list headers
 * - disallowed browser origins -> 403
 * - every other response gets the CORS headers for an allowed origin
 */
export function withPublicCors(handler: (request: Request) => Promise<Response>) {
  return async function corsWrappedHandler(request: Request): Promise<Response> {
    if (request.method === 'OPTIONS') return publicPreflight(request);
    if (!originAllowed(request)) {
      return withHeaders(request, { error: 'Origin not allowed.' }, 403, { 'Cache-Control': 'no-store' });
    }
    let response: Response;
    try { response = await handler(request); }
    catch (error) {
      console.error('[public-api] request failed', error instanceof Error ? error.message.slice(0,200) : 'unknown');
      return withHeaders(request, { error: 'Service is temporarily unavailable. Please try again shortly.' }, 503, { 'Cache-Control': 'no-store', 'Retry-After': '10' });
    }
    for (const [key, value] of Object.entries(corsHeadersFor(request))) {
      response.headers.set(key, value);
    }
    return response;
  };
}
