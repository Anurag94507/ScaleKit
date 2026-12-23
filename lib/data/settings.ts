import 'server-only';
import { dbAll, dbGet, dbRun, parseJson, isPostgres, toIso } from '@/lib/db';
import { emailConfig } from '@/lib/email';
import { getChatStats } from '@/lib/data/chat';

const DEFAULT_SETTINGS: Record<string, unknown> = {
  retention_days: 365,
  privacy_notice:
    'We collect the details you submit in the project brief or chatbot so we can respond to your enquiry. We never sell your data. Contact us to request access or deletion.',
  chat_lead_capture_enabled: true
};

export async function getAppSettings(): Promise<Record<string, unknown>> {
  const rows = await dbAll<{ key: string; value: unknown }>('SELECT key, value FROM app_settings');
  const result: Record<string, unknown> = { ...DEFAULT_SETTINGS };
  for (const row of rows) {
    result[row.key] = parseJson(row.value, row.value);
  }
  return result;
}

export async function updateAppSettings(updates: Record<string, unknown>) {
  const allowed: Record<string, (value: unknown) => unknown | { error: string }> = {
    retention_days: (value) => {
      const days = Number(value);
      if (!Number.isFinite(days) || days < 30 || days > 3650) return { error: 'Retention must be between 30 and 3650 days.' };
      return Math.floor(days);
    },
    privacy_notice: (value) => {
      if (typeof value !== 'string') return { error: 'Privacy notice must be text.' };
      const cleaned = value.trim().slice(0, 5000);
      if (cleaned.length < 20) return { error: 'Privacy notice must be at least 20 characters.' };
      return cleaned;
    },
    chat_lead_capture_enabled: (value) => Boolean(value)
  };

  const applied: Record<string, unknown> = {};
  for (const [key, raw] of Object.entries(updates)) {
    const validator = allowed[key];
    if (!validator) return { ok: false as const, error: `Unknown setting: ${key}` };
    const validated = validator(raw);
    if (validated && typeof validated === 'object' && 'error' in (validated as Record<string, unknown>)) {
      return { ok: false as const, error: String((validated as { error: string }).error) };
    }
    applied[key] = validated;
  }
  if (Object.keys(applied).length === 0) return { ok: false as const, error: 'No settings provided.' };

  const now = new Date().toISOString();
  for (const [key, value] of Object.entries(applied)) {
    await dbRun(
      `INSERT INTO app_settings (key, value, updated_at) VALUES (?, ?, ?)
       ON CONFLICT (key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
      [key, JSON.stringify(value), now]
    );
  }
  return { ok: true as const, settings: await getAppSettings() };
}

export async function getOverviewStats() {
  const count = async (sql: string, params: unknown[] = []) => {
    const row = await dbGet<{ count: number }>(sql, params as never[]);
    return Number(row?.count ?? 0);
  };

  const since7 = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
  const since30 = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
  const dateFilter7 = isPostgres() ? 'created_at >= ?' : 'datetime(created_at) >= datetime(?)';
  const dateFilter30 = isPostgres() ? 'created_at >= ?' : 'datetime(created_at) >= datetime(?)';
  const today = new Date().toISOString().slice(0, 10);

  const totalInquiries = await count('SELECT COUNT(*) AS count FROM inquiries');
  const inquiries7 = await count(`SELECT COUNT(*) AS count FROM inquiries WHERE ${dateFilter7}`, [since7]);
  const inquiries30 = await count(`SELECT COUNT(*) AS count FROM inquiries WHERE ${dateFilter30}`, [since30]);

  const statusRows = await dbAll<{ status: string; count: number }>(
    'SELECT status, COUNT(*) AS count FROM leads GROUP BY status'
  );
  const leadStatusCounts: Record<string, number> = {
    new: 0, contacted: 0, qualified: 0, proposal_sent: 0, converted: 0, closed: 0
  };
  for (const row of statusRows) leadStatusCounts[row.status] = Number(row.count);
  const totalLeads = Object.values(leadStatusCounts).reduce((sum, value) => sum + value, 0);
  const openLeads = leadStatusCounts.new + leadStatusCounts.contacted + leadStatusCounts.qualified + leadStatusCounts.proposal_sent;

  const followUpsDue = await count(
    "SELECT COUNT(*) AS count FROM leads WHERE follow_up_date IS NOT NULL AND follow_up_date <= ? AND status NOT IN ('converted','closed')",
    [today]
  );

  const chat = await getChatStats();
  const clients = await count('SELECT COUNT(*) AS count FROM clients');
  const activeClients = await count("SELECT COUNT(*) AS count FROM clients WHERE status = 'active'");
  const projects = await count('SELECT COUNT(*) AS count FROM projects');
  const activeProjects = await count("SELECT COUNT(*) AS count FROM projects WHERE status NOT IN ('closed','on_hold')");
  const consultations = await count('SELECT COUNT(*) AS count FROM consultations');
  const pendingConsultations = await count("SELECT COUNT(*) AS count FROM consultations WHERE status = 'pending'");
  const portfolioPublished = await count('SELECT COUNT(*) AS count FROM portfolio_projects WHERE published = ?', [true]);
  const portfolioTotal = await count('SELECT COUNT(*) AS count FROM portfolio_projects');
  const knowledgePublished = await count('SELECT COUNT(*) AS count FROM knowledge_documents WHERE published = ?', [true]);
  const knowledgeTotal = await count('SELECT COUNT(*) AS count FROM knowledge_documents');
  const unreadNotifications = await count('SELECT COUNT(*) AS count FROM notifications WHERE read_at IS NULL');
  const followUps = await dbAll<Record<string, unknown>>(
    `SELECT l.id, l.name, l.email, l.phone, l.service, l.status, l.follow_up_date, l.follow_up_note
     FROM leads l
     WHERE l.follow_up_date IS NOT NULL AND l.follow_up_date <= ? AND l.status NOT IN ('converted','closed')
     ORDER BY l.follow_up_date ASC LIMIT 8`,
    [today]
  );

  const deliveryRows = await dbAll<{ status: string; count: number }>(
    'SELECT status, COUNT(*) AS count FROM notification_deliveries GROUP BY status'
  );
  const deliveries: Record<string, number> = { pending: 0, sent: 0, failed: 0, skipped: 0 };
  for (const row of deliveryRows) deliveries[row.status] = Number(row.count);

  const recentInquiries = await dbAll<Record<string, unknown>>(
    `SELECT i.id, i.reference, i.name, i.email, i.service, i.budget, i.status, i.created_at,
            l.status AS lead_status, l.id AS lead_id
     FROM inquiries i LEFT JOIN leads l ON l.inquiry_id = i.id
     ORDER BY i.created_at DESC, i.id DESC LIMIT 5`
  );
  const recentLeads = await dbAll<Record<string, unknown>>(
    `SELECT l.id, l.name, l.email, l.service, l.source, l.status, l.follow_up_date, l.created_at
     FROM leads l ORDER BY l.created_at DESC, l.id DESC LIMIT 5`
  );
  const recentNotifications = await dbAll<Record<string, unknown>>(
    'SELECT id, type, title, body, link, read_at, created_at FROM notifications ORDER BY created_at DESC, id DESC LIMIT 5'
  );

  const lastDiag = await dbGet<Record<string, unknown>>(
    'SELECT provider, model, operation, status_code, ok, error_code, error_message, latency_ms, created_at FROM llm_diagnostics ORDER BY id DESC LIMIT 1'
  );
  const diagSince = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const llmSuccess24h = await count(
    `SELECT COUNT(*) AS count FROM llm_diagnostics WHERE ok = ? AND ${isPostgres() ? 'created_at >= ?' : 'datetime(created_at) >= datetime(?)'}`,
    [true, diagSince]
  );
  const llmFailure24h = await count(
    `SELECT COUNT(*) AS count FROM llm_diagnostics WHERE ok = ? AND ${isPostgres() ? 'created_at >= ?' : 'datetime(created_at) >= datetime(?)'}`,
    [false, diagSince]
  );

  const config = emailConfig();
  const geminiModels = getGeminiModelChain();

  return {
    database: isPostgres() ? 'postgres' : 'sqlite',
    generatedAt: new Date().toISOString(),
    totals: {
      totalInquiries,
      inquiries7,
      inquiries30,
      totalLeads,
      openLeads,
      followUpsDue,
      clients,
      activeClients,
      projects,
      activeProjects,
      consultations,
      pendingConsultations,
      portfolioPublished,
      portfolioTotal,
      knowledgePublished,
      knowledgeTotal,
      unreadNotifications,
      conversionRate: totalLeads > 0 ? Math.round((leadStatusCounts.converted / totalLeads) * 1000) / 10 : null
    },
    leadStatusCounts,
    chat,
    deliveries,
    recentInquiries: recentInquiries.map((row) => ({
      ...row,
      created_at: toIso(row.created_at)
    })),
    recentLeads: recentLeads.map((row) => ({
      ...row,
      created_at: toIso(row.created_at)
    })),
    recentNotifications: recentNotifications.map((row) => ({
      ...row,
      created_at: toIso(row.created_at)
    })),
    followUps,
    llm: {
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
      models: geminiModels,
      lastAttempt: lastDiag || null,
      success24h: llmSuccess24h,
      failure24h: llmFailure24h
    },
    email: {
      configured: config.configured,
      hasApiKey: config.hasApiKey,
      hasFrom: config.hasFrom,
      hasOwner: config.hasOwner,
      from: config.from,
      ownerEmail: config.ownerEmail
    }
  };
}

export function getGeminiModelChain(): string[] {
  const primary = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
  const fallbacks = (process.env.GEMINI_FALLBACK_MODELS || 'gemini-3.5-flash-lite,gemini-3.5-flash,gemini-flash-lite-latest')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
  return Array.from(new Set([primary, ...fallbacks]));
}

export async function listAuditLogs(limit = 60) {
  const capped = Math.min(200, Math.max(1, limit));
  const rows = await dbAll<Record<string, unknown>>(
    'SELECT id, admin_id, actor_email, action, resource, resource_id, details, created_at FROM audit_logs ORDER BY created_at DESC, id DESC LIMIT ?',
    [capped]
  );
  return rows.map((row) => ({
    ...row,
    details: parseJson(row.details, {}),
    created_at: toIso(row.created_at)
  }));
}

export async function listAdminProfiles() {
  return dbAll<{ id: number; user_id: string; email: string; name: string; role: string; status: string; last_login_at: string | null; created_at: string }>(
    'SELECT id, user_id, COALESCE(email, user_id) AS email, name, role, status, last_login_at, created_at FROM profiles ORDER BY id ASC'
  );
}

export async function recordLlmDiagnostic(input: {
  provider: string;
  model?: string | null;
  operation?: string;
  statusCode?: number | null;
  ok: boolean;
  errorCode?: string | null;
  errorMessage?: string | null;
  latencyMs?: number | null;
}) {
  try {
    await dbRun(
      `INSERT INTO llm_diagnostics (provider, model, operation, status_code, ok, error_code, error_message, latency_ms, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        input.provider,
        input.model ?? null,
        input.operation || 'chat',
        input.statusCode ?? null,
        input.ok,
        input.errorCode ?? null,
        (input.errorMessage || '').slice(0, 500) || null,
        input.latencyMs ?? null,
        new Date().toISOString()
      ]
    );
  } catch (error) {
    console.error('[llm] diagnostic write failed', error instanceof Error ? error.message : 'unknown');
  }
}

export async function listLlmDiagnostics(limit = 25) {
  const capped = Math.min(100, Math.max(1, limit));
  return dbAll<Record<string, unknown>>(
    'SELECT id, provider, model, operation, status_code, ok, error_code, error_message, latency_ms, created_at FROM llm_diagnostics ORDER BY id DESC LIMIT ?',
    [capped]
  );
}
