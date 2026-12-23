import { NextResponse } from 'next/server';

export async function readJsonBody(
  request: Request,
  maxBytes = 20_000
): Promise<
  | { ok: true; body: Record<string, unknown> }
  | { ok: false; response: NextResponse }
> {
  try {
    const raw = await request.text();
    if (raw.length > maxBytes) {
      return {
        ok: false,
        response: NextResponse.json({ error: 'Request too large.' }, { status: 413 })
      };
    }
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {
        ok: false,
        response: NextResponse.json({ error: 'Invalid request body.' }, { status: 400 })
      };
    }
    return { ok: true, body: parsed as Record<string, unknown> };
  } catch {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Invalid request body.' }, { status: 400 })
    };
  }
}

export function jsonError(message: string, status = 400, headers?: Record<string, string>) {
  return NextResponse.json({ error: message }, { status, headers });
}

/** Same-origin check for endpoints that run before an authenticated session exists. */
export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return true; // non-browser clients still need CSRF tokens or JSON content type
  try {
    const originHost = new URL(origin).host;
    const host = request.headers.get('x-forwarded-host') || request.headers.get('host') || new URL(request.url).host;
    return originHost === host;
  } catch {
    return false;
  }
}

export function hasJsonContentType(request: Request): boolean {
  const type = request.headers.get('content-type') || '';
  return type.toLowerCase().includes('application/json');
}

export function escapeHtml(value: unknown) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
