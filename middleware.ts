import { NextResponse, type NextRequest } from 'next/server';
import { corsHeadersFor, isPublicApi, originAllowed } from '@/lib/cors';

/**
 * CORS and preflight handling for the public API endpoints only.
 * Admin routes are not matched, so they never accept a cross-origin request.
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (!isPublicApi(pathname)) return NextResponse.next();

  const headers = corsHeadersFor(request);

  if (request.method === 'OPTIONS') {
    return new NextResponse(null, { status: 204, headers });
  }

  // Browsers send Origin on cross-origin writes. Reject origins that are not
  // on the allow-list so a random site cannot post briefs to this API.
  if (!originAllowed(request)) {
    return NextResponse.json(
      { error: 'Origin not allowed.' },
      { status: 403, headers: { ...headers, 'Cache-Control': 'no-store' } }
    );
  }

  const response = NextResponse.next();
  for (const [key, value] of Object.entries(headers)) response.headers.set(key, value);
  return response;
}

export const config = {
  matcher: ['/api/inquiry', '/api/chat', '/api/consultations', '/api/health']
};
