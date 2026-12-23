import 'server-only';
import { dbAll, dbGet, dbTransaction, isPostgres, type DbParam } from '@/lib/db';
import { isValidLeadStatus, mapLegacyStatus } from '@/lib/types';
import { createQualifiedLeadNotification, processNotifications } from '@/lib/notifications';
import type { AdminUser } from '@/lib/auth/admin';

export type LeadRow = {
  id: number;
  inquiry_id: number | null;
  chat_session_id: string | null;
  name: string | null;
  email: string | null;
  phone: string | null;
  company: string | null;
  service: string | null;
  budget: string | null;
  timeline: string | null;
  message: string | null;
  assigned_to: string | null;
  source: string;
  status: string;
  follow_up_date: string | null;
  follow_up_note: string | null;
  notes: string | null;
  created_at: string | Date;
  updated_at: string | Date;
  reference?: string | null;
};

const SORT_COLUMNS: Record<string, string> = {
  created_at: 'l.created_at',
  updated_at: 'l.updated_at',
  status: 'l.status',
  name: 'l.name',
  email: 'l.email',
  source: 'l.source',
  follow_up_date: 'l.follow_up_date'
};

type LeadListParams = {
  search?: string;
  status?: string;
  source?: string;
  followUp?: string;
  sort?: string;
  order?: string;
  page?: number;
  pageSize?: number;
  limit?: number;
};

function buildLeadWhere(params: LeadListParams) {
  const conditions: string[] = [];
  const values: DbParam[] = [];
  const search = (params.search || '').trim().slice(0, 100);
  if (search) {
    const q = `%${search.toLowerCase()}%`;
    conditions.push(
      `(lower(COALESCE(l.name,'')) LIKE ? OR lower(COALESCE(l.email,'')) LIKE ? OR lower(COALESCE(l.phone,'')) LIKE ? OR lower(COALESCE(l.company,'')) LIKE ? OR lower(COALESCE(l.service,'')) LIKE ? OR lower(COALESCE(i.reference,'')) LIKE ? OR CAST(l.id AS TEXT) = ?)`
    );
    values.push(q, q, q, q, q, q, search.replace(/^#/, ''));
  }
  if (params.status && isValidLeadStatus(params.status)) {
    conditions.push('l.status = ?');
    values.push(params.status);
  }
  if (params.source) {
    conditions.push('l.source = ?');
    values.push(params.source);
  }
  const today = new Date().toISOString().slice(0, 10);
  if (params.followUp === 'overdue') {
    conditions.push("l.follow_up_date IS NOT NULL AND l.follow_up_date < ? AND l.status NOT IN ('converted','closed')");
    values.push(today);
  } else if (params.followUp === 'today') {
    conditions.push('l.follow_up_date = ?');
    values.push(today);
  } else if (params.followUp === 'upcoming') {
    conditions.push('l.follow_up_date > ?');
    values.push(today);
  } else if (params.followUp === 'due') {
    conditions.push("l.follow_up_date IS NOT NULL AND l.follow_up_date <= ? AND l.status NOT IN ('converted','closed')");
    values.push(today);
  } else if (params.followUp === 'none') {
    conditions.push('l.follow_up_date IS NULL');
  }
  return { where: conditions.length ? `WHERE ${conditions.join(' AND ')}` : '', values };
}

export async function listLeads(params: LeadListParams) {
  const page = Math.max(1, Number(params.page) || 1);
  const pageSize = Math.min(100, Math.max(1, Number(params.pageSize) || 20));
  const limit = Math.min(5000, Math.max(1, Number(params.limit) || pageSize));
  const offset = (page - 1) * pageSize;
  const sortColumn = SORT_COLUMNS[params.sort || 'created_at'] || SORT_COLUMNS.created_at;
  const order = String(params.order || 'desc').toLowerCase() === 'asc' ? 'ASC' : 'DESC';
  const { where, values } = buildLeadWhere(params);
  const baseFrom = 'FROM leads l LEFT JOIN inquiries i ON i.id = l.inquiry_id';

  const totalRow = await dbGet<{ count: number }>(`SELECT COUNT(*) AS count ${baseFrom} ${where}`, values);
  const rows = await dbAll<LeadRow>(
    `SELECT l.*, i.reference AS reference ${baseFrom} ${where}
     ORDER BY ${sortColumn} ${order} NULLS LAST, l.id ${order}
     LIMIT ? OFFSET ?`.replace(' NULLS LAST', isPostgres() ? ' NULLS LAST' : ''),
    [...values, limit, offset]
  );

  const groups = await dbAll<{ status: string; count: number }>(
    'SELECT status, COUNT(*) AS count FROM leads GROUP BY status'
  );
  const statusCounts: Record<string, number> = {};
  for (const status of ['new', 'contacted', 'qualified', 'proposal_sent', 'converted', 'closed']) {
    statusCounts[status] = Number(groups.find((group) => group.status === status)?.count ?? 0);
  }
  const today = new Date().toISOString().slice(0, 10);
  const dueRow = await dbGet<{ count: number }>(
    "SELECT COUNT(*) AS count FROM leads WHERE follow_up_date IS NOT NULL AND follow_up_date <= ? AND status NOT IN ('converted','closed')",
    [today]
  );

  return {
    leads: rows,
    total: Number(totalRow?.count ?? 0),
    page,
    pageSize,
    statusCounts,
    followUpsDue: Number(dueRow?.count ?? 0)
  };
}

export async function getLeadDetail(id: number) {
  const lead = await dbGet<LeadRow>(
    `SELECT l.*, i.reference AS reference FROM leads l
     LEFT JOIN inquiries i ON i.id = l.inquiry_id WHERE l.id = ?`,
    [id]
  );
  if (!lead) return null;
  const notes = await dbAll<Record<string, unknown>>(
    'SELECT * FROM lead_notes WHERE lead_id = ? ORDER BY created_at DESC, id DESC',
    [id]
  );
  const history = await dbAll<Record<string, unknown>>(
    'SELECT * FROM lead_status_history WHERE lead_id = ? ORDER BY created_at DESC, id DESC',
    [id]
  );
  const contactDetails = await dbGet<Record<string, unknown>>(
    'SELECT reference, created_at AS inquiry_created_at FROM inquiries WHERE id = ?',
    [lead.inquiry_id ?? -1]
  );
  let chatMessages: Record<string, unknown>[] = [];
  if (lead.chat_session_id) {
    chatMessages = await dbAll(
      'SELECT id, role, content, engine, created_at FROM chat_messages WHERE session_id = ? ORDER BY id ASC LIMIT 100',
      [lead.chat_session_id]
    );
  }
  return { lead, notes, history, contactDetails: contactDetails || null, chatMessages };
}

export async function updateLead(input: {
  id: number;
  status?: string;
  followUpDate?: string | null;
  followUpNote?: string | null;
  assignedTo?: string | null;
  noteBody?: string | null;
  actor: AdminUser;
}) {
  const updates: string[] = [];
  const params: DbParam[] = [];
  const now = new Date().toISOString();

  if (input.status !== undefined) {
    if (!isValidLeadStatus(input.status)) {
      return { ok: false as const, error: 'Invalid lead status.' };
    }
  }
  let followUpDate: string | null | undefined;
  if (input.followUpDate !== undefined) {
    if (input.followUpDate === null || input.followUpDate === '') {
      followUpDate = null;
    } else if (/^\d{4}-\d{2}-\d{2}$/.test(input.followUpDate) && !Number.isNaN(Date.parse(input.followUpDate))) {
      followUpDate = input.followUpDate;
    } else {
      return { ok: false as const, error: 'Follow-up date must use YYYY-MM-DD.' };
    }
  }

  const outcome = await dbTransaction(async (q) => {
    const lead = await q.get<LeadRow>('SELECT * FROM leads WHERE id = ?', [input.id]);
    if (!lead) return { ok: false as const, error: 'Lead not found.' };

    if (input.status !== undefined && input.status !== lead.status) {
      updates.push('status = ?');
      params.push(input.status);
      const fromStatus = mapLegacyStatus(lead.status);
      await q.run(
        `INSERT INTO lead_status_history (lead_id, from_status, to_status, changed_by, note, created_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [lead.id, fromStatus, input.status, input.actor.email, null, now]
      );
    }
    if (followUpDate !== undefined) {
      updates.push('follow_up_date = ?');
      params.push(followUpDate);
    }
    if (input.followUpNote !== undefined) {
      updates.push('follow_up_note = ?');
      params.push((input.followUpNote || '').trim().slice(0, 500) || null);
    }
    if (input.assignedTo !== undefined) {
      updates.push('assigned_to = ?');
      params.push((input.assignedTo || '').trim().slice(0, 160) || null);
    }
    if (input.noteBody !== undefined) {
      const body = (input.noteBody || '').trim().slice(0, 2000);
      if (!body) return { ok: false as const, error: 'Note cannot be empty.' };
      await q.run(
        `INSERT INTO lead_notes (lead_id, admin_id, author_email, body, created_at) VALUES (?, ?, ?, ?, ?)`,
        [lead.id, input.actor.userId, input.actor.email, body, now]
      );
    }

    if (updates.length === 0) return { ok: false as const, error: 'No updates provided.' };
    updates.push('updated_at = ?');
    params.push(now, input.id);
    await q.run(`UPDATE leads SET ${updates.join(', ')} WHERE id = ?`, params);
    return { ok: true as const };
  });

  if (!outcome.ok) return outcome;
  const detail = await getLeadDetail(input.id);
  return { ok: true as const, detail };
}

export async function createChatbotLead(input: {
  sessionId: string;
  name?: string | null;
  email?: string | null;
  phone?: string | null;
  service?: string | null;
  message?: string | null;
  status: 'new' | 'qualified';
}) {
  const now = new Date().toISOString();
  const result = await dbTransaction(async (q) => {
    const existing = await q.get<LeadRow>('SELECT * FROM leads WHERE chat_session_id = ? ORDER BY id ASC LIMIT 1', [
      input.sessionId
    ]);
    if (existing) {
      return { lead: existing, duplicate: true, notificationIds: [] as number[] };
    }

    const inserted = await q.get<{ id: number }>(
      `INSERT INTO leads
        (chat_session_id, name, email, phone, service, message, source, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, 'chatbot', ?, ?, ?) RETURNING id`,
      [
        input.sessionId,
        input.name || null,
        input.email || null,
        input.phone || null,
        input.service || null,
        (input.message || '').slice(0, 2000) || null,
        input.status,
        now,
        now
      ]
    );
    const leadId = Number(inserted?.id);
    await q.run(
      `INSERT INTO lead_status_history (lead_id, from_status, to_status, changed_by, note, created_at)
       VALUES (?, NULL, ?, 'chatbot', ?, ?)`,
      [leadId, input.status, 'Lead captured by Scalekit Assistant with visitor consent.', now]
    );
    if (input.status === 'qualified') {
      await q.run("UPDATE chat_sessions SET status = 'qualified', last_seen = ? WHERE id = ?", [now, input.sessionId]);
    }

    const lead = await q.get<LeadRow>('SELECT * FROM leads WHERE id = ?', [leadId]);
    let notificationIds: number[] = [];
    if (input.status === 'qualified' && lead) {
      const notificationId = await createQualifiedLeadNotification(q, lead);
      notificationIds = [notificationId];
    }
    return { lead: lead as LeadRow, duplicate: false, notificationIds };
  });

  if (result.notificationIds.length) {
    try {
      await processNotifications(result.notificationIds);
    } catch (error) {
      console.error('[leads] qualified lead notification failed', error instanceof Error ? error.message : 'unknown');
    }
  }
  return result;
}

export async function getLeadSources() {
  const rows = await dbAll<{ source: string }>('SELECT DISTINCT source FROM leads ORDER BY source ASC');
  return rows.map((row) => row.source);
}

export async function listAdminAssignees() {
  return dbAll<{ user_id: string; email: string; name: string; role: string }>(
    "SELECT user_id, COALESCE(email, user_id) AS email, name, role FROM profiles WHERE status = 'active' ORDER BY name ASC"
  );
}
