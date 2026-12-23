import { NextResponse } from 'next/server';
import { requireAdminRequest } from '@/lib/auth/admin';
import {
  deleteCustomerData,
  getInquiryDetail,
  listInquiries,
  listInquiryServices
} from '@/lib/data/inquiries';
import { readJsonBody } from '@/lib/http';
import { logAudit } from '@/lib/audit';
import { INQUIRY_DELETE_CONFIRMATION } from '@/lib/types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const guard = await requireAdminRequest(request);
  if (!guard.ok) return guard.response;

  const url = new URL(request.url);
  const idParam = url.searchParams.get('id');
  if (idParam) {
    const id = Number(idParam);
    if (!Number.isFinite(id) || id <= 0) {
      return NextResponse.json({ error: 'Invalid inquiry ID.' }, { status: 400 });
    }
    const detail = await getInquiryDetail(id);
    if (!detail) return NextResponse.json({ error: 'Inquiry not found.' }, { status: 404 });
    return NextResponse.json(detail, { headers: { 'Cache-Control': 'no-store' } });
  }

  const params = {
    search: url.searchParams.get('search') || '',
    status: url.searchParams.get('status') || '',
    service: url.searchParams.get('service') || '',
    source: url.searchParams.get('source') || '',
    from: url.searchParams.get('from') || '',
    to: url.searchParams.get('to') || '',
    sort: url.searchParams.get('sort') || 'created_at',
    order: url.searchParams.get('order') || 'desc',
    page: Number(url.searchParams.get('page') || 1),
    pageSize: Number(url.searchParams.get('pageSize') || 20)
  };
  const [list, services] = await Promise.all([listInquiries(params), listInquiryServices()]);
  return NextResponse.json({ ...list, services }, { headers: { 'Cache-Control': 'no-store' } });
}

export async function DELETE(request: Request) {
  const guard = await requireAdminRequest(request, { mutate: true });
  if (!guard.ok) return guard.response;

  const parsed = await readJsonBody(request, 2_000);
  if (!parsed.ok) return parsed.response;
  const id = Number(parsed.body.id);
  const confirm = typeof parsed.body.confirm === 'string' ? parsed.body.confirm : '';

  if (!Number.isFinite(id) || id <= 0) {
    return NextResponse.json({ error: 'Invalid inquiry ID.' }, { status: 400 });
  }
  if (confirm !== INQUIRY_DELETE_CONFIRMATION) {
    return NextResponse.json(
      { error: `Type ${INQUIRY_DELETE_CONFIRMATION} to confirm permanent customer-data deletion.` },
      { status: 400 }
    );
  }

  const result = await deleteCustomerData(id);
  if (!result) return NextResponse.json({ error: 'Inquiry not found.' }, { status: 404 });

  await logAudit({
    admin: guard.admin,
    action: 'customer_data.deleted',
    resource: 'inquiry',
    resourceId: id,
    details: result,
    request
  });

  return NextResponse.json({ ok: true, ...result });
}
