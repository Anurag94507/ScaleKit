import { NextResponse } from 'next/server';
import { dbGet, dbRun } from '@/lib/db';
import { getClientIp, hashRateKey } from '@/lib/request';
import { publicPreflight, withPublicCors } from '@/lib/cors';
import { isDemoScope, resolveDemoSession } from '@/lib/demo-session';
import { checkRateLimit } from '@/lib/db';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const KEY_PATTERN = /^[a-z0-9-]{2,40}$/;
const MAX_BYTES = 200_000;

function scopeOf(request: Request) {
  return new URL(request.url).searchParams.get('scope');
}

/** Read one state key for the calling visitor's session. */
async function handleGet(request: Request) {
  const scope = scopeOf(request);
  const key = new URL(request.url).searchParams.get('key') || '';
  if (!isDemoScope(scope)) return NextResponse.json({ error: 'Unknown demo scope.' }, { status: 400 });
  if (!KEY_PATTERN.test(key)) return NextResponse.json({ error: 'Invalid state key.' }, { status: 400 });

  const session = await resolveDemoSession(request, scope);
  if (!session) return NextResponse.json({ error: 'No active demo session.' }, { status: 401 });

  const row = await dbGet<{ value: unknown; updated_at: string }>(
    'SELECT value, updated_at FROM demo_state WHERE session_id = ? AND state_key = ?',
    [session.id, key]
  );
  return NextResponse.json(
    { key, value: row?.value ?? null, updatedAt: row?.updated_at ?? null },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}

/** Write one state key. The session must belong to the caller. */
async function handlePut(request: Request) {
  const limit = await checkRateLimit('demo-state', hashRateKey(getClientIp(request)), 240, 60 * 1000);
  if (!limit.allowed) return NextResponse.json({ error: 'Slow down.' }, { status: 429 });

  const scope = scopeOf(request);
  if (!isDemoScope(scope)) return NextResponse.json({ error: 'Unknown demo scope.' }, { status: 400 });

  let body: { key?: unknown; value?: unknown };
  try {
    body = (await request.json()) as { key?: unknown; value?: unknown };
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }
  if (typeof body.key !== 'string' || !KEY_PATTERN.test(body.key)) {
    return NextResponse.json({ error: 'Invalid state key.' }, { status: 400 });
  }
  const serialised = JSON.stringify(body.value ?? null);
  if (serialised.length > MAX_BYTES) {
    return NextResponse.json({ error: 'Demo state is too large.' }, { status: 413 });
  }

  const session = await resolveDemoSession(request, scope);
  if (!session) return NextResponse.json({ error: 'No active demo session.' }, { status: 401 });

  await dbRun(
    `INSERT INTO demo_state (session_id, state_key, value, updated_at)
     VALUES (?, ?, ?, ?)
     ON CONFLICT (session_id, state_key)
     DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
    [session.id, body.key, serialised, new Date().toISOString()]
  );

  return NextResponse.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } });
}

export const GET = withPublicCors(handleGet);
export const PUT = withPublicCors(handlePut);
export const OPTIONS = publicPreflight;
