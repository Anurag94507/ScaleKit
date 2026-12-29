import 'server-only';
import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import { Pool, types as pgTypes } from 'pg';

export type DbDialect = 'postgres' | 'sqlite';
export type DbParam = string | number | boolean | null | Date | undefined | Record<string, unknown> | unknown[];

export interface Queryable {
  all<T = Record<string, unknown>>(sql: string, params?: DbParam[]): Promise<T[]>;
  get<T = Record<string, unknown>>(sql: string, params?: DbParam[]): Promise<T | undefined>;
  run(sql: string, params?: DbParam[]): Promise<{ rowCount: number }>;
}

export interface PgLikeClient {
  query(text: string, values?: unknown[]): Promise<{ rows: Record<string, unknown>[]; rowCount: number | null }>;
}

declare global {
  var __scalekitSqlite: Database.Database | undefined;
  var __scalekitPgPool: Pool | undefined;
  var __scalekitSqliteTx: Promise<unknown> | undefined;
}

// BIGINT (OID 20) arrives as a string from node-postgres. Our ids and counts
// fit safely in JS numbers, so parse them as numbers.
pgTypes.setTypeParser(20, (value: string) => Number(value));
pgTypes.setTypeParser(1700, (value: string) => Number(value));
// DATE (OID 1082) columns such as leads.follow_up_date must stay as
// "YYYY-MM-DD" strings, matching the SQLite TEXT behaviour and avoiding
// node-postgres converting them to time-zone-shifted Date objects.
pgTypes.setTypeParser(1082, (value: string) => value);

export function dbDialect(): DbDialect {
  return process.env.DATABASE_URL ? 'postgres' : 'sqlite';
}

export function isPostgres() {
  return dbDialect() === 'postgres';
}

// ---------------------------------------------------------------------------
// PostgreSQL
// ---------------------------------------------------------------------------
function getPool(): Pool {
  if (!global.__scalekitPgPool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) throw new Error('DATABASE_URL is not configured.');
    const isLocal = /localhost|127\.0\.0\.1/.test(connectionString);
    global.__scalekitPgPool = new Pool({
      connectionString,
      max: Number(process.env.DATABASE_POOL_MAX || 8),
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 10_000,
      ssl: isLocal ? undefined : { rejectUnauthorized: false }
    });
    global.__scalekitPgPool.on('error', (error) => {
      console.error('[db] idle PostgreSQL client error', error.message);
    });
  }
  return global.__scalekitPgPool;
}

/** Convert `?` placeholders to PostgreSQL `$1..$n`. */
export function toPgSql(sql: string) {
  let index = 0;
  return sql.replace(/\?/g, () => `$${++index}`);
}

function pgParams(params: DbParam[] = []) {
  return params.map((value) => {
    if (value === undefined) return null;
    if (value instanceof Date) return value;
    if (value !== null && typeof value === 'object') return JSON.stringify(value);
    return value;
  });
}

function pgQueryable(client: PgLikeClient): Queryable {
  return {
    async all<T>(sql: string, params: DbParam[] = []) {
      const result = await client.query(toPgSql(sql), pgParams(params));
      return result.rows as T[];
    },
    async get<T>(sql: string, params: DbParam[] = []) {
      const result = await client.query(toPgSql(sql), pgParams(params));
      return result.rows[0] as T | undefined;
    },
    async run(sql: string, params: DbParam[] = []) {
      const result = await client.query(toPgSql(sql), pgParams(params));
      return { rowCount: result.rowCount ?? 0 };
    }
  };
}

// ---------------------------------------------------------------------------
// SQLite
// ---------------------------------------------------------------------------
const SQLITE_COLUMN_UPGRADES: [table: string, column: string, ddl: string][] = [
  ['inquiries', 'status', "TEXT NOT NULL DEFAULT 'new'"],
  ['inquiries', 'idempotency_key', 'TEXT'],
  ['inquiries', 'dedupe_hash', 'TEXT'],
  ['inquiries', 'ip_hash', 'TEXT'],
  ['inquiries', 'consent', 'INTEGER NOT NULL DEFAULT 1'],
  ['inquiries', 'updated_at', 'TEXT'],
  ['chat_sessions', 'status', "TEXT NOT NULL DEFAULT 'open'"],
  ['chat_sessions', 'last_intent', 'TEXT'],
  ['chat_messages', 'provider', 'TEXT'],
  ['chat_messages', 'provider_model', 'TEXT'],
  ['chat_messages', 'provider_status', 'INTEGER'],
  ['chat_messages', 'fallback_reason', 'TEXT'],
  ['chat_messages', 'latency_ms', 'INTEGER'],
  ['leads', 'chat_session_id', 'TEXT'],
  ['leads', 'name', 'TEXT'],
  ['leads', 'email', 'TEXT'],
  ['leads', 'phone', 'TEXT'],
  ['leads', 'company', 'TEXT'],
  ['leads', 'service', 'TEXT'],
  ['leads', 'budget', 'TEXT'],
  ['leads', 'timeline', 'TEXT'],
  ['leads', 'message', 'TEXT'],
  ['leads', 'follow_up_note', 'TEXT'],
  ['leads', 'industry', 'TEXT'],
  ['leads', 'demo_slug', 'TEXT'],
  ['leads', 'service_slug', 'TEXT'],
  ['leads', 'source_page', 'TEXT'],
  ['leads', 'referrer', 'TEXT'],
  ['leads', 'consent_at', 'TEXT'],
  ['profiles', 'email', 'TEXT'],
  ['profiles', 'password_hash', 'TEXT'],
  ['profiles', 'last_login_at', 'TEXT'],
  ['consultations', 'name', 'TEXT'],
  ['consultations', 'email', 'TEXT'],
  ['consultations', 'phone', 'TEXT'],
  ['consultations', 'message', 'TEXT'],
  ['audit_logs', 'actor_email', 'TEXT'],
  ['audit_logs', 'resource_id', 'TEXT'],
  ['audit_logs', 'ip_hash', 'TEXT'],
  ['admin_sessions', 'csrf_token', 'TEXT'],
  ['admin_sessions', 'last_seen_at', 'TEXT'],
  ['admin_sessions', 'ip_hash', 'TEXT'],
  ['admin_sessions', 'user_agent', 'TEXT']
];

function upgradeSqlite(db: Database.Database) {
  for (const [table, column, ddl] of SQLITE_COLUMN_UPGRADES) {
    const exists = db.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[];
    if (exists.length === 0) continue;
    if (!exists.some((row) => row.name === column)) {
      db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${ddl}`);
    }
  }

  // Backfill columns added to existing tables.
  db.exec(`
    UPDATE inquiries SET updated_at = created_at WHERE updated_at IS NULL;
    UPDATE leads SET updated_at = created_at WHERE updated_at IS NULL;
    UPDATE admin_sessions SET last_seen_at = created_at WHERE last_seen_at IS NULL;
    UPDATE leads SET
      name = (SELECT name FROM inquiries i WHERE i.id = leads.inquiry_id),
      email = (SELECT email FROM inquiries i WHERE i.id = leads.inquiry_id),
      phone = (SELECT phone FROM inquiries i WHERE i.id = leads.inquiry_id),
      company = (SELECT company FROM inquiries i WHERE i.id = leads.inquiry_id),
      service = (SELECT service FROM inquiries i WHERE i.id = leads.inquiry_id),
      budget = (SELECT budget FROM inquiries i WHERE i.id = leads.inquiry_id),
      timeline = (SELECT timeline FROM inquiries i WHERE i.id = leads.inquiry_id),
      message = (SELECT message FROM inquiries i WHERE i.id = leads.inquiry_id)
    WHERE inquiry_id IS NOT NULL AND name IS NULL;
    UPDATE leads SET status = CASE status
      WHEN 'proposal' THEN 'proposal_sent'
      WHEN 'won' THEN 'converted'
      WHEN 'lost' THEN 'closed'
      ELSE status END
    WHERE status IN ('proposal', 'won', 'lost');
    UPDATE chat_sessions SET status = 'open' WHERE status IS NULL;
    INSERT INTO lead_notes (lead_id, admin_id, author_email, body, created_at)
      SELECT l.id, NULL, 'migration', l.notes, COALESCE(l.updated_at, l.created_at, datetime('now'))
      FROM leads l
      WHERE l.notes IS NOT NULL AND trim(l.notes) <> ''
        AND NOT EXISTS (SELECT 1 FROM lead_notes n WHERE n.lead_id = l.id);
    CREATE TABLE IF NOT EXISTS demo_sessions (
      id TEXT PRIMARY KEY, token_hash TEXT NOT NULL UNIQUE, scope TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'active', expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS demo_state (
      session_id TEXT NOT NULL, state_key TEXT NOT NULL, value TEXT NOT NULL,
      updated_at TEXT NOT NULL, PRIMARY KEY (session_id, state_key)
    );
    CREATE TABLE IF NOT EXISTS contact_verifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT NOT NULL, code_hash TEXT NOT NULL,
      purpose TEXT NOT NULL DEFAULT 'contact', attempts INTEGER NOT NULL DEFAULT 0,
      ip_hash TEXT, expires_at TEXT NOT NULL, consumed_at TEXT, created_at TEXT NOT NULL
    );
    CREATE UNIQUE INDEX IF NOT EXISTS idx_inquiries_idempotency ON inquiries(idempotency_key) WHERE idempotency_key IS NOT NULL;
    CREATE UNIQUE INDEX IF NOT EXISTS idx_profiles_email ON profiles(email);
  `);
}

/**
 * Apply the SQLite schema to a fresh or legacy database. Existing installations
 * are older than the current schema, so indexes that reference newly added
 * columns must run after the column upgrades, not before them.
 */
function applySqliteSchema(db: Database.Database) {
  const schema = fs.readFileSync(path.join(process.cwd(), 'lib', 'db', 'schema.sqlite.sql'), 'utf8');
  const statements = schema
    .split(/;\s*(?:\r?\n|$)/)
    .map((statement) => statement.trim())
    .filter(Boolean);
  const isIndex = (statement: string) => /^CREATE\s+(UNIQUE\s+)?INDEX/i.test(statement);

  for (const statement of statements) {
    if (!isIndex(statement)) db.exec(`${statement};`);
  }
  upgradeSqlite(db);
  for (const statement of statements) {
    if (isIndex(statement)) db.exec(`${statement};`);
  }
}

function getSqlite(): Database.Database {
  if (!global.__scalekitSqlite) {
    const dbPath =
      process.env.DATABASE_PATH || path.join(process.cwd(), 'data', 'scalekit.db');
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
    const db = new Database(dbPath);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
    db.pragma('busy_timeout = 5000');
    applySqliteSchema(db);
    global.__scalekitSqlite = db;
  }
  return global.__scalekitSqlite;
}

function sqliteParams(params: DbParam[] = []) {
  return params.map((value) => {
    if (value === undefined) return null;
    if (typeof value === 'boolean') return value ? 1 : 0;
    if (value instanceof Date) return value.toISOString();
    if (value !== null && typeof value === 'object') return JSON.stringify(value);
    return value;
  });
}

function sqliteQueryable(db: Database.Database): Queryable {
  return {
    async all<T>(sql: string, params: DbParam[] = []) {
      return db.prepare(sql).all(...sqliteParams(params)) as T[];
    },
    async get<T>(sql: string, params: DbParam[] = []) {
      return db.prepare(sql).get(...sqliteParams(params)) as T | undefined;
    },
    async run(sql: string, params: DbParam[] = []) {
      const result = db.prepare(sql).run(...sqliteParams(params));
      return { rowCount: result.changes };
    }
  };
}

// ---------------------------------------------------------------------------
// Public DB API
// ---------------------------------------------------------------------------
export function getQueryable(): Queryable {
  if (isPostgres()) return pgQueryable(getPool());
  return sqliteQueryable(getSqlite());
}

export async function dbAll<T = Record<string, unknown>>(sql: string, params: DbParam[] = []) {
  return getQueryable().all<T>(sql, params);
}

export async function dbGet<T = Record<string, unknown>>(sql: string, params: DbParam[] = []) {
  return getQueryable().get<T>(sql, params);
}

export async function dbRun(sql: string, params: DbParam[] = []) {
  return getQueryable().run(sql, params);
}

/**
 * Run several statements atomically. The callback receives a dedicated client
 * and must only perform database work so no partial writes can be committed.
 */
export async function dbTransaction<T>(fn: (q: Queryable) => Promise<T>): Promise<T> {
  if (isPostgres()) {
    const client = await getPool().connect();
    try {
      await client.query('BEGIN');
      const result = await fn(pgQueryable(client));
      await client.query('COMMIT');
      return result;
    } catch (error) {
      try {
        await client.query('ROLLBACK');
      } catch {
        // ignore rollback failure
      }
      throw error;
    } finally {
      client.release();
    }
  }

  // Serialise SQLite transactions so concurrent requests cannot interleave.
  const previous = global.__scalekitSqliteTx ?? Promise.resolve();
  let release!: () => void;
  global.__scalekitSqliteTx = new Promise<void>((resolve) => {
    release = resolve;
  });
  await previous.catch(() => undefined);

  const db = getSqlite();
  try {
    db.exec('BEGIN IMMEDIATE');
    const result = await fn(sqliteQueryable(db));
    db.exec('COMMIT');
    return result;
  } catch (error) {
    try {
      db.exec('ROLLBACK');
    } catch {
      // ignore rollback failure
    }
    throw error;
  } finally {
    release();
  }
}

export async function checkRateLimit(
  scope: string,
  key: string,
  limit: number,
  windowMs: number
): Promise<{ allowed: boolean; remaining: number }> {
  const now = Date.now();
  const cutoff = now - windowMs;
  if (isPostgres()) {
    const pool = getPool();
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query('DELETE FROM rate_events WHERE created_at < $1', [now - 24 * 60 * 60 * 1000]);
      const countResult = await client.query(
        'SELECT COUNT(*)::int AS count FROM rate_events WHERE scope = $1 AND key = $2 AND created_at >= $3',
        [scope, key, cutoff]
      );
      const count = Number(countResult.rows[0]?.count ?? 0);
      if (count >= limit) {
        await client.query('COMMIT');
        return { allowed: false, remaining: 0 };
      }
      await client.query('INSERT INTO rate_events (scope, key, created_at) VALUES ($1, $2, $3)', [scope, key, now]);
      await client.query('COMMIT');
      return { allowed: true, remaining: Math.max(0, limit - count - 1) };
    } catch (error) {
      try {
        await client.query('ROLLBACK');
      } catch {
        // ignore
      }
      throw error;
    } finally {
      client.release();
    }
  }

  return dbTransaction(async (q) => {
    await q.run('DELETE FROM rate_events WHERE created_at < ?', [now - 24 * 60 * 60 * 1000]);
    const row = await q.get<{ count: number }>(
      'SELECT COUNT(*) AS count FROM rate_events WHERE scope = ? AND key = ? AND created_at >= ?',
      [scope, key, cutoff]
    );
    const count = Number(row?.count ?? 0);
    if (count >= limit) return { allowed: false, remaining: 0 };
    await q.run('INSERT INTO rate_events (scope, key, created_at) VALUES (?, ?, ?)', [scope, key, now]);
    return { allowed: true, remaining: Math.max(0, limit - count - 1) };
  });
}

/** Parse JSON-ish columns that are TEXT in SQLite and JSONB in PostgreSQL. */
export function parseJson<T>(value: unknown, fallback: T): T {
  if (value === null || value === undefined) return fallback;
  if (typeof value === 'string') {
    try {
      return JSON.parse(value) as T;
    } catch {
      return fallback;
    }
  }
  return value as T;
}

export function toIso(value: unknown): string {
  if (value instanceof Date) return value.toISOString();
  if (typeof value === 'string') {
    // SQLite "YYYY-MM-DD HH:MM:SS" is UTC.
    if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(value)) return value.replace(' ', 'T') + 'Z';
    return value;
  }
  return value ? String(value) : '';
}
