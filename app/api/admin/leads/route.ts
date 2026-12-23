import { NextResponse } from 'next/server';
import { requireAdminRequest } from '@/lib/auth/admin';
import { getLeadDetail, listAdminAssignees, getLeadSources, listLeads, updateLead } from '@/lib/data/leads';
import { readJsonBody } from '@/lib/http';
import { logAudit } from '@/lib/audit';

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
      return NextResponse.json({ error: 'Invalid lead ID.' }, { status: 400 });
    }
    const detail = await getLeadDetail(id);
    if (!detail) return NextResponse.json({ error: 'Lead not found.' }, { status: 404 });
    const assignees = await listAdminAssignees();
    return NextResponse.json({ ...detail, assignees }, { headers: { 'Cache-Control': 'no-store' } });
  }

  const params = {
    search: url.searchParams.get('search') || '',
    status: url.searchParams.get('status') || '',
    source: url.searchParams.get('source') || '',
    followUp: url.searchParams.get('followUp') || '',
    sort: url.searchParams.get('sort') || 'created_at',
    order: url.searchParams.get('order') || 'desc',
    page: Number(url.searchParams.get('page') || 1),
    pageSize: Number(url.searchParams.get('pageSize') || 20)
  };
  const [list, sources] = await Promise.all([listLeads(params), getLeadSources()]);
  return NextResponse.json({ ...list, sources }, { headers: { 'Cache-Control': 'no-store' } });
}

export async function PATCH(request: Request) {
  const guard = await requireAdminRequest(request, { mutate: true });
  if (!guard.ok) return guard.response;

  const parsed = await readJsonBody(request, 10_000);
  if (!parsed.ok) return parsed.response;
  const body = parsed.body;

  const id = Number(body.id ?? body.leadId);
  if (!Number.isFinite(id) || id <= 0) {
    return NextResponse.json({ error: 'Invalid lead ID.' }, { status: 400 });
  }

  const result = await updateLead({
    id,
    status: body.status === undefined ? undefined : String(body.status),
    followUpDate:
      body.followUpDate === undefined && body.follow_up_date === undefined
        ? undefined
        : (body.followUpDate ?? body.follow_up_date) === null
          ? null
          : String(body.followUpDate ?? body.follow_up_date),
    followUpNote:
      body.followUpNote === undefined && body.follow_up_note === undefined
        ? undefined
        : (body.followUpNote ?? body.follow_up_note) === null
          ? null
          : String(body.followUpNote ?? body.follow_up_note),
    assignedTo:
      body.assignedTo === undefined && body.assigned_to === undefined
        ? undefined
        : (body.assignedTo ?? body.assigned_to) === null
          ? null
          : String(body.assignedTo ?? body.assigned_to),
    noteBody: body.note === undefined ? undefined : body.note === null ? '' : String(body.note),
    actor: guard.admin
  });

  if (!result.ok) {
    const status = result.error === 'Lead not found.' ? 404 : 400;
    return NextResponse.json({ error: result.error }, { status });
  }

  await logAudit({
    admin: guard.admin,
    action: 'lead.updated',
    resource: 'lead',
    resourceId: id,
    details: {
      status: body.status,
      followUpDate: body.followUpDate ?? body.follow_up_date,
      followUpNote: body.followUpNote ?? body.follow_up_note,
      assignedTo: body.assignedTo ?? body.assigned_to,
      noteAdded: typeof body.note === 'string' && body.note.trim().length > 0
    },
    request
  });

  return NextResponse.json({ ok: true, detail: result.detail });
}
