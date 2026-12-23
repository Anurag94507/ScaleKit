import { NextResponse } from 'next/server';
import { dbGet, dbRun } from '@/lib/db';
import { verifyAdminCredentials, createAdminSession, setSessionCookie } from '@/lib/auth/admin';
import { hasJsonContentType, isSameOrigin, readJsonBody } from '@/lib/http';
import { cleanText, getClientIp, hashRateKey } from '@/lib/request';
import { logAudit } from '@/lib/audit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const WINDOW_MS = 15 * 60 * 1000;
const ACCOUNT_FAILURE_LIMIT = 8;
const IP_FAILURE_LIMIT = 20;

async function failureCount(scope: string, key: string) {
  const since = Date.now() - WINDOW_MS;
  const row = await dbGet<{ count: number }>(
    'SELECT COUNT(*) AS count FROM rate_events WHERE scope = ? AND key = ? AND created_at >= ?',
    [scope, key, since]
  );
  return Number(row?.count ?? 0);
}

async function recordFailure(scope: string, key: string) {
  await dbRun('INSERT INTO rate_events (scope, key, created_at) VALUES (?, ?, ?)', [scope, key, Date.now()]);
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: 'Cross-site request blocked.' }, { status: 403 });
  }
  if (!hasJsonContentType(request)) {
    return NextResponse.json({ error: 'JSON content type is required.' }, { status: 415 });
  }

  const parsed = await readJsonBody(request, 2_000);
  if (!parsed.ok) return parsed.response;
  const body = parsed.body;

  const email = cleanText(body.email, 160).toLowerCase();
  const password = typeof body.password === 'string' ? body.password : '';
  if (!email || !password) {
    return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 });
  }

  const ipHash = hashRateKey(getClientIp(request));
  const accountKey = hashRateKey(`account:${email}`);

  const [ipFailures, accountFailures] = await Promise.all([
    failureCount('admin_login_fail_ip', ipHash),
    failureCount('admin_login_fail_account', accountKey)
  ]);
  if (ipFailures >= IP_FAILURE_LIMIT || accountFailures >= ACCOUNT_FAILURE_LIMIT) {
    await logAudit({ actorEmail: email, action: 'admin.login.rate_limited', resource: 'admin_session', request });
    return NextResponse.json(
      { error: 'Too many sign-in attempts. Please wait 15 minutes and try again.' },
      { status: 429, headers: { 'Retry-After': '900' } }
    );
  }

  const admin = await verifyAdminCredentials(email, password);
  if (!admin) {
    await recordFailure('admin_login_fail_ip', ipHash);
    await recordFailure('admin_login_fail_account', accountKey);
    await logAudit({ actorEmail: email, action: 'admin.login.failed', resource: 'admin_session', request });
    return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
  }

  // Successful login clears the per-account failure counter.
  await dbRun('DELETE FROM rate_events WHERE scope = ? AND key = ?', ['admin_login_fail_account', accountKey]);

  const session = await createAdminSession(admin, { request, ipHash });
  await logAudit({ admin, action: 'admin.login.success', resource: 'admin_session', request });

  const response = NextResponse.json({
    ok: true,
    message: 'Signed in.',
    admin,
    csrfToken: session.csrfToken,
    expiresAt: session.expiresAt
  });
  setSessionCookie(response, session.token, session.cookieMaxAge);
  return response;
}
