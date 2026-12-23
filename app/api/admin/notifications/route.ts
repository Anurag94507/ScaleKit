import { NextResponse } from 'next/server';
import { requireAdminRequest } from '@/lib/auth/admin';
import {
  deleteReadNotifications,
  listNotifications,
  markNotificationRead,
  retryDelivery
} from '@/lib/data/notifications';
import { readJsonBody } from '@/lib/http';
import { logAudit } from '@/lib/audit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const guard = await requireAdminRequest(request);
  if (!guard.ok) return guard.response;

  const url = new URL(request.url);
  const list = await listNotifications({
    unreadOnly: url.searchParams.get('unread') === '1',
    page: Number(url.searchParams.get('page') || 1),
    pageSize: Number(url.searchParams.get('pageSize') || 20)
  });
  return NextResponse.json(list, { headers: { 'Cache-Control': 'no-store' } });
}

export async function PATCH(request: Request) {
  const guard = await requireAdminRequest(request, { mutate: true });
  if (!guard.ok) return guard.response;

  const parsed = await readJsonBody(request, 1_000);
  if (!parsed.ok) return parsed.response;
  const raw = parsed.body.id;
  if (raw === 'all') {
    await markNotificationRead('all');
    return NextResponse.json({ ok: true });
  }
  const id = Number(raw);
  if (!Number.isFinite(id) || id <= 0) {
    return NextResponse.json({ error: 'Invalid notification ID.' }, { status: 400 });
  }
  await markNotificationRead(id);
  return NextResponse.json({ ok: true });
}

export async function POST(request: Request) {
  const guard = await requireAdminRequest(request, { mutate: true });
  if (!guard.ok) return guard.response;

  const parsed = await readJsonBody(request, 1_000);
  if (!parsed.ok) return parsed.response;
  const action = parsed.body.action;

  if (action === 'retry') {
    const deliveryId = Number(parsed.body.deliveryId);
    if (!Number.isFinite(deliveryId) || deliveryId <= 0) {
      return NextResponse.json({ error: 'Invalid delivery ID.' }, { status: 400 });
    }
    const delivery = await retryDelivery(deliveryId);
    if (!delivery) return NextResponse.json({ error: 'Delivery not found.' }, { status: 404 });
    await logAudit({
      admin: guard.admin,
      action: 'notification.delivery.retried',
      resource: 'notification_delivery',
      resourceId: deliveryId,
      details: { status: delivery.status },
      request
    });
    return NextResponse.json({ ok: true, delivery });
  }

  if (action === 'mark_all_read') {
    await markNotificationRead('all');
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: 'Unknown action.' }, { status: 400 });
}

export async function DELETE(request: Request) {
  const guard = await requireAdminRequest(request, { mutate: true });
  if (!guard.ok) return guard.response;

  await deleteReadNotifications();
  await logAudit({ admin: guard.admin, action: 'notifications.cleared_read', resource: 'notification', request });
  return NextResponse.json({ ok: true });
}
