import { NextResponse } from 'next/server';
import { requireAdminRequest } from '@/lib/auth/admin';
import {
  createResource,
  deleteResource,
  getResource,
  isResourceName,
  listResource,
  resourceCsvColumns,
  updateResource
} from '@/lib/data/resources';
import {
  createKnowledge,
  deleteKnowledge,
  listKnowledge,
  updateKnowledge
} from '@/lib/data/knowledge';
import { readJsonBody } from '@/lib/http';
import { cleanMultiline, cleanText } from '@/lib/request';
import { logAudit } from '@/lib/audit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type Ctx = { params: Promise<{ resource: string }> };

function asBool(value: unknown) {
  return value === true || value === 'true' || value === 1 || value === '1';
}

function parseKnowledge(body: Record<string, unknown>, partial: boolean) {
  const data: { title?: string; category?: string; content?: string; published?: boolean } = {};
  if (!partial || body.title !== undefined) {
    const title = cleanText(body.title, 200);
    if (title.length < 2) return { error: 'Title must be at least 2 characters.' };
    data.title = title;
  }
  if (!partial || body.category !== undefined) {
    data.category = cleanText(body.category, 50) || 'general';
  }
  if (!partial || body.content !== undefined) {
    const content = cleanMultiline(body.content, 50_000);
    if (content.length < 10) return { error: 'Content must be at least 10 characters.' };
    data.content = content;
  }
  if (!partial || body.published !== undefined) {
    data.published = asBool(body.published);
  }
  return { data };
}

export async function GET(request: Request, context: Ctx) {
  const guard = await requireAdminRequest(request);
  if (!guard.ok) return guard.response;
  const { resource } = await context.params;
  const url = new URL(request.url);
  const idParam = url.searchParams.get('id');

  if (resource === 'knowledge') {
    if (idParam) {
      const list = await listKnowledge({ page: 1, pageSize: 100 });
      const doc = list.documents.find((item) => Number(item.id) === Number(idParam));
      if (!doc) return NextResponse.json({ error: 'Document not found.' }, { status: 404 });
      return NextResponse.json({ row: doc }, { headers: { 'Cache-Control': 'no-store' } });
    }
    const list = await listKnowledge({
      search: url.searchParams.get('search') || '',
      category: url.searchParams.get('category') || '',
      page: Number(url.searchParams.get('page') || 1),
      pageSize: Number(url.searchParams.get('pageSize') || 20)
    });
    return NextResponse.json(
      { rows: list.documents, total: list.total, page: list.page, pageSize: list.pageSize },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  }

  if (!isResourceName(resource)) {
    return NextResponse.json({ error: 'Unknown resource.' }, { status: 404 });
  }

  if (idParam) {
    const row = await getResource(resource, Number(idParam));
    if (!row) return NextResponse.json({ error: 'Record not found.' }, { status: 404 });
    return NextResponse.json({ row }, { headers: { 'Cache-Control': 'no-store' } });
  }

  const filters: Record<string, string | undefined> = {};
  for (const key of ['status', 'active', 'published', 'category', 'client_id', 'clientId']) {
    const value = url.searchParams.get(key);
    if (value !== null) filters[key] = value;
  }
  const list = await listResource(resource, {
    search: url.searchParams.get('search') || '',
    sort: url.searchParams.get('sort') || undefined,
    order: url.searchParams.get('order') || undefined,
    page: Number(url.searchParams.get('page') || 1),
    pageSize: Number(url.searchParams.get('pageSize') || 20),
    limit: url.searchParams.get('limit') ? Number(url.searchParams.get('limit')) : undefined,
    filters
  });
  return NextResponse.json(
    { ...list, csvColumns: resourceCsvColumns(resource) },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}

export async function POST(request: Request, context: Ctx) {
  const guard = await requireAdminRequest(request, { mutate: true });
  if (!guard.ok) return guard.response;
  const { resource } = await context.params;
  const parsed = await readJsonBody(request, 60_000);
  if (!parsed.ok) return parsed.response;
  const body = parsed.body;

  if (resource === 'knowledge') {
    const result = parseKnowledge(body, false);
    if ('error' in result) return NextResponse.json({ error: result.error }, { status: 400 });
    const id = await createKnowledge(result.data as { title: string; category: string; content: string; published: boolean });
    await logAudit({
      admin: guard.admin,
      action: 'knowledge.created',
      resource: 'knowledge_document',
      resourceId: id,
      details: { title: result.data.title, category: result.data.category, published: result.data.published },
      request
    });
    return NextResponse.json({ ok: true, id }, { status: 201 });
  }

  if (!isResourceName(resource)) return NextResponse.json({ error: 'Unknown resource.' }, { status: 404 });
  if (resource === 'consultations') {
    return NextResponse.json({ error: 'Consultations are created through the public endpoint.' }, { status: 400 });
  }
  const result = await createResource(resource, body);
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
  const id = (result.data as { id?: number }).id;
  await logAudit({
    admin: guard.admin,
    action: `${resource}.created`,
    resource,
    resourceId: id,
    details: { fields: Object.keys(body) },
    request
  });
  return NextResponse.json({ ok: true, row: result.data }, { status: 201 });
}

export async function PATCH(request: Request, context: Ctx) {
  const guard = await requireAdminRequest(request, { mutate: true });
  if (!guard.ok) return guard.response;
  const { resource } = await context.params;
  const parsed = await readJsonBody(request, 60_000);
  if (!parsed.ok) return parsed.response;
  const body = parsed.body;
  const id = Number(body.id);
  if (!Number.isFinite(id) || id <= 0) {
    return NextResponse.json({ error: 'Invalid record ID.' }, { status: 400 });
  }

  if (resource === 'knowledge') {
    const result = parseKnowledge(body, true);
    if ('error' in result) return NextResponse.json({ error: result.error }, { status: 400 });
    const updated = await updateKnowledge(id, result.data);
    if (!updated.ok) return NextResponse.json({ error: updated.error }, { status: 404 });
    await logAudit({
      admin: guard.admin,
      action: 'knowledge.updated',
      resource: 'knowledge_document',
      resourceId: id,
      details: { fields: Object.keys(result.data) },
      request
    });
    return NextResponse.json({ ok: true });
  }

  if (!isResourceName(resource)) return NextResponse.json({ error: 'Unknown resource.' }, { status: 404 });
  const payload = { ...body };
  delete payload.id;
  if (resource === 'services' && payload.slug !== undefined && !payload.slug) delete payload.slug;
  const result = await updateResource(resource, id, payload);
  if (!result.ok) {
    const status = result.error === 'Record not found.' ? 404 : 400;
    return NextResponse.json({ error: result.error }, { status });
  }
  await logAudit({
    admin: guard.admin,
    action: `${resource}.updated`,
    resource,
    resourceId: id,
    details: { fields: Object.keys(payload) },
    request
  });
  return NextResponse.json({ ok: true, row: result.data });
}

export async function DELETE(request: Request, context: Ctx) {
  const guard = await requireAdminRequest(request, { mutate: true });
  if (!guard.ok) return guard.response;
  const { resource } = await context.params;
  const parsed = await readJsonBody(request, 2_000);
  if (!parsed.ok) return parsed.response;
  const id = Number(parsed.body.id);
  if (!Number.isFinite(id) || id <= 0) {
    return NextResponse.json({ error: 'Invalid record ID.' }, { status: 400 });
  }

  if (resource === 'knowledge') {
    const deleted = await deleteKnowledge(id);
    if (!deleted) return NextResponse.json({ error: 'Document not found.' }, { status: 404 });
    await logAudit({
      admin: guard.admin,
      action: 'knowledge.deleted',
      resource: 'knowledge_document',
      resourceId: id,
      request
    });
    return NextResponse.json({ ok: true });
  }

  if (!isResourceName(resource)) return NextResponse.json({ error: 'Unknown resource.' }, { status: 404 });
  const deleted = await deleteResource(resource, id);
  if (!deleted) return NextResponse.json({ error: 'Record not found.' }, { status: 404 });
  await logAudit({
    admin: guard.admin,
    action: `${resource}.deleted`,
    resource,
    resourceId: id,
    request
  });
  return NextResponse.json({ ok: true });
}
