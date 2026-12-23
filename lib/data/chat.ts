import 'server-only';
import { dbAll, dbGet, dbRun, type DbParam } from '@/lib/db';
import type { ChatLang } from '@/lib/chat/types';

export type ChatSessionRow = {
  id: string;
  lang: string;
  status: string;
  last_intent: string | null;
  created_at: string | Date;
  last_seen: string | Date;
};

export type ChatMessageRow = {
  id: number;
  session_id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  intent: string | null;
  engine: string | null;
  provider: string | null;
  provider_model: string | null;
  provider_status: number | null;
  fallback_reason: string | null;
  latency_ms: number | null;
  lang: string | null;
  created_at: string | Date;
};

export async function ensureChatSession(id: string, lang: ChatLang) {
  const now = new Date().toISOString();
  const existing = await dbGet<{ id: string }>('SELECT id FROM chat_sessions WHERE id = ?', [id]);
  if (existing) {
    await dbRun('UPDATE chat_sessions SET last_seen = ?, lang = ? WHERE id = ?', [now, lang, id]);
    return;
  }
  await dbRun(
    `INSERT INTO chat_sessions (id, lang, status, created_at, last_seen) VALUES (?, ?, 'open', ?, ?)`,
    [id, lang, now, now]
  );
}

export async function saveChatMessage(input: {
  sessionId: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  intent?: string | null;
  engine?: string | null;
  provider?: string | null;
  providerModel?: string | null;
  providerStatus?: number | null;
  fallbackReason?: string | null;
  latencyMs?: number | null;
  lang: string;
}) {
  await dbRun(
    `INSERT INTO chat_messages
      (session_id, role, content, intent, engine, provider, provider_model, provider_status, fallback_reason, latency_ms, lang, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      input.sessionId,
      input.role,
      input.content.slice(0, 8000),
      input.intent ?? null,
      input.engine ?? null,
      input.provider ?? null,
      input.providerModel ?? null,
      input.providerStatus ?? null,
      input.fallbackReason ?? null,
      input.latencyMs ?? null,
      input.lang,
      new Date().toISOString()
    ]
  );
  await dbRun('UPDATE chat_sessions SET last_seen = ? WHERE id = ?', [new Date().toISOString(), input.sessionId]);
}

export async function recentChatMessages(sessionId: string, limit = 8) {
  const rows = await dbAll<{ role: 'user' | 'assistant'; content: string }>(
    `SELECT role, content FROM chat_messages
     WHERE session_id = ? AND role IN ('user','assistant') ORDER BY id DESC LIMIT ?`,
    [sessionId, limit]
  );
  return rows.reverse();
}

export async function updateChatSessionStatus(sessionId: string, status: 'open' | 'handoff' | 'qualified' | 'closed') {
  await dbRun('UPDATE chat_sessions SET status = ?, last_seen = ? WHERE id = ?', [
    status,
    new Date().toISOString(),
    sessionId
  ]);
}

export async function listChatSessions(params: {
  search?: string;
  status?: string;
  page?: number;
  pageSize?: number;
}) {
  const page = Math.max(1, Number(params.page) || 1);
  const pageSize = Math.min(100, Math.max(1, Number(params.pageSize) || 20));
  const offset = (page - 1) * pageSize;
  const conditions: string[] = [];
  const values: DbParam[] = [];

  const search = (params.search || '').trim().slice(0, 100);
  if (search) {
    const q = `%${search.toLowerCase()}%`;
    conditions.push(
      `(lower(s.id) LIKE ? OR lower(COALESCE(l.name,'')) LIKE ? OR lower(COALESCE(l.email,'')) LIKE ? OR EXISTS (SELECT 1 FROM chat_messages m WHERE m.session_id = s.id AND lower(m.content) LIKE ?))`
    );
    values.push(q, q, q, q);
  }
  if (params.status && ['open', 'handoff', 'qualified', 'closed'].includes(params.status)) {
    conditions.push('s.status = ?');
    values.push(params.status);
  }
  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const totalRow = await dbGet<{ count: number }>(
    `SELECT COUNT(*) AS count FROM chat_sessions s LEFT JOIN leads l ON l.chat_session_id = s.id ${where}`,
    values
  );
  const sessions = await dbAll<Record<string, unknown>>(
    `SELECT s.*,
       (SELECT COUNT(*) FROM chat_messages m WHERE m.session_id = s.id) AS message_count,
       (SELECT m.content FROM chat_messages m WHERE m.session_id = s.id ORDER BY m.id DESC LIMIT 1) AS last_message,
       (SELECT m.engine FROM chat_messages m WHERE m.session_id = s.id AND m.role = 'assistant' ORDER BY m.id DESC LIMIT 1) AS last_engine,
       (SELECT m.created_at FROM chat_messages m WHERE m.session_id = s.id ORDER BY m.id DESC LIMIT 1) AS last_message_at,
       l.id AS lead_id, l.name AS lead_name, l.email AS lead_email, l.phone AS lead_phone, l.status AS lead_status
     FROM chat_sessions s
     LEFT JOIN leads l ON l.chat_session_id = s.id
     ${where}
     ORDER BY s.last_seen DESC
     LIMIT ? OFFSET ?`,
    [...values, pageSize, offset]
  );
  const statusRows = await dbAll<{ status: string; count: number }>(
    'SELECT status, COUNT(*) AS count FROM chat_sessions GROUP BY status'
  );
  const statusCounts: Record<string, number> = { open: 0, handoff: 0, qualified: 0, closed: 0 };
  for (const row of statusRows) statusCounts[row.status] = Number(row.count);

  return {
    sessions,
    total: Number(totalRow?.count ?? 0),
    page,
    pageSize,
    statusCounts
  };
}

export async function getChatSessionDetail(sessionId: string) {
  const session = await dbGet<ChatSessionRow>('SELECT * FROM chat_sessions WHERE id = ?', [sessionId]);
  if (!session) return null;
  const messages = await dbAll<ChatMessageRow>(
    'SELECT * FROM chat_messages WHERE session_id = ? ORDER BY id ASC LIMIT 500',
    [sessionId]
  );
  const lead = await dbGet<Record<string, unknown>>(
    'SELECT * FROM leads WHERE chat_session_id = ? ORDER BY id ASC LIMIT 1',
    [sessionId]
  );
  return { session, messages, lead: lead || null };
}

export async function deleteChatSession(sessionId: string) {
  const res = await dbRun('DELETE FROM chat_sessions WHERE id = ?', [sessionId]);
  return res.rowCount > 0;
}

export async function getChatStats() {
  const sessionCount = await dbGet<{ count: number }>('SELECT COUNT(*) AS count FROM chat_sessions');
  const handoffCount = await dbGet<{ count: number }>(
    "SELECT COUNT(*) AS count FROM chat_sessions WHERE status = 'handoff'"
  );
  const qualifiedCount = await dbGet<{ count: number }>(
    "SELECT COUNT(*) AS count FROM chat_sessions WHERE status = 'qualified'"
  );
  const messageCount = await dbGet<{ count: number }>('SELECT COUNT(*) AS count FROM chat_messages');
  const engines = await dbAll<{ engine: string | null; count: number }>(
    "SELECT engine, COUNT(*) AS count FROM chat_messages WHERE role = 'assistant' GROUP BY engine"
  );
  const engineCounts: Record<string, number> = { llm: 0, studio: 0, handoff: 0 };
  for (const row of engines) engineCounts[row.engine || 'unknown'] = Number(row.count);
  return {
    sessions: Number(sessionCount?.count ?? 0),
    handoffs: Number(handoffCount?.count ?? 0),
    qualified: Number(qualifiedCount?.count ?? 0),
    messages: Number(messageCount?.count ?? 0),
    engineCounts
  };
}
