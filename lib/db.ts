import 'server-only';
import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';

type Db = Database.Database;

declare global {
  // eslint-disable-next-line no-var
  var __scalekitDb: Db | undefined;
}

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

function createDb() {
  const dbPath =
    process.env.DATABASE_PATH || path.join(process.cwd(), 'data', 'scalekit.db');
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });

  const database = new Database(dbPath);
  database.pragma('journal_mode = WAL');
  database.pragma('foreign_keys = ON');
  database.exec(`
    CREATE TABLE IF NOT EXISTS inquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reference TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT,
      company TEXT,
      service TEXT NOT NULL,
      budget TEXT NOT NULL,
      timeline TEXT NOT NULL,
      message TEXT NOT NULL,
      source TEXT NOT NULL DEFAULT 'website',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_inquiries_created ON inquiries(created_at DESC);

    CREATE TABLE IF NOT EXISTS chat_sessions (
      id TEXT PRIMARY KEY,
      lang TEXT NOT NULL DEFAULT 'en',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      last_seen TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS chat_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id TEXT NOT NULL REFERENCES chat_sessions(id) ON DELETE CASCADE,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      intent TEXT,
      engine TEXT,
      lang TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_chat_messages_session ON chat_messages(session_id);

    CREATE TABLE IF NOT EXISTS rate_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      scope TEXT NOT NULL,
      key TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_rate_lookup ON rate_events(scope, key, created_at);

    -- Phase 9: Full schema expansion
    CREATE TABLE IF NOT EXISTS profiles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'admin',
      status TEXT NOT NULL DEFAULT 'active',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS services (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      deliverables TEXT NOT NULL DEFAULT '[]',
      pricing TEXT,
      active INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS leads (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      inquiry_id INTEGER REFERENCES inquiries(id) ON DELETE SET NULL,
      assigned_to TEXT,
      source TEXT NOT NULL DEFAULT 'website',
      status TEXT NOT NULL DEFAULT 'new',
      follow_up_date TEXT,
      notes TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_leads_status ON leads(status);
    CREATE INDEX IF NOT EXISTS idx_leads_inquiry ON leads(inquiry_id);

    CREATE TABLE IF NOT EXISTS clients (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      organization TEXT,
      email TEXT,
      phone TEXT,
      status TEXT NOT NULL DEFAULT 'active',
      notes TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      client_id INTEGER REFERENCES clients(id) ON DELETE SET NULL,
      name TEXT NOT NULL,
      services TEXT NOT NULL DEFAULT '[]',
      scope TEXT,
      status TEXT NOT NULL DEFAULT 'discovery',
      timeline TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS portfolio_projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT NOT NULL,
      image TEXT,
      case_study TEXT,
      is_concept INTEGER NOT NULL DEFAULT 1,
      published INTEGER NOT NULL DEFAULT 0,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS consultations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      inquiry_id INTEGER REFERENCES inquiries(id) ON DELETE SET NULL,
      preferred_date TEXT,
      preferred_time TEXT,
      contact_details TEXT,
      status TEXT NOT NULL DEFAULT 'pending',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS knowledge_documents (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'general',
      content TEXT NOT NULL,
      version INTEGER NOT NULL DEFAULT 1,
      published INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS knowledge_chunks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      document_id INTEGER NOT NULL REFERENCES knowledge_documents(id) ON DELETE CASCADE,
      content TEXT NOT NULL,
      metadata TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_chunks_doc ON knowledge_chunks(document_id);

    CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      admin_id TEXT,
      action TEXT NOT NULL,
      resource TEXT,
      details TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_logs(created_at DESC);

    CREATE TABLE IF NOT EXISTS admin_sessions (
      id TEXT PRIMARY KEY,
      admin_id TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  return database;
}

export function getDb() {
  if (!global.__scalekitDb) {
    global.__scalekitDb = createDb();
  }
  return global.__scalekitDb;
}

export function createInquiry(input: InquiryInput) {
  const db = getDb();
  const stamp = new Date()
    .toISOString()
    .replace(/[-:TZ.]/g, '')
    .slice(2, 14);
  const reference = `SK-${stamp}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

  const result = db
    .prepare(
      `INSERT INTO inquiries
        (reference, name, email, phone, company, service, budget, timeline, message)
       VALUES
        (@reference, @name, @email, @phone, @company, @service, @budget, @timeline, @message)`
    )
    .run({ reference, ...input });

  return { id: Number(result.lastInsertRowid), reference };
}

export function ensureChatSession(id: string, lang: string) {
  getDb()
    .prepare(
      `INSERT INTO chat_sessions (id, lang) VALUES (?, ?)
       ON CONFLICT(id) DO UPDATE SET last_seen = datetime('now'), lang = excluded.lang`
    )
    .run(id, lang);
}

export function saveChatMessage(input: {
  sessionId: string;
  role: 'user' | 'assistant';
  content: string;
  intent?: string | null;
  engine?: string | null;
  lang: string;
}) {
  getDb()
    .prepare(
      `INSERT INTO chat_messages (session_id, role, content, intent, engine, lang)
       VALUES (@sessionId, @role, @content, @intent, @engine, @lang)`
    )
    .run({
      intent: null,
      engine: null,
      ...input
    });
}

export function recentChatMessages(sessionId: string, limit = 8) {
  return getDb()
    .prepare(
      `SELECT role, content FROM chat_messages
       WHERE session_id = ? ORDER BY id DESC LIMIT ?`
    )
    .all(sessionId, limit)
    .reverse() as { role: 'user' | 'assistant'; content: string }[];
}

export function checkRateLimit(
  scope: string,
  key: string,
  limit: number,
  windowMs: number
) {
  const db = getDb();
  const now = Date.now();
  const cutoff = now - windowMs;

  const result = db.transaction(() => {
    db.prepare('DELETE FROM rate_events WHERE created_at < ?').run(now - 60 * 60 * 1000);
    const row = db
      .prepare(
        `SELECT COUNT(*) AS count FROM rate_events
         WHERE scope = ? AND key = ? AND created_at >= ?`
      )
      .get(scope, key, cutoff) as { count: number };

    if (row.count >= limit) {
      return { allowed: false, remaining: 0 };
    }

    db.prepare(
      'INSERT INTO rate_events (scope, key, created_at) VALUES (?, ?, ?)'
    ).run(scope, key, now);

    return { allowed: true, remaining: Math.max(0, limit - row.count - 1) };
  })();

  return result;
}
