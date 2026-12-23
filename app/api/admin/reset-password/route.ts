import { NextResponse } from 'next/server';
import { checkRateLimit } from '@/lib/db';
import { consumePasswordReset } from '@/lib/auth/admin';
import { hasJsonContentType, isSameOrigin, readJsonBody } from '@/lib/http';
import { getClientIp, hashRateKey } from '@/lib/request';
import { logAudit } from '@/lib/audit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: 'Cross-site request blocked.' }, { status: 403 });
  }
  if (!hasJsonContentType(request)) {
    return NextResponse.json({ error: 'JSON content type is required.' }, { status: 415 });
  }
  const limit = await checkRateLimit('admin_reset', hashRateKey(getClientIp(request)), 10, 15 * 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: 'Too many reset attempts. Please wait 15 minutes.' },
      { status: 429, headers: { 'Retry-After': '900' } }
    );
  }

  const parsed = await readJsonBody(request, 2_000);
  if (!parsed.ok) return parsed.response;
  const token = typeof parsed.body.token === 'string' ? parsed.body.token : '';
  const password = parsed.body.password;

  const result = await consumePasswordReset(token, password);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  await logAudit({ actorEmail: result.userId, action: 'admin.password_reset.completed', resource: 'profile', request });
  return NextResponse.json({ ok: true, message: 'Password updated. You can sign in now.' });
}
