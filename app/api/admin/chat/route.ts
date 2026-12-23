import { NextResponse } from 'next/server';
import { requireAdminRequest } from '@/lib/auth/admin';
import {
  deleteChatSession,
  getChatSessionDetail,
  listChatSessions,
  updateChatSessionStatus
} from '@/lib/data/chat';
import { CHAT_SESSION_STATUSES } from '@/lib/types';
import { readJsonBody } from '@/lib/http';
import { logAudit } from '@/lib/audit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const guard = await requireAdminRequest(request);
  if (!guard.ok) return guard.response;

  const url = new URL(request.url);
  const sessionId = url.searchParams.get('sessionId');
  if (sessionId) {
    const detail = await getChatSessionDetail(sessionId);
    if (!detail) return NextResponse.json({ error: 'Conversation not found.' }, { status: 404 });
    return NextResponse.json(detail, { headers: { 'Cache-Control': 'no-store' } });
  }

  const list = await listChatSessions({
    search: url.searchParams.get('search') || '',
    status: url.searchParams.get('status') || '',
    page: Number(url.searchParams.get('page') || 1),
    pageSize: Number(url.searchParams.get('pageSize') || 20)
  });
  return NextResponse.json(list, { headers: { 'Cache-Control': 'no-store' } });
}

export async function PATCH(request: Request) {
  const guard = await requireAdminRequest(request, { mutate: true });
  if (!guard.ok) return guard.response;

  const parsed = await readJsonBody(request, 2_000);
  if (!parsed.ok) return parsed.response;
  const sessionId = typeof parsed.body.sessionId === 'string' ? parsed.body.sessionId : '';
  const status = typeof parsed.body.status === 'string' ? parsed.body.status : '';
  if (!/^[a-zA-Z0-9-]{8,80}$/.test(sessionId)) {
    return NextResponse.json({ error: 'Invalid session ID.' }, { status: 400 });
  }
  if (!(CHAT_SESSION_STATUSES as readonly string[]).includes(status)) {
    return NextResponse.json({ error: 'Invalid chat status.' }, { status: 400 });
  }

  await updateChatSessionStatus(sessionId, status as (typeof CHAT_SESSION_STATUSES)[number]);
  await logAudit({
    admin: guard.admin,
    action: 'chat.status.updated',
    resource: 'chat_session',
    resourceId: sessionId,
    details: { status },
    request
  });
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const guard = await requireAdminRequest(request, { mutate: true });
  if (!guard.ok) return guard.response;

  const parsed = await readJsonBody(request, 1_000);
  if (!parsed.ok) return parsed.response;
  const sessionId = typeof parsed.body.sessionId === 'string' ? parsed.body.sessionId : '';
  if (!/^[a-zA-Z0-9-]{8,80}$/.test(sessionId)) {
    return NextResponse.json({ error: 'Invalid session ID.' }, { status: 400 });
  }

  const deleted = await deleteChatSession(sessionId);
  if (!deleted) return NextResponse.json({ error: 'Conversation not found.' }, { status: 404 });

  await logAudit({
    admin: guard.admin,
    action: 'chat.session.deleted',
    resource: 'chat_session',
    resourceId: sessionId,
    request
  });
  return NextResponse.json({ ok: true });
}
