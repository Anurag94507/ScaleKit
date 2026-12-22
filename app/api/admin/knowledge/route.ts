import { NextResponse } from 'next/server';
import { validateAdminSession, ADMIN_SESSION_COOKIE } from '@/lib/admin-auth';
import { getDb } from '@/lib/db';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function getSessionId(request: Request): string {
  const cookieHeader = request.headers.get('cookie') || '';
  const match = cookieHeader.match(new RegExp(`${ADMIN_SESSION_COOKIE}=([^;]+)`));
  return match ? match[1] : '';
}

export async function GET(request: Request) {
  const sessionId = getSessionId(request);
  const { valid } = validateAdminSession(sessionId);

  if (!valid) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  const db = getDb();

  // Auto-seed if empty
  const count = (db.prepare('SELECT COUNT(*) as c FROM knowledge_documents').get() as { c: number }).c;
  if (count === 0) {
    try {
      const { seedKnowledgeBase } = await import('@/lib/chat/seed-knowledge');
      seedKnowledgeBase();
    } catch {
      // ignore
    }
  }

  const docs = db
    .prepare('SELECT * FROM knowledge_documents ORDER BY updated_at DESC')
    .all();

  return NextResponse.json({ documents: docs });
}

export async function POST(request: Request) {
  const sessionId = getSessionId(request);
  const { valid } = validateAdminSession(sessionId);

  if (!valid) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    const raw = await request.text();
    if (raw.length > 50_000) {
      return NextResponse.json({ error: 'Content too large.' }, { status: 413 });
    }
    body = JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }

  const title = typeof body.title === 'string' ? body.title.trim().slice(0, 200) : '';
  const category = typeof body.category === 'string' ? body.category.trim().slice(0, 50) : 'general';
  const content = typeof body.content === 'string' ? body.content.trim().slice(0, 50_000) : '';
  const published = body.published === true ? 1 : 0;

  if (!title || !content) {
    return NextResponse.json({ error: 'Title and content are required.' }, { status: 400 });
  }

  const db = getDb();
  const result = db
    .prepare(
      `INSERT INTO knowledge_documents (title, category, content, published) VALUES (?, ?, ?, ?)`
    )
    .run(title, category, content, published);

  return NextResponse.json({ ok: true, id: result.lastInsertRowid }, { status: 201 });
}

export async function PATCH(request: Request) {
  const sessionId = getSessionId(request);
  const { valid } = validateAdminSession(sessionId);

  if (!valid) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    const raw = await request.text();
    if (raw.length > 50_000) {
      return NextResponse.json({ error: 'Content too large.' }, { status: 413 });
    }
    body = JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }

  const id = Number(body.id);
  if (!id || isNaN(id)) {
    return NextResponse.json({ error: 'Invalid document ID.' }, { status: 400 });
  }

  const db = getDb();
  const updates: string[] = [];
  const params: Record<string, unknown> = { id };

  if (typeof body.title === 'string') {
    updates.push('title = @title');
    params.title = body.title.trim().slice(0, 200);
  }
  if (typeof body.category === 'string') {
    updates.push('category = @category');
    params.category = body.category.trim().slice(0, 50);
  }
  if (typeof body.content === 'string') {
    updates.push('content = @content');
    params.content = body.content.trim().slice(0, 50_000);
  }
  if (typeof body.published === 'boolean') {
    updates.push('published = @published');
    params.published = body.published ? 1 : 0;
  }

  if (updates.length === 0) {
    return NextResponse.json({ error: 'No updates provided.' }, { status: 400 });
  }

  updates.push("updated_at = datetime('now')", 'version = version + 1');

  db.prepare(`UPDATE knowledge_documents SET ${updates.join(', ')} WHERE id = @id`).run(params);

  return NextResponse.json({ ok: true, message: 'Document updated.' });
}

export async function DELETE(request: Request) {
  const sessionId = getSessionId(request);
  const { valid } = validateAdminSession(sessionId);

  if (!valid) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    const raw = await request.text();
    body = JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }

  const id = Number(body.id);
  if (!id || isNaN(id)) {
    return NextResponse.json({ error: 'Invalid document ID.' }, { status: 400 });
  }

  const db = getDb();
  db.prepare('DELETE FROM knowledge_documents WHERE id = ?').run(id);

  return NextResponse.json({ ok: true, message: 'Document deleted.' });
}