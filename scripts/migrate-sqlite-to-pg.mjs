#!/usr/bin/env node
// Migrate Scalekit data from SQLite to Supabase PostgreSQL.
//
// What it does:
//   1. Creates a consistent backup of the SQLite database in data/backups/ with SHA-256.
//   2. Applies every SQL file in supabase/migrations/ that is not yet recorded.
//   3. Copies all rows in dependency order inside ONE transaction, preserving IDs,
//      reference IDs, timestamps, JSON fields and relationships.
//   4. Maps legacy lead statuses, backfills lead contact fields and migrates old
//      lead notes into timestamped lead_notes.
//   5. Verifies row counts, representative records, constraints and RLS, then
//      commits (or rolls back with --dry-run).
//
// Usage:
//   node scripts/migrate-sqlite-to-pg.mjs --dry-run
//   node scripts/migrate-sqlite-to-pg.mjs
//   node scripts/migrate-sqlite-to-pg.mjs --pglite        # local verification, no Supabase needed
//   node scripts/migrate-sqlite-to-pg.mjs --database-url=postgresql://...

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import Database from 'better-sqlite3';

try {
  process.loadEnvFile(path.resolve(process.cwd(), '.env'));
} catch {
  /* .env is optional */
}

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const usePglite = args.includes('--pglite');
const databaseUrlArg = args.find((a) => a.startsWith('--database-url='))?.slice('--database-url='.length);
const sqliteArg = args.find((a) => a.startsWith('--sqlite='))?.slice('--sqlite='.length);
const sqlitePath = path.resolve(sqliteArg || process.env.DATABASE_PATH || 'data/scalekit.db');
const databaseUrl = databaseUrlArg || process.env.DATABASE_URL || '';
const backupDir = path.resolve('data/backups');
const migrationsDir = path.resolve('supabase/migrations');

const LEGACY_STATUS = { new: 'new', contacted: 'contacted', qualified: 'qualified', proposal: 'proposal_sent', proposal_sent: 'proposal_sent', won: 'converted', converted: 'converted', lost: 'closed', closed: 'closed' };

const COPY_PLAN = [
  { table: 'profiles', id: 'id' },
  { table: 'clients', id: 'id' },
  { table: 'inquiries', id: 'id' },
  { table: 'chat_sessions', id: 'id' },
  { table: 'chat_messages', id: 'id' },
  { table: 'leads', id: 'id' },
  { table: 'lead_notes', id: 'id' },
  { table: 'lead_status_history', id: 'id' },
  { table: 'consultations', id: 'id' },
  { table: 'knowledge_documents', id: 'id' },
  { table: 'knowledge_chunks', id: 'id' },
  { table: 'portfolio_projects', id: 'id' },
  { table: 'services', id: 'id' },
  { table: 'notifications', id: 'id' },
  { table: 'notification_deliveries', id: 'id' },
  { table: 'audit_logs', id: 'id' },
  { table: 'llm_diagnostics', id: 'id' },
  { table: 'app_settings', id: 'key' }
];

const RLS_TABLES = [
  'profiles', 'inquiries', 'chat_sessions', 'chat_messages', 'leads', 'lead_notes',
  'lead_status_history', 'clients', 'projects', 'portfolio_projects', 'consultations',
  'knowledge_documents', 'knowledge_chunks', 'services', 'admin_sessions',
  'password_reset_tokens', 'audit_logs', 'rate_events', 'app_settings', 'notifications',
  'notification_deliveries', 'llm_diagnostics', 'schema_migrations'
];

function sha256File(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

function stamp() {
  return new Date().toISOString().replace(/[-:TZ.]/g, '').slice(0, 14);
}

function mapStatus(raw) {
  const key = String(raw ?? 'new').trim().toLowerCase();
  return LEGACY_STATUS[key] || null;
}

function sqliteToIso(value) {
  if (typeof value !== 'string') return value;
  if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(value)) return `${value.replace(' ', 'T')}Z`;
  return value;
}

function chunkText(text, maxLength = 900) {
  const paragraphs = String(text || '').split(/\n{2,}/).map((part) => part.trim()).filter(Boolean);
  const chunks = [];
  let current = '';
  for (const paragraph of paragraphs) {
    if (!current) current = paragraph;
    else if (current.length + paragraph.length + 2 <= maxLength) current += `\n\n${paragraph}`;
    else {
      chunks.push(current);
      current = paragraph;
    }
    while (current.length > maxLength) {
      chunks.push(current.slice(0, maxLength));
      current = current.slice(maxLength);
    }
  }
  if (current) chunks.push(current);
  return chunks.length ? chunks : [String(text || '').slice(0, maxLength)];
}

async function createTarget() {
  if (usePglite) {
    const { PGlite } = await import('@electric-sql/pglite');
    const pg = new PGlite();
    await pg.waitReady;
    return {
      kind: 'pglite',
      async query(text, params = []) {
        const result = await pg.query(text, params);
        return { rows: result.rows || [], rowCount: result.affectedRows ?? (result.rows ? result.rows.length : 0) };
      },
      async exec(sql) {
        await pg.exec(sql);
      },
      async begin() { await pg.exec('BEGIN'); },
      async commit() { await pg.exec('COMMIT'); },
      async rollback() { await pg.exec('ROLLBACK'); },
      async close() { await pg.close(); }
    };
  }
  if (!databaseUrl) {
    throw new Error('DATABASE_URL is not set. Pass --database-url=postgresql://... or use --pglite for local verification.');
  }
  const { Pool, types } = await import('pg');
  // Match lib/db.ts: bigint/numeric columns arrive as JS numbers, not strings.
  types.setTypeParser(20, (value) => Number(value));
  types.setTypeParser(1700, (value) => Number(value));
  types.setTypeParser(1082, (value) => value);
  const isLocal = /localhost|127\.0\.0\.1/.test(databaseUrl);
  const pool = new Pool({
    connectionString: databaseUrl,
    ssl: isLocal ? undefined : { rejectUnauthorized: false },
    max: 2,
    connectionTimeoutMillis: 15000
  });
  const client = await pool.connect();
  return {
    kind: 'postgres',
    async query(text, params = []) {
      const result = await client.query(text, params);
      return { rows: result.rows, rowCount: result.rowCount ?? 0 };
    },
    async exec(sql) { await client.query(sql); },
    async begin() { await client.query('BEGIN'); },
    async commit() { await client.query('COMMIT'); },
    async rollback() { await client.query('ROLLBACK'); },
    async close() { client.release(); await pool.end(); }
  };
}

async function backupSqlite(sourceDb) {
  fs.mkdirSync(backupDir, { recursive: true });
  const backupPath = path.join(backupDir, `scalekit-sqlite-${stamp()}.db`);
  try {
    await sourceDb.backup(backupPath);
  } catch {
    // Fallback for environments where the online backup API is unavailable.
    sourceDb.pragma('wal_checkpoint(PASSIVE)');
    fs.copyFileSync(sqlitePath, backupPath);
  }
  const stat = fs.statSync(backupPath);
  return { backupPath, bytes: stat.size, sha256: sha256File(backupPath) };
}

async function applyMigrations(target) {
  await target.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version TEXT PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);
  const appliedRows = await target.query('SELECT version FROM schema_migrations');
  const applied = new Set(appliedRows.rows.map((row) => row.version));
  const files = fs.readdirSync(migrationsDir).filter((file) => file.endsWith('.sql')).sort();
  const newlyApplied = [];
  for (const file of files) {
    if (applied.has(file) && target.kind === 'postgres') {
      // Already recorded: skip. For the in-memory PGlite verifier the table is always fresh.
      continue;
    }
    const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
    await target.exec(sql);
    if (!applied.has(file)) {
      await target.query('INSERT INTO schema_migrations (version) VALUES ($1) ON CONFLICT DO NOTHING', [file]);
      newlyApplied.push(file);
    }
  }
  return newlyApplied;
}

function sqliteTables(db) {
  return new Set(
    db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all().map((row) => row.name)
  );
}

function sqliteColumns(db, table) {
  return db.prepare(`PRAGMA table_info(${table})`).all().map((row) => row.name);
}

async function targetColumns(target) {
  const result = await target.query(
    "SELECT table_name, column_name, data_type FROM information_schema.columns WHERE table_schema = 'public'"
  );
  const map = new Map();
  for (const row of result.rows) {
    if (!map.has(row.table_name)) map.set(row.table_name, new Map());
    map.get(row.table_name).set(row.column_name, row.data_type);
  }
  return map;
}

function coerceValue(value, dataType, table, column) {
  if (value === undefined) return undefined;
  if (value === null) return null;
  const type = String(dataType || '').toLowerCase();
  if (type === 'boolean') {
    if (typeof value === 'boolean') return value;
    return value === 1 || value === '1' || value === 'true' || value === true;
  }
  if (type === 'jsonb' || type === 'json') {
    if (typeof value === 'string') {
      try {
        return JSON.parse(value);
      } catch {
        return value;
      }
    }
    return value;
  }
  if (type.includes('timestamp')) return sqliteToIso(value);
  if (type === 'date' && typeof value === 'string') return value.slice(0, 10);
  return value;
}

async function copyTable(target, sourceDb, plan, columnsMap, sourceTables, sourceColumnsCache, report) {
  const { table, id } = plan;
  if (!sourceTables.has(table)) return;
  const targetCols = columnsMap.get(table);
  if (!targetCols) return;
  const sourceCols = sourceColumnsCache.get(table) || new Set(sqliteColumns(sourceDb, table));

  let rows;
  if (table === 'leads') {
    rows = sourceDb
      .prepare(
        `SELECT l.*, i.name AS __inq_name, i.email AS __inq_email, i.phone AS __inq_phone, i.company AS __inq_company,
                i.service AS __inq_service, i.budget AS __inq_budget, i.timeline AS __inq_timeline, i.message AS __inq_message
         FROM leads l LEFT JOIN inquiries i ON i.id = l.inquiry_id ORDER BY l.id ASC`
      )
      .all();
  } else {
    rows = sourceDb.prepare(`SELECT * FROM ${table} ORDER BY ${id} ASC`).all();
  }

  const insertedIds = [];
  for (const row of rows) {
    const values = [];
    const names = [];
    for (const [column, dataType] of targetCols.entries()) {
      let value = row[column];
      if (table === 'leads' && (value === undefined || value === null)) {
        const fallbackKey = `__inq_${column}`;
        if (fallbackKey in row && row[fallbackKey] !== null && row[fallbackKey] !== undefined) value = row[fallbackKey];
      }
      if (value === undefined && sourceCols.has(column)) value = null;
      // Defaults for columns that did not exist in older SQLite tables.
      if (value === undefined) {
        if ((table === 'inquiries' || table === 'leads' || table === 'chat_sessions') && column === 'status') value = table === 'chat_sessions' ? 'open' : 'new';
        else if (column === 'lang') value = 'en';
        else if (column === 'source') value = table === 'leads' ? 'website' : 'website';
        else if (column === 'role' && table === 'profiles') value = 'admin';
        else if (column === 'status' && table === 'profiles') value = 'active';
        else if (column === 'version') value = 1;
        else if (column === 'published' || column === 'is_concept' || column === 'consent' || column === 'ok') value = false;
        else if (column === 'active') value = true;
        else if (column === 'sort_order' || column === 'attempts') value = 0;
        else if (column === 'audience') value = 'admin';
        else if (column === 'priority') value = 'normal';
      }

      if ((table === 'inquiries' || table === 'leads') && column === 'status') {
        const mapped = mapStatus(value);
        if (!mapped) {
          report.warnings.push(`${table} row ${row.id}: unknown status "${value}" mapped to "new".`);
          value = 'new';
        } else {
          value = mapped;
        }
      }

      if (value !== undefined) {
        names.push(column);
        values.push(coerceValue(value, dataType, table, column));
      }
    }
    if (table === 'inquiries' && (!row.reference || !row.name || !row.email || !row.service || !row.budget || !row.timeline || !row.message)) {
      report.warnings.push(`inquiry row ${row.id} is missing required fields and was skipped.`);
      continue;
    }
    if (names.length === 0) continue;
    const placeholders = names.map((_, index) => `$${index + 1}`).join(', ');
    await target.query(
      `INSERT INTO ${table} (${names.map((name) => `"${name}"`).join(', ')}) VALUES (${placeholders}) ON CONFLICT DO NOTHING`,
      values
    );
    if (row[id] !== undefined) insertedIds.push(row[id]);
  }

  const pgCount = await target.query(`SELECT COUNT(*)::int AS count FROM ${table}`);
  report.tables.push({
    table,
    sqliteRows: rows.length,
    pgRows: Number(pgCount.rows[0]?.count ?? 0),
    idType: targetCols.get(id) || 'text'
  });
}

async function deriveMissingData(target, sourceDb, sourceTables, report) {
  const now = new Date().toISOString();

  // 1) Initial status history for imported leads + legacy status mapping notes.
  if (sourceTables.has('leads')) {
    const leads = sourceDb.prepare('SELECT * FROM leads ORDER BY id ASC').all();
    for (const lead of leads) {
      const mapped = mapStatus(lead.status) || 'new';
      const exists = await target.query('SELECT 1 FROM lead_status_history WHERE lead_id = $1 LIMIT 1', [lead.id]);
      if (exists.rows.length > 0) continue;
      const rawStatus = String(lead.status ?? 'new').toLowerCase();
      const legacy = rawStatus !== mapped;
      const createdAt = coerceValue(lead.created_at || now, 'timestamp with time zone');
      await target.query(
        `INSERT INTO lead_status_history (lead_id, from_status, to_status, changed_by, note, created_at)
         VALUES ($1, NULL, $2, 'migration', $3, $4)`,
        [
          lead.id,
          mapped,
          legacy
            ? `Imported from SQLite. Legacy status "${rawStatus}" mapped to "${mapped}".`
            : 'Imported from SQLite.',
          createdAt
        ]
      );
    }

    // 2) Old plain-text lead notes -> timestamped lead_notes rows.
    const notes = sourceDb.prepare("SELECT * FROM leads WHERE notes IS NOT NULL AND trim(notes) <> ''").all();
    for (const lead of notes) {
      const exists = await target.query('SELECT 1 FROM lead_notes WHERE lead_id = $1 LIMIT 1', [lead.id]);
      if (exists.rows.length > 0) continue;
      await target.query(
        'INSERT INTO lead_notes (lead_id, admin_id, author_email, body, created_at) VALUES ($1, NULL, $2, $3, $4)',
        [lead.id, 'migration', String(lead.notes).slice(0, 4000), coerceValue(lead.updated_at || lead.created_at || now, 'timestamp with time zone')]
      );
      report.notes.push(`Migrated legacy note for lead ${lead.id} into lead_notes.`);
    }
  }

  // 3) Rebuild retrieval chunks for imported knowledge documents that have none.
  if (sourceTables.has('knowledge_documents')) {
    const docs = sourceDb.prepare('SELECT id, title, category, content FROM knowledge_documents ORDER BY id ASC').all();
    for (const doc of docs) {
      const countRow = await target.query('SELECT COUNT(*)::int AS count FROM knowledge_chunks WHERE document_id = $1', [doc.id]);
      if (Number(countRow.rows[0]?.count ?? 0) > 0) continue;
      const chunks = chunkText(doc.content);
      for (let index = 0; index < chunks.length; index += 1) {
        await target.query(
          'INSERT INTO knowledge_chunks (document_id, content, metadata, created_at) VALUES ($1, $2, $3, $4)',
          [doc.id, chunks[index], { title: doc.title, category: doc.category, chunk: index }, now]
        );
      }
      report.notes.push(`Built ${chunks.length} retrieval chunk(s) for knowledge document ${doc.id}.`);
    }
  }
}

async function resetSequences(target, columnsMap) {
  // chat_sessions has a TEXT primary key, so it has no sequence to reset.
  const tables = COPY_PLAN.filter((plan) => plan.id === 'id' && plan.table !== 'chat_sessions');
  for (const { table } of tables) {
    if (!columnsMap.has(table)) continue;
    await target.exec(`
      SELECT setval(
        pg_get_serial_sequence('${table}', 'id'),
        COALESCE((SELECT MAX(id) FROM ${table}), 1),
        (SELECT COUNT(*) > 0 FROM ${table})
      );
    `);
  }
}

async function verifyMigration(target, sourceDb, sourceTables, columnsMap, report) {
  const checks = [];

  // Row counts / ID preservation
  for (const { table, id } of COPY_PLAN) {
    if (!sourceTables.has(table) || !columnsMap.has(table)) continue;
    let ids;
    if (table === 'leads') ids = sourceDb.prepare('SELECT id FROM leads ORDER BY id ASC').all().map((r) => r.id);
    else ids = sourceDb.prepare(`SELECT ${id} AS id FROM ${table} ORDER BY ${id} ASC`).all().map((r) => r.id);

    if (ids.length === 0) {
      checks.push({ table, check: 'rows', ok: true, detail: 'No source rows to verify.' });
      continue;
    }
    const cast = id === 'key' ? 'text[]' : (String(columnsMap.get(table).get(id)).includes('bigint') ? 'bigint[]' : 'text[]');
    const result = await target.query(`SELECT COUNT(*)::int AS count FROM ${table} WHERE ${id} = ANY($1::${cast})`, [ids]);
    const found = Number(result.rows[0]?.count ?? 0);
    checks.push({ table, check: 'row count by id', expected: ids.length, found, ok: found === ids.length });
  }

  // Representative inquiry + linked lead
  const sampleInquiry = sourceDb.prepare('SELECT * FROM inquiries ORDER BY id DESC LIMIT 1').get();
  if (sampleInquiry) {
    const targetInquiry = await target.query('SELECT * FROM inquiries WHERE id = $1', [sampleInquiry.id]);
    const row = targetInquiry.rows[0];
    const fields = ['reference', 'name', 'email', 'phone', 'company', 'service', 'budget', 'timeline', 'message', 'source'];
    const mismatches = [];
    if (!row) mismatches.push('inquiry row missing');
    else {
      for (const field of fields) {
        const sourceValue = sampleInquiry[field] ?? null;
        const targetValue = row[field] ?? null;
        if (targetValue !== sourceValue) mismatches.push(`${field}: "${sourceValue}" != "${targetValue}"`);
      }
      if (sampleInquiry.created_at && !String(row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at).startsWith(String(sampleInquiry.created_at).slice(0, 10))) {
        mismatches.push('created_at date changed');
      }
    }
    checks.push({
      table: 'inquiries',
      check: 'representative record UTF-8 + fields + timestamp',
      reference: sampleInquiry.reference,
      ok: mismatches.length === 0,
      detail: mismatches.length ? mismatches.join('; ') : 'Preserved.'
    });

    const sampleLead = sourceDb.prepare('SELECT * FROM leads WHERE inquiry_id = ? LIMIT 1').get(sampleInquiry.id);
    if (sampleLead) {
      const targetLead = await target.query('SELECT * FROM leads WHERE id = $1', [sampleLead.id]);
      const leadRow = targetLead.rows[0];
      const expectedStatus = mapStatus(sampleLead.status) || 'new';
      const ok =
        Boolean(leadRow) &&
        leadRow.inquiry_id === sampleLead.inquiry_id &&
        leadRow.status === expectedStatus &&
        (leadRow.name ?? null) === (sampleLead.name ?? sampleInquiry.name) &&
        (leadRow.email ?? null) === (sampleLead.email ?? sampleInquiry.email);
      checks.push({
        table: 'leads',
        check: 'representative lead link + mapped status + contact backfill',
        expectedStatus,
        ok,
        detail: leadRow ? `status=${leadRow.status}, inquiry_id=${leadRow.inquiry_id}` : 'lead row missing'
      });
    }
  }

  const sampleMessage = sourceDb.prepare('SELECT id, session_id, content FROM chat_messages ORDER BY id DESC LIMIT 1').get();
  if (sampleMessage) {
    const targetMessage = await target.query('SELECT id, session_id, content FROM chat_messages WHERE id = $1', [sampleMessage.id]);
    const ok = targetMessage.rows[0]?.content === sampleMessage.content && targetMessage.rows[0]?.session_id === sampleMessage.session_id;
    checks.push({ table: 'chat_messages', check: 'representative message content + session link', ok, detail: ok ? 'Preserved.' : 'Mismatch.' });
  }

  // Constraint tests inside savepoints (never committed)
  if (sourceTables.has('leads')) {
    const anyLead = sourceDb.prepare('SELECT id FROM leads ORDER BY id ASC LIMIT 1').get();
    if (anyLead) {
      await target.exec('SAVEPOINT invalid_status_test');
      let rejected = false;
      try {
        await target.query("UPDATE leads SET status = 'banana' WHERE id = $1", [anyLead.id]);
      } catch (error) {
        rejected = /check constraint|invalid input value for enum|violates/i.test(String(error?.message || error));
      }
      await target.exec('ROLLBACK TO SAVEPOINT invalid_status_test');
      await target.exec('RELEASE SAVEPOINT invalid_status_test');
      checks.push({ table: 'leads', check: 'CHECK constraint rejects invalid status', ok: rejected });
    }
  }
  if (sampleInquiry) {
    await target.exec('SAVEPOINT duplicate_reference_test');
    let rejected = false;
    try {
      await target.query(
        `INSERT INTO inquiries (reference, name, email, service, budget, timeline, message)
         VALUES ($1, 'Duplicate Test', 'duplicate@example.test', 'Test', 'Test', 'Test', 'Duplicate reference test message.')`,
        [sampleInquiry.reference]
      );
    } catch (error) {
      rejected = /duplicate key|unique constraint/i.test(String(error?.message || error));
    }
    await target.exec('ROLLBACK TO SAVEPOINT duplicate_reference_test');
    await target.exec('RELEASE SAVEPOINT duplicate_reference_test');
    checks.push({ table: 'inquiries', check: 'UNIQUE constraint rejects duplicate reference', ok: rejected });
  }

  // RLS enabled on all application tables
  const rls = await target.query(
    `SELECT c.relname FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
     WHERE n.nspname = 'public' AND c.relkind = 'r' AND c.relrowsecurity = false`
  );
  const withoutRls = rls.rows.map((row) => row.relname);
  checks.push({
    table: 'all',
    check: 'RLS enabled on all tables',
    ok: withoutRls.length === 0,
    detail: withoutRls.length ? `Missing RLS: ${withoutRls.join(', ')}` : `${RLS_TABLES.length} tables protected.`
  });

  report.checks = checks;
  report.failed = checks.filter((check) => !check.ok);
  return report.failed.length === 0;
}

async function main() {
  if (!fs.existsSync(sqlitePath)) throw new Error(`SQLite database not found: ${sqlitePath}`);
  console.log(`Source SQLite: ${sqlitePath}`);
  const sourceDb = new Database(sqlitePath, { readonly: true });
  const target = await createTarget();
  let report;

  try {
    const backup = await backupSqlite(sourceDb);
    console.log(`Backup created: ${backup.backupPath} (${backup.bytes} bytes, sha256 ${backup.sha256.slice(0, 16)}…)`);
    report = {
      timestamp: new Date().toISOString(),
      mode: target.kind,
      dryRun,
      sqlitePath,
      backup,
      appliedMigrations: [],
      tables: [],
      notes: [],
      warnings: [],
      checks: [],
      failed: []
    };

    const sourceTables = sqliteTables(sourceDb);
    const sourceColumnsCache = new Map();
    for (const table of sourceTables) sourceColumnsCache.set(table, new Set(sqliteColumns(sourceDb, table)));

    await target.begin();
    try {
      report.appliedMigrations = await applyMigrations(target);
      const columnsMap = await targetColumns(target);

      for (const plan of COPY_PLAN) {
        await copyTable(target, sourceDb, plan, columnsMap, sourceTables, sourceColumnsCache, report);
      }
      await deriveMissingData(target, sourceDb, sourceTables, report);
      await resetSequences(target, columnsMap);

      const intact = await verifyMigration(target, sourceDb, sourceTables, columnsMap, report);

      if (dryRun) {
        await target.rollback();
        console.log('Dry run: all changes rolled back.');
      } else if (!intact) {
        await target.rollback();
        console.error('Verification failed. Transaction rolled back. SQLite is unchanged and remains the active database.');
      } else {
        await target.commit();
        console.log('Migration committed.');
      }
    } catch (error) {
      try {
        await target.rollback();
      } catch {
        /* ignore rollback error */
      }
      throw error;
    }

    fs.mkdirSync(backupDir, { recursive: true });
    const reportPath = path.join(backupDir, `migration-report-${stamp()}.json`);
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));

    console.log('\nMigration summary:');
    for (const table of report.tables) {
      console.log(`  ${table.table.padEnd(24)} sqlite=${String(table.sqliteRows).padStart(4)}  postgres=${String(table.pgRows).padStart(4)}`);
    }
    if (report.notes.length) console.log('\nNotes:\n  ' + report.notes.join('\n  '));
    if (report.warnings.length) console.log('\nWarnings:\n  ' + report.warnings.join('\n  '));
    console.log('\nVerification:');
    for (const check of report.checks) {
      console.log(`  [${check.ok ? 'PASS' : 'FAIL'}] ${check.table}: ${check.check}${check.detail ? ` — ${check.detail}` : ''}`);
    }
    console.log(`\nReport: ${reportPath}`);
    if (report.failed.length > 0) {
      process.exitCode = 1;
    } else if (target.kind === 'postgres' && !dryRun) {
      console.log('\nNext steps: set DATABASE_URL for the app, restart the server, check /api/health (databaseEngine should be "postgres"), then verify /admin.');
    }
  } finally {
    sourceDb.close();
    await target.close();
  }
}

main().catch((error) => {
  console.error('Migration failed:', error instanceof Error ? error.message : String(error));
  process.exit(1);
});
