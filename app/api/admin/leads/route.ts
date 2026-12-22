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
  const { valid, adminId } = validateAdminSession(sessionId);

  if (!valid) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  const db = getDb();

  // Get leads with inquiry data
  const leads = db
    .prepare(
      `SELECT l.*, i.name, i.email, i.phone, i.company, i.service, i.budget, i.timeline, i.message, i.reference, i.created_at as inquiry_created
       FROM leads l
       LEFT JOIN inquiries i ON l.inquiry_id = i.id
       ORDER BY l.created_at DESC
       LIMIT 100`
    )
    .all();

  // Get inquiries without leads
  const unlinkedInquiries = db
    .prepare(
      `SELECT i.* FROM inquiries i
       LEFT JOIN leads l ON l.inquiry_id = i.id
       WHERE l.id IS NULL
       ORDER BY i.created_at DESC`
    )
    .all();

  // Stats
  const stats = {
    totalInquiries: (db.prepare('SELECT COUNT(*) as c FROM inquiries').get() as { c: number }).c,
    totalLeads: (db.prepare('SELECT COUNT(*) as c FROM leads').get() as { c: number }).c,
    newLeads: (db.prepare("SELECT COUNT(*) as c FROM leads WHERE status = 'new'").get() as { c: number }).c,
    wonLeads: (db.prepare("SELECT COUNT(*) as c FROM leads WHERE status = 'won'").get() as { c: number }).c
  };

  return NextResponse.json({ leads, unlinkedInquiries, stats, adminId });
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
    if (raw.length > 5_000) {
      return NextResponse.json({ error: 'Request too large.' }, { status: 413 });
    }
    body = JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }

  const leadId = Number(body.leadId);
  const status = typeof body.status === 'string' ? body.status : null;
  const notes = typeof body.notes === 'string' ? body.notes : null;
  const assignedTo = typeof body.assignedTo === 'string' ? body.assignedTo : null;

  if (!leadId || isNaN(leadId)) {
    return NextResponse.json({ error: 'Invalid lead ID.' }, { status: 400 });
  }

  const db = getDb();
  const updates: string[] = [];
  const params: Record<string, unknown> = { id: leadId };

  if (status) {
    updates.push('status = @status');
    params.status = status;
  }
  if (notes !== null) {
    updates.push('notes = @notes');
    params.notes = notes;
  }
  if (assignedTo !== null) {
    updates.push('assigned_to = @assignedTo');
    params.assignedTo = assignedTo;
  }

  if (updates.length === 0) {
    return NextResponse.json({ error: 'No updates provided.' }, { status: 400 });
  }

  updates.push("updated_at = datetime('now')");

  db.prepare(`UPDATE leads SET ${updates.join(', ')} WHERE id = @id`).run(params);

  return NextResponse.json({ ok: true, message: 'Lead updated.' });
}