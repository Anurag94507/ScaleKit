import 'server-only';
import crypto from 'node:crypto';
import { dbAll, dbGet, dbRun, dbTransaction, isPostgres, type DbParam } from '@/lib/db';
import { createInquiryNotifications, processNotifications } from '@/lib/notifications';

export type InquiryInput = {
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  service: string;
  budget: string;
  timeline: string;
  message: string;
};

export type InquiryRow = InquiryInput & {
  id: number;
  reference: string;
  source: string;
  status: string;
  created_at: string | Date;
  updated_at: string | Date;
};

export type InquiryListRow = InquiryRow & {
  lead_id: number | null;
  lead_status: string | null;
  lead_source: string | null;
  lead_follow_up_date: string | null;
  delivery_summary?: string | null;
};

const SORT_COLUMNS: Record<string, string> = {
  created_at: 'i.created_at',
  updated_at: 'i.updated_at',
  name: 'i.name',
  email: 'i.email',
  service: 'i.service',
  status: 'i.status',
  reference: 'i.reference'
};

export function inquiryDedupeHash(input: Pick<InquiryInput, 'email' | 'service' | 'budget' | 'timeline' | 'message'>) {
  const normalized = [
    input.email.trim().toLowerCase(),
    input.service.trim().toLowerCase(),
    input.budget.trim().toLowerCase(),
    input.timeline.trim().toLowerCase(),
    input.message.trim().toLowerCase().replace(/\s+/g, ' ')
  ].join('|');
  return crypto.createHash('sha256').update(normalized).digest('hex');
}

function makeReference() {
  const stamp = new Date().toISOString().replace(/[-:TZ.]/g, '').slice(2, 14);
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase().slice(0, 4);
  return `SK-${stamp}-${suffix}`;
}

export type CreateInquiryResult = {
  inquiry: InquiryRow;
  leadId: number | null;
  duplicate: boolean;
  notificationIds: number[];
};

/**
 * Store the inquiry, its lead, and pending notifications in ONE transaction.
 * Idempotency key prevents double-click retries; a 10-minute fingerprint check
 * catches repeated identical submissions without a key.
 */
export async function createInquiry(
  input: InquiryInput,
  options: { idempotencyKey?: string | null; ipHash?: string | null } = {}
): Promise<CreateInquiryResult> {
  const idempotencyKey =
    typeof options.idempotencyKey === 'string' && /^[a-zA-Z0-9_-]{8,80}$/.test(options.idempotencyKey)
      ? options.idempotencyKey
      : null;
  const dedupeHash = inquiryDedupeHash(input);
  const now = new Date();
  const nowIso = now.toISOString();
  const cutoffIso = new Date(now.getTime() - 10 * 60 * 1000).toISOString();

  const result = await dbTransaction(async (q) => {
    if (idempotencyKey) {
      const existing = await q.get<InquiryRow>('SELECT * FROM inquiries WHERE idempotency_key = ? LIMIT 1', [
        idempotencyKey
      ]);
      if (existing) {
        const lead = await q.get<{ id: number }>(
          'SELECT id FROM leads WHERE inquiry_id = ? ORDER BY id ASC LIMIT 1',
          [existing.id]
        );
        return { inquiry: existing, leadId: lead ? Number(lead.id) : null, duplicate: true, notificationIds: [] };
      }
    }

    const recentSql = isPostgres()
      ? 'SELECT * FROM inquiries WHERE dedupe_hash = ? AND created_at >= ? ORDER BY id DESC LIMIT 1'
      : "SELECT * FROM inquiries WHERE dedupe_hash = ? AND datetime(created_at) >= datetime(?) ORDER BY id DESC LIMIT 1";
    const recent = await q.get<InquiryRow>(recentSql, [dedupeHash, cutoffIso]);
    if (recent) {
      const lead = await q.get<{ id: number }>(
        'SELECT id FROM leads WHERE inquiry_id = ? ORDER BY id ASC LIMIT 1',
        [recent.id]
      );
      return { inquiry: recent, leadId: lead ? Number(lead.id) : null, duplicate: true, notificationIds: [] };
    }

    let reference = makeReference();
    for (let attempt = 0; attempt < 8; attempt += 1) {
      const clash = await q.get<{ id: number }>('SELECT id FROM inquiries WHERE reference = ? LIMIT 1', [reference]);
      if (!clash) break;
      reference = makeReference();
    }

    const insertedInquiry = await q.get<{ id: number }>(
      `INSERT INTO inquiries
        (reference, name, email, phone, company, service, budget, timeline, message, source, status,
         idempotency_key, dedupe_hash, ip_hash, consent, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'website', 'new', ?, ?, ?, ?, ?, ?)
       RETURNING id`,
      [
        reference,
        input.name,
        input.email,
        input.phone,
        input.company,
        input.service,
        input.budget,
        input.timeline,
        input.message,
        idempotencyKey,
        dedupeHash,
        options.ipHash || null,
        true,
        nowIso,
        nowIso
      ]
    );
    const inquiryId = Number(insertedInquiry?.id);

    const insertedLead = await q.get<{ id: number }>(
      `INSERT INTO leads
        (inquiry_id, name, email, phone, company, service, budget, timeline, message, source, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'website', 'new', ?, ?)
       RETURNING id`,
      [
        inquiryId,
        input.name,
        input.email,
        input.phone,
        input.company,
        input.service,
        input.budget,
        input.timeline,
        input.message,
        nowIso,
        nowIso
      ]
    );
    const leadId = Number(insertedLead?.id);

    const notificationIds = await createInquiryNotifications(q, {
      id: inquiryId,
      reference,
      name: input.name,
      email: input.email,
      service: input.service,
      budget: input.budget
    });

    const inquiry = await q.get<InquiryRow>('SELECT * FROM inquiries WHERE id = ?', [inquiryId]);
    return {
      inquiry: inquiry as InquiryRow,
      leadId,
      duplicate: false,
      notificationIds
    };
  });

  // Email is attempted only AFTER the database commit. Failures are recorded.
  if (!result.duplicate && result.notificationIds.length) {
    try {
      await processNotifications(result.notificationIds);
    } catch (error) {
      console.error('[inquiry] notification processing failed', error instanceof Error ? error.message : 'unknown');
    }
  }

  return result;
}

type ListParams = {
  search?: string;
  status?: string;
  service?: string;
  source?: string;
  from?: string;
  to?: string;
  sort?: string;
  order?: string;
  page?: number;
  pageSize?: number;
  limit?: number;
};

function buildInquiryWhere(params: ListParams) {
  const conditions: string[] = [];
  const values: DbParam[] = [];
  const search = (params.search || '').trim().slice(0, 100);
  if (search) {
    const q = `%${search.toLowerCase()}%`;
    conditions.push(
      `(lower(i.name) LIKE ? OR lower(i.email) LIKE ? OR lower(COALESCE(i.company,'')) LIKE ? OR lower(i.reference) LIKE ? OR lower(i.service) LIKE ? OR lower(COALESCE(i.phone,'')) LIKE ?)`
    );
    values.push(q, q, q, q, q, q);
  }
  if (params.status && /^[a-z_]+$/.test(params.status)) {
    conditions.push('COALESCE(l.status, i.status) = ?');
    values.push(params.status);
  }
  if (params.service) {
    conditions.push('i.service = ?');
    values.push(params.service);
  }
  if (params.source) {
    conditions.push('i.source = ?');
    values.push(params.source);
  }
  if (params.from && /^\d{4}-\d{2}-\d{2}$/.test(params.from)) {
    conditions.push(isPostgres() ? 'i.created_at >= ?' : 'datetime(i.created_at) >= datetime(?)');
    values.push(params.from);
  }
  if (params.to && /^\d{4}-\d{2}-\d{2}$/.test(params.to)) {
    conditions.push(isPostgres() ? 'i.created_at < (?::date + INTERVAL \'1 day\')' : 'datetime(i.created_at) < datetime(?, \'+1 day\')');
    values.push(params.to);
  }
  return { where: conditions.length ? `WHERE ${conditions.join(' AND ')}` : '', values };
}

export async function listInquiries(params: ListParams) {
  const page = Math.max(1, Number(params.page) || 1);
  const pageSize = Math.min(100, Math.max(1, Number(params.pageSize) || 20));
  const limit = Math.min(5000, Math.max(1, Number(params.limit) || pageSize));
  const offset = (page - 1) * pageSize;
  const sortColumn = SORT_COLUMNS[params.sort || 'created_at'] || SORT_COLUMNS.created_at;
  const order = String(params.order || 'desc').toLowerCase() === 'asc' ? 'ASC' : 'DESC';
  const { where, values } = buildInquiryWhere(params);

  const baseFrom = `FROM inquiries i LEFT JOIN leads l ON l.inquiry_id = i.id`;
  const totalRow = await dbGet<{ count: number }>(`SELECT COUNT(DISTINCT i.id) AS count ${baseFrom} ${where}`, values);
  const rows = await dbAll<InquiryListRow>(
    `SELECT i.*, l.id AS lead_id, l.status AS lead_status, l.source AS lead_source, l.follow_up_date AS lead_follow_up_date
     ${baseFrom} ${where}
     ORDER BY ${sortColumn} ${order}, i.id ${order}
     LIMIT ? OFFSET ?`,
    [...values, limit, offset]
  );
  return {
    inquiries: rows,
    total: Number(totalRow?.count ?? 0),
    page,
    pageSize
  };
}

export async function getInquiryDetail(id: number) {
  const inquiry = await dbGet<InquiryRow>('SELECT * FROM inquiries WHERE id = ?', [id]);
  if (!inquiry) return null;
  const lead = await dbGet<Record<string, unknown>>(
    'SELECT * FROM leads WHERE inquiry_id = ? ORDER BY id ASC LIMIT 1',
    [id]
  );
  let notes: Record<string, unknown>[] = [];
  let history: Record<string, unknown>[] = [];
  let leadId: number | null = null;
  if (lead) {
    leadId = Number(lead.id);
    notes = await dbAll('SELECT * FROM lead_notes WHERE lead_id = ? ORDER BY created_at DESC, id DESC', [leadId]);
    history = await dbAll(
      'SELECT * FROM lead_status_history WHERE lead_id = ? ORDER BY created_at DESC, id DESC',
      [leadId]
    );
  }
  const deliveries = await dbAll(
    `SELECT d.* FROM notification_deliveries d
     JOIN notifications n ON n.id = d.notification_id
     WHERE n.related_inquiry_id = ? ORDER BY d.id ASC`,
    [id]
  );
  return { inquiry, lead, leadId, notes, history, deliveries };
}

export async function listInquiryServices() {
  const rows = await dbAll<{ service: string }>(
    'SELECT DISTINCT service FROM inquiries ORDER BY service ASC'
  );
  return rows.map((row) => row.service);
}

/**
 * Customer-data deletion workflow. Removes the customer's inquiries, leads,
 * notes, status history, linked chatbot sessions/messages, and consultations.
 */
export async function deleteCustomerData(inquiryId: number) {
  const inquiry = await dbGet<InquiryRow>('SELECT * FROM inquiries WHERE id = ?', [inquiryId]);
  if (!inquiry) return null;
  const email = inquiry.email.toLowerCase();

  return dbTransaction(async (q) => {
    const sessionRows = await q.all<{ chat_session_id: string }>(
      `SELECT DISTINCT chat_session_id FROM leads
       WHERE chat_session_id IS NOT NULL AND (inquiry_id = ? OR lower(email) = ?)`,
      [inquiry.id, email]
    );
    const sessionIds = sessionRows.map((row) => row.chat_session_id);

    let deletedSessions = 0;
    for (const sessionId of sessionIds) {
      const res = await q.run('DELETE FROM chat_sessions WHERE id = ?', [sessionId]);
      deletedSessions += res.rowCount;
    }

    const leadsResult = await q.run('DELETE FROM leads WHERE inquiry_id = ? OR lower(email) = ?', [inquiry.id, email]);
    const consultationsResult = await q.run('DELETE FROM consultations WHERE lower(COALESCE(email, \'\')) = ?', [email]);
    const inquiriesResult = await q.run('DELETE FROM inquiries WHERE id = ? OR lower(email) = ?', [inquiry.id, email]);
    const notesResult = await q.get<{ count: number }>(
      'SELECT COUNT(*) AS count FROM lead_notes WHERE lower(COALESCE(author_email, \'\')) = ?',
      [email]
    );

    return {
      email,
      reference: inquiry.reference,
      deletedInquiries: inquiriesResult.rowCount,
      deletedLeads: leadsResult.rowCount,
      deletedChatSessions: deletedSessions,
      deletedConsultations: consultationsResult.rowCount,
      remainingNotesWithCustomerEmail: Number(notesResult?.count ?? 0)
    };
  });
}

export async function runRetentionCleanup(retentionDays: number) {
  const days = Math.min(3650, Math.max(30, Math.floor(retentionDays)));
  const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
  return dbTransaction(async (q) => {
    const oldInquiries = await q.all<{ id: number; email: string }>(
      `SELECT id, email FROM inquiries WHERE ${isPostgres() ? 'created_at < ?' : 'datetime(created_at) < datetime(?)'}`,
      [cutoff]
    );
    let deletedInquiries = 0;
    for (const row of oldInquiries) {
      const res = await q.run('DELETE FROM inquiries WHERE id = ?', [row.id]);
      deletedInquiries += res.rowCount;
    }
    const oldSessions = await q.run(
      `DELETE FROM chat_sessions WHERE ${isPostgres() ? 'last_seen < ?' : 'datetime(last_seen) < datetime(?)'}
       AND id NOT IN (SELECT chat_session_id FROM leads WHERE chat_session_id IS NOT NULL)`,
      [cutoff]
    );
    const oldLeads = await q.run(
      `UPDATE leads SET email = NULL, phone = NULL, message = NULL
       WHERE inquiry_id IS NULL AND ${isPostgres() ? 'created_at < ?' : 'datetime(created_at) < datetime(?)'}`,
      [cutoff]
    );
    return {
      retentionDays: days,
      cutoff,
      deletedInquiries,
      deletedChatSessions: oldSessions.rowCount,
      anonymisedLeads: oldLeads.rowCount
    };
  });
}

export async function getInquiryDeliveryStatus(inquiryId: number) {
  return dbRun('SELECT 1 WHERE 1 = 0', []).then(() =>
    dbAll<{ status: string; count: number }>(
      `SELECT d.status, COUNT(*) AS count FROM notification_deliveries d
       JOIN notifications n ON n.id = d.notification_id
       WHERE n.related_inquiry_id = ? GROUP BY d.status`,
      [inquiryId]
    )
  );
}
