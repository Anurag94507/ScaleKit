import { NextResponse } from 'next/server';
import {
  clearSessionCookie,
  destroyAdminSession,
  getSessionByToken,
  getSessionTokenFromRequest
} from '@/lib/auth/admin';
import { safeEqual } from '@/lib/auth/password';
import { isSameOrigin } from '@/lib/http';
import { logAudit } from '@/lib/audit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: 'Cross-site request blocked.' }, { status: 403 });
  }
  const token = getSessionTokenFromRequest(request);
  const found = token ? await getSessionByToken(token) : null;

  if (found) {
    const csrf = request.headers.get('x-csrf-token') || '';
    if (!csrf || !safeEqual(csrf, found.session.csrfToken)) {
      return NextResponse.json({ error: 'Invalid or missing CSRF token.' }, { status: 403 });
    }
    await destroyAdminSession(token);
    await logAudit({ admin: found.admin, action: 'admin.logout', resource: 'admin_session', request });
  }

  const response = NextResponse.json({ ok: true, message: 'Signed out.' });
  clearSessionCookie(response);
  return response;
}
