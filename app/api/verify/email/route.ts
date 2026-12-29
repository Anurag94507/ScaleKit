import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { checkRateLimit, dbGet, dbRun } from '@/lib/db';
import { emailConfig, sendEmail } from '@/lib/email';
import { getClientIp, hashRateKey } from '@/lib/request';
import { publicPreflight, withPublicCors } from '@/lib/cors';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const CODE_MINUTES = 10;
const MAX_ATTEMPTS = 5;

function hash(email: string, code: string) {
  return crypto
    .createHash('sha256')
    .update(`${email.toLowerCase()}:${code}:${process.env.RATE_LIMIT_SALT || 'scalekit-local'}`)
    .digest('hex');
}

/**
 * Optional email verification.
 *
 * A real code is sent through Resend only when the provider is configured.
 * Without a provider the endpoint answers `mode: "demo"` and never claims that
 * a code was sent. No code is displayed or accepted in demo mode.
 */
async function handlePost(request: Request) {
  const ip = getClientIp(request);
  const ipLimit = await checkRateLimit('verify-email-ip', hashRateKey(ip), 8, 60 * 60 * 1000);
  if (!ipLimit.allowed) {
    return NextResponse.json({ error: 'Too many verification requests. Try again later.' }, { status: 429 });
  }

  let body: { email?: string };
  try {
    body = (await request.json()) as { email?: string };
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }
  const email = (body.email || '').trim().toLowerCase();
  if (!EMAIL_PATTERN.test(email)) {
    return NextResponse.json({ error: 'Enter a valid email address.' }, { status: 400 });
  }

  const config = emailConfig();
  if (!config.configured) {
    return NextResponse.json(
      {
        mode: 'demo',
        sent: false,
        message:
          'Demonstration mode. Email delivery is not configured, so no code was sent. This check is not required for a callback.'
      },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const recent = await dbGet<{ created_at: string }>(
    'SELECT created_at FROM contact_verifications WHERE email = ? ORDER BY id DESC LIMIT 1',
    [email]
  );
  if (recent && Date.now() - new Date(recent.created_at).getTime() < 60_000) {
    return NextResponse.json({ error: 'Wait a minute before requesting another code.' }, { status: 429 });
  }

  const code = String(crypto.randomInt(100000, 1000000));
  const now = new Date();
  const expires = new Date(now.getTime() + CODE_MINUTES * 60 * 1000).toISOString();
  await dbRun(
    'INSERT INTO contact_verifications (email, code_hash, purpose, attempts, ip_hash, expires_at, created_at) VALUES (?, ?, ?, 0, ?, ?, ?)',
    [email, hash(email, code), 'contact', hashRateKey(ip), expires, now.toISOString()]
  );

  const sent = await sendEmail({
    to: email,
    subject: 'Your ScaleKit verification code',
    text: [
      'Your ScaleKit verification code is:' ,
      '',
      code,
      '',
      `This code expires in ${CODE_MINUTES} minutes and works once.`,
      'If you did not request it, ignore this email.'
    ].join('\n')
  });

  if (!sent.ok) {
    return NextResponse.json(
      { mode: 'email', sent: false, error: sent.error || 'The email provider rejected the message.' },
      { status: 502, headers: { 'Cache-Control': 'no-store' } }
    );
  }
  return NextResponse.json(
    { mode: 'email', sent: true, expiresIn: CODE_MINUTES * 60 },
    { status: 201, headers: { 'Cache-Control': 'no-store' } }
  );
}

/** Single-use check with an attempt limit. */
async function handlePut(request: Request) {
  let body: { email?: string; code?: string };
  try {
    body = (await request.json()) as { email?: string; code?: string };
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }
  const email = (body.email || '').trim().toLowerCase();
  const code = (body.code || '').replace(/\D/g, '');
  if (!EMAIL_PATTERN.test(email) || code.length !== 6) {
    return NextResponse.json({ error: 'Enter the six-digit code.' }, { status: 400 });
  }

  const row = await dbGet<{ id: number; code_hash: string; attempts: number; expires_at: string }>(
    'SELECT id, code_hash, attempts, expires_at FROM contact_verifications WHERE email = ? AND consumed_at IS NULL ORDER BY id DESC LIMIT 1',
    [email]
  );
  if (!row) return NextResponse.json({ error: 'Request a new code.' }, { status: 400 });
  if (new Date(row.expires_at).getTime() < Date.now()) {
    return NextResponse.json({ error: 'That code has expired. Request a new one.' }, { status: 400 });
  }
  if (Number(row.attempts) >= MAX_ATTEMPTS) {
    return NextResponse.json({ error: 'Too many attempts. Request a new code.' }, { status: 429 });
  }

  const expected = Buffer.from(row.code_hash);
  const actual = Buffer.from(hash(email, code));
  const ok = expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
  if (!ok) {
    await dbRun('UPDATE contact_verifications SET attempts = attempts + 1 WHERE id = ?', [row.id]);
    return NextResponse.json({ error: 'That code is not correct.' }, { status: 400 });
  }

  await dbRun('UPDATE contact_verifications SET consumed_at = ? WHERE id = ?', [new Date().toISOString(), row.id]);
  return NextResponse.json({ verified: true, email }, { headers: { 'Cache-Control': 'no-store' } });
}

export const POST = withPublicCors(handlePost);
export const PUT = withPublicCors(handlePut);
export const OPTIONS = publicPreflight;
