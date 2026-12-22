import { NextResponse } from 'next/server';
import { destroyAdminSession, ADMIN_SESSION_COOKIE } from '@/lib/admin-auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const cookieHeader = request.headers.get('cookie') || '';
  const match = cookieHeader.match(new RegExp(`${ADMIN_SESSION_COOKIE}=([^;]+)`));
  const sessionId = match ? match[1] : '';

  if (sessionId) {
    destroyAdminSession(sessionId);
  }

  const response = NextResponse.json({ ok: true, message: 'Logged out.' });
  response.cookies.set(ADMIN_SESSION_COOKIE, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 0
  });

  return response;
}