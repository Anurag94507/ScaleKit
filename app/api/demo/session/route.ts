import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { checkRateLimit, dbTransaction } from '@/lib/db';
import { getClientIp, hashRateKey } from '@/lib/request';
import { publicPreflight, withPublicCors } from '@/lib/cors';
import {
  DEMO_SESSION_HOURS,
  hashDemoToken,
  isDemoScope,
  newDemoToken,
  resolveDemoSession,
  sessionExpiry
} from '@/lib/demo-session';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Create one isolated demo session. Rate limited per IP. */
async function handlePost(request: Request) {
  const limit = await checkRateLimit('demo-session', hashRateKey(getClientIp(request)), 40, 60 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json({ error: 'Too many demo sessions. Try again later.' }, { status: 429 });
  }

  let body: { scope?: unknown };
  try {
    body = (await request.json()) as { scope?: unknown };
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }
  if (!isDemoScope(body.scope)) {
    return NextResponse.json({ error: 'Unknown demo scope.' }, { status: 400 });
  }

  const scope = body.scope;
  const token = newDemoToken();
  const expiresAt = sessionExpiry();
  const id = crypto.randomUUID();
  await dbTransaction(async (q) => {
    await q.run(
      `INSERT INTO demo_sessions (id, token_hash, scope, status, expires_at, created_at)
       VALUES (?, ?, ?, 'active', ?, ?)`,
      [id, hashDemoToken(token), scope, expiresAt, new Date().toISOString()]
    );
  });

  return NextResponse.json(
    { token, scope, expiresAt, hours: DEMO_SESSION_HOURS },
    { status: 201, headers: { 'Cache-Control': 'no-store' } }
  );
}

/** Confirm a stored token and its scope. */
async function handleGet(request: Request) {
  const scope = new URL(request.url).searchParams.get('scope');
  if (!isDemoScope(scope)) return NextResponse.json({ error: 'Unknown demo scope.' }, { status: 400 });
  const session = await resolveDemoSession(request, scope);
  if (!session) return NextResponse.json({ error: 'No active demo session.' }, { status: 401 });
  return NextResponse.json({ ok: true, scope, expiresAt: session.expires_at }, { headers: { 'Cache-Control': 'no-store' } });
}

export const POST = withPublicCors(handlePost);
export const GET = withPublicCors(handleGet);
export const OPTIONS = publicPreflight;
