import { NextResponse } from 'next/server';
import { checkRateLimit } from '@/lib/db';
import { issuePasswordReset } from '@/lib/auth/admin';
import { emailConfig, passwordResetEmail, sendEmail } from '@/lib/email';
import { hasJsonContentType, isSameOrigin, readJsonBody } from '@/lib/http';
import { cleanText, getClientIp, hashRateKey } from '@/lib/request';
import { logAudit } from '@/lib/audit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const GENERIC_MESSAGE =
  'If an account exists for that email, password reset instructions have been sent. Check your inbox.';

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: 'Cross-site request blocked.' }, { status: 403 });
  }
  if (!hasJsonContentType(request)) {
    return NextResponse.json({ error: 'JSON content type is required.' }, { status: 415 });
  }
  const limit = await checkRateLimit('admin_forgot', hashRateKey(getClientIp(request)), 5, 15 * 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: 'Too many reset requests. Please wait 15 minutes.' },
      { status: 429, headers: { 'Retry-After': '900' } }
    );
  }

  const parsed = await readJsonBody(request, 1_000);
  if (!parsed.ok) return parsed.response;
  const email = cleanText(parsed.body.email, 160).toLowerCase();

  if (email) {
    try {
      const reset = await issuePasswordReset(email);
      if (reset) {
        const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'http://127.0.0.1:3002').replace(/\/$/, '');
        const link = `${siteUrl}/admin/reset-password?token=${encodeURIComponent(reset.token)}`;
        await logAudit({ actorEmail: email, action: 'admin.password_reset.requested', resource: 'profile', request });
        if (emailConfig().configured) {
          const payload = passwordResetEmail(link);
          await sendEmail({ to: reset.admin.email, subject: payload.subject, text: payload.text });
        } else {
          // Never log the token. Use `npm run admin:reset-password` locally.
          console.warn('[auth] Password reset requested but email is not configured. Use npm run admin:reset-password.');
        }
      }
    } catch (error) {
      console.error('[auth] forgot-password failed', error instanceof Error ? error.message : 'unknown');
    }
  }

  return NextResponse.json({ ok: true, message: GENERIC_MESSAGE }, { headers: { 'Cache-Control': 'no-store' } });
}
