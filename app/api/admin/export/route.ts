import { requireAdminRequest } from '@/lib/auth/admin';
import { listInquiries } from '@/lib/data/inquiries';
import { listLeads } from '@/lib/data/leads';
import { listKnowledge } from '@/lib/data/knowledge';
import { isResourceName, listResource, resourceCsvColumns } from '@/lib/data/resources';
import { csvResponse, toCsv } from '@/lib/csv';
import { logAudit } from '@/lib/audit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function filenameFor(resource: string) {
  return `scalekit-${resource}-${new Date().toISOString().slice(0, 10)}.csv`;
}

export async function GET(request: Request) {
  const guard = await requireAdminRequest(request);
  if (!guard.ok) return guard.response;
  const url = new URL(request.url);
  const resource = url.searchParams.get('resource') || '';
  const search = url.searchParams.get('search') || '';

  if (resource === 'leads') {
    const list = await listLeads({
      search,
      status: url.searchParams.get('status') || '',
      source: url.searchParams.get('source') || '',
      followUp: url.searchParams.get('followUp') || '',
      sort: url.searchParams.get('sort') || 'created_at',
      order: url.searchParams.get('order') || 'desc',
      page: 1,
      limit: 5000
    });
    const csv = toCsv(
      [
        { key: 'id', label: 'ID' },
        { key: 'name', label: 'Name' },
        { key: 'email', label: 'Email' },
        { key: 'phone', label: 'Phone' },
        { key: 'company', label: 'Company' },
        { key: 'service', label: 'Service' },
        { key: 'budget', label: 'Budget' },
        { key: 'timeline', label: 'Timeline' },
        { key: 'status', label: 'Status' },
        { key: 'source', label: 'Source' },
        { key: 'reference', label: 'Reference' },
        { key: 'assigned_to', label: 'Assigned to' },
        { key: 'follow_up_date', label: 'Follow-up date' },
        { key: 'follow_up_note', label: 'Follow-up note' },
        { key: 'created_at', label: 'Created' }
      ],
      list.leads as unknown as Record<string, unknown>[]
    );
    await logAudit({ admin: guard.admin, action: 'leads.exported', resource: 'lead', request });
    return csvResponse(filenameFor('leads'), csv);
  }

  if (resource === 'inquiries') {
    const filters = {
      search,
      status: url.searchParams.get('status') || '',
      service: url.searchParams.get('service') || '',
      source: url.searchParams.get('source') || '',
      from: url.searchParams.get('from') || '',
      to: url.searchParams.get('to') || '',
      sort: url.searchParams.get('sort') || 'created_at',
      order: url.searchParams.get('order') || 'desc',
      page: 1,
      limit: 5000
    };
    const list = await listInquiries(filters);
    const rows = list.inquiries.map((row) => ({
      ...row,
      lead_status: row.lead_status || row.status
    }));
    const csv = toCsv(
      [
        { key: 'reference', label: 'Reference' },
        { key: 'name', label: 'Name' },
        { key: 'email', label: 'Email' },
        { key: 'phone', label: 'Phone' },
        { key: 'company', label: 'Company' },
        { key: 'service', label: 'Service' },
        { key: 'budget', label: 'Budget' },
        { key: 'timeline', label: 'Timeline' },
        { key: 'message', label: 'Message' },
        { key: 'lead_status', label: 'Lead status' },
        { key: 'source', label: 'Source' },
        { key: 'created_at', label: 'Created' }
      ],
      rows as unknown as Record<string, unknown>[]
    );
    await logAudit({ admin: guard.admin, action: 'inquiries.exported', resource: 'inquiry', request });
    return csvResponse(filenameFor('inquiries'), csv);
  }

  if (resource === 'knowledge') {
    const list = await listKnowledge({
      search,
      category: url.searchParams.get('category') || '',
      page: 1,
      pageSize: 100
    });
    const csv = toCsv(
      [
        { key: 'id', label: 'ID' },
        { key: 'title', label: 'Title' },
        { key: 'category', label: 'Category' },
        { key: 'version', label: 'Version' },
        { key: 'published', label: 'Published' },
        { key: 'chunk_count', label: 'Chunks' },
        { key: 'content', label: 'Content' },
        { key: 'updated_at', label: 'Updated' }
      ],
      list.documents as unknown as Record<string, unknown>[]
    );
    await logAudit({ admin: guard.admin, action: 'knowledge.exported', resource: 'knowledge_document', request });
    return csvResponse(filenameFor('knowledge'), csv);
  }

  if (isResourceName(resource)) {
    const filters: Record<string, string | undefined> = {};
    for (const key of ['status', 'active', 'published', 'category', 'client_id']) {
      const value = url.searchParams.get(key);
      if (value !== null) filters[key] = value;
    }
    const list = await listResource(resource, {
      search,
      sort: url.searchParams.get('sort') || undefined,
      order: url.searchParams.get('order') || undefined,
      page: 1,
      limit: 5000,
      filters
    });
    const rows = list.rows.map((row) => {
      const mapped: Record<string, unknown> = { ...row };
      for (const [key, value] of Object.entries(mapped)) {
        if (Array.isArray(value)) mapped[key] = value.join('; ');
      }
      return mapped;
    });
    const csv = toCsv(resourceCsvColumns(resource), rows);
    await logAudit({ admin: guard.admin, action: `${resource}.exported`, resource, request });
    return csvResponse(filenameFor(resource), csv);
  }

  return Response.json({ error: 'Unknown export resource.' }, { status: 404 });
}
