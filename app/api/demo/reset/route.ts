import { NextResponse } from 'next/server';
import { dbRun, isPostgres } from '@/lib/db';
import { publicPreflight, withPublicCors } from '@/lib/cors';
import { isDemoScope, resolveDemoSession } from '@/lib/demo-session';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Remove every record that belongs to the caller's demo session only. */
async function handlePost(request: Request) {
  let body: { scope?: unknown };
  try {
    body = (await request.json()) as { scope?: unknown };
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }
  if (!isDemoScope(body.scope)) return NextResponse.json({ error: 'Unknown demo scope.' }, { status: 400 });

  const session = await resolveDemoSession(request, body.scope);
  if (!session) return NextResponse.json({ error: 'No active demo session.' }, { status: 401 });

  if (isPostgres()) {
    await dbRun('SELECT reset_demo_session(?)', [session.id]);
  } else {
    await dbRun('DELETE FROM demo_state WHERE session_id = ?', [session.id]);
    await dbRun('DELETE FROM demo_sessions WHERE id = ?', [session.id]);
  }
  return NextResponse.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } });
}

export const POST = withPublicCors(handlePost);
export const OPTIONS = publicPreflight;
