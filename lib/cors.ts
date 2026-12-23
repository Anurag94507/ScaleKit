/**
 * CORS for the public API only.
 *
 * Admin routes are deliberately excluded: the admin dashboard and its API stay
 * on the backend origin and never answer a cross-origin request.
 *
 * Allowed origins come from PUBLIC_SITE_ORIGINS (comma separated), with
 * NEXT_PUBLIC_SITE_URL as a fallback. With no configured origin the API keeps
 * strict same-origin behaviour.
 */
export const PUBLIC_API_PATHS = ['/api/inquiry', '/api/chat', '/api/consultations', '/api/health'];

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
  return Array.from(new Set(origins));
}

export function isPublicApi(pathname: string): boolean {
  return PUBLIC_API_PATHS.includes(pathname);
}

export function requestOrigin(request: Request): string | null {
  const origin = request.headers.get('origin');
  if (!origin) return null;
  return normalise(origin);
}

/** True when the request comes from an allowed public site or the API's own origin. */
export function originAllowed(request: Request): boolean {
  const origin = requestOrigin(request);
  if (!origin) return true; // server-to-server or non-browser client
  if (allowedOrigins().includes(origin)) return true;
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
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Idempotency-Key',
    'Access-Control-Max-Age': '600'
  };
  if (origin && allowedOrigins().includes(origin)) {
    headers['Access-Control-Allow-Origin'] = origin;
  }
  return headers;
}
