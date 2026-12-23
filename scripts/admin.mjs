#!/usr/bin/env node
// Create, update or list Scalekit admin accounts.
// Works with PostgreSQL (DATABASE_URL) or the local SQLite fallback.
//
// Usage:
//   node scripts/admin.mjs create --email you@example.com --password "long passphrase" --name "Your Name" --role owner
//   node scripts/admin.mjs reset-password --email you@example.com --password "new long passphrase"
//   node scripts/admin.mjs list

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import Database from 'better-sqlite3';

try {
  process.loadEnvFile(path.resolve(process.cwd(), '.env'));
} catch {
  /* .env is optional */
}

const SCRYPT = { N: 16384, r: 8, p: 1, keylen: 64 };

function parseArgs(argv) {
  const positional = [];
  const flags = {};
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg.startsWith('--')) {
      const key = arg.slice(2);
      const next = argv[i + 1];
      if (next && !next.startsWith('--')) {
        flags[key] = next;
        i += 1;
      } else {
        flags[key] = true;
      }
    } else {
      positional.push(arg);
    }
  }
  return { positional, flags };
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(password, salt, SCRYPT.keylen, {
    N: SCRYPT.N,
    r: SCRYPT.r,
    p: SCRYPT.p,
    maxmem: 64 * 1024 * 1024
  });
  return `scrypt$${SCRYPT.N}$${SCRYPT.r}$${SCRYPT.p}$${salt.toString('hex')}$${hash.toString('hex')}`;
}

function validatePassword(password) {
  if (typeof password !== 'string' || password.length < 12) return 'Password must be at least 12 characters.';
  if (password.length > 200) return 'Password must be 200 characters or fewer.';
  const classes = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((re) => re.test(password)).length;
  if (classes < 3) return 'Password must include at least three of: lowercase, uppercase, number, symbol.';
  if (/^(password|admin|scalekit|qwerty|123456)/i.test(password)) return 'Password is too easy to guess.';
  return null;
}

function sqlitePath() {
  return path.resolve(process.env.DATABASE_PATH || path.join('data', 'scalekit.db'));
}

function ensureSqliteSchema(db) {
  const schema = fs.readFileSync(path.join(process.cwd(), 'lib', 'db', 'schema.sqlite.sql'), 'utf8');
  const statements = schema
    .split(/;\s*(?:\r?\n|$)/)
    .map((statement) => statement.trim())
    .filter(Boolean);
  const isIndex = (statement) => /^CREATE\s+(UNIQUE\s+)?INDEX/i.test(statement);
  // Tables first; index creation is deferred until legacy columns exist.
  for (const statement of statements) {
    if (!isIndex(statement)) db.exec(`${statement};`);
  }
  const columns = db.prepare('PRAGMA table_info(profiles)').all().map((row) => row.name);
  for (const [name, ddl] of [
    ['email', 'TEXT'],
    ['status', "TEXT NOT NULL DEFAULT 'active'"],
    ['password_hash', 'TEXT'],
    ['last_login_at', 'TEXT']
  ]) {
    if (!columns.includes(name)) db.exec(`ALTER TABLE profiles ADD COLUMN ${name} ${ddl}`);
  }
  for (const statement of statements) {
    if (isIndex(statement)) {
      try {
        db.exec(`${statement};`);
      } catch {
        // Older databases gain the remaining columns when the app starts.
      }
    }
  }
}

async function runSqlite(command, flags, data) {
  const db = new Database(sqlitePath());
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  ensureSqliteSchema(db);

  try {
    if (command === 'list') {
      const rows = db
        .prepare('SELECT COALESCE(email, user_id) AS email, name, role, status, last_login_at FROM profiles ORDER BY id ASC')
        .all();
      if (rows.length === 0) console.log('No admin accounts exist yet.');
      for (const row of rows) {
        console.log(`${row.email} | ${row.name} | ${row.role} | ${row.status} | last login: ${row.last_login_at || 'never'}`);
      }
      return;
    }

    const now = new Date().toISOString();
    const existing = db.prepare('SELECT user_id FROM profiles WHERE user_id = ? OR lower(email) = ? LIMIT 1').get(data.email, data.email);
    if (existing) {
      const updates = ['email = ?', 'updated_at = ?'];
      const params = [data.email, now];
      if (data.name) {
        updates.push('name = ?');
        params.push(data.name);
      }
      if (data.role) {
        updates.push('role = ?');
        params.push(data.role);
      }
      if (data.status) {
        updates.push('status = ?');
        params.push(data.status);
      }
      if (data.passwordHash) {
        updates.push('password_hash = ?');
        params.push(data.passwordHash);
      }
      params.push(existing.user_id);
      db.prepare(`UPDATE profiles SET ${updates.join(', ')} WHERE user_id = ?`).run(...params);
      console.log(`Admin account updated: ${data.email}${data.role ? ` (${data.role})` : ''}${data.passwordHash ? ' — password changed' : ''}`);
      return;
    }

    if (!data.passwordHash) throw new Error('A password is required for a new account. Use --password or ADMIN_NEW_PASSWORD.');
    db.prepare(
      `INSERT INTO profiles (user_id, email, name, role, status, password_hash, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(data.email, data.email, data.name, data.role, data.status, data.passwordHash, now, now);
    console.log(`Admin account created: ${data.email} (${data.role})`);
  } finally {
    db.close();
  }
}

async function runPostgres(command, flags, data) {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) throw new Error('DATABASE_URL is not set.');
  const { Pool } = await import('pg');
  const isLocal = /localhost|127\.0\.0\.1/.test(databaseUrl);
  const pool = new Pool({
    connectionString: databaseUrl,
    ssl: isLocal ? undefined : { rejectUnauthorized: false },
    max: 2
  });
  try {
    const table = await pool.query("SELECT to_regclass('public.profiles') AS exists");
    if (!table.rows[0]?.exists) {
      throw new Error('The profiles table does not exist. Apply supabase/migrations first with npm run db:migrate.');
    }
    if (command === 'list') {
      const rows = await pool.query(
        'SELECT COALESCE(email, user_id) AS email, name, role, status, last_login_at FROM profiles ORDER BY id ASC'
      );
      if (rows.rows.length === 0) console.log('No admin accounts exist yet.');
      for (const row of rows.rows) {
        console.log(`${row.email} | ${row.name} | ${row.role} | ${row.status} | last login: ${row.last_login_at ? row.last_login_at.toISOString() : 'never'}`);
      }
      return;
    }

    const now = new Date().toISOString();
    const existing = await pool.query(
      'SELECT user_id FROM profiles WHERE user_id = $1 OR lower(email) = $1 LIMIT 1',
      [data.email]
    );
    if (existing.rows.length > 0) {
      const updates = ['email = $1', 'updated_at = $2'];
      const params = [data.email, now];
      let index = 3;
      if (data.name) {
        updates.push(`name = $${index++}`);
        params.push(data.name);
      }
      if (data.role) {
        updates.push(`role = $${index++}`);
        params.push(data.role);
      }
      if (data.status) {
        updates.push(`status = $${index++}`);
        params.push(data.status);
      }
      if (data.passwordHash) {
        updates.push(`password_hash = $${index++}`);
        params.push(data.passwordHash);
      }
      params.push(existing.rows[0].user_id);
      await pool.query(`UPDATE profiles SET ${updates.join(', ')} WHERE user_id = $${index}`, params);
      console.log(`Admin account updated: ${data.email}${data.role ? ` (${data.role})` : ''}${data.passwordHash ? ' — password changed' : ''}`);
      return;
    }

    if (!data.passwordHash) throw new Error('A password is required for a new account. Use --password or ADMIN_NEW_PASSWORD.');
    await pool.query(
      `INSERT INTO profiles (user_id, email, name, role, status, password_hash, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [data.email, data.email, data.name, data.role, data.status, data.passwordHash, now, now]
    );
    console.log(`Admin account created: ${data.email} (${data.role})`);
  } finally {
    await pool.end();
  }
}

async function main() {
  const { positional, flags } = parseArgs(process.argv.slice(2));
  const rawCommand = positional[0] || 'create';
  const command = rawCommand === 'reset-password' || rawCommand === 'reset' ? 'reset' : rawCommand;
  if (!['create', 'reset', 'list'].includes(command)) {
    console.error('Unknown command. Use create, reset-password or list.');
    process.exit(1);
  }

  if (command === 'list') {
    if (process.env.DATABASE_URL) await runPostgres('list', flags, {});
    else await runSqlite('list', flags, {});
    return;
  }

  const email = String(flags.email || flags.e || '').trim().toLowerCase();
  const password = typeof flags.password === 'string' ? flags.password : process.env.ADMIN_NEW_PASSWORD;
  const name = typeof flags.name === 'string' ? flags.name.trim().slice(0, 120) : email.split('@')[0];
  const roleFlag = typeof flags.role === 'string' ? flags.role : undefined;
  const statusFlag = typeof flags.status === 'string' ? flags.status : undefined;

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    console.error('Provide a valid --email address.');
    process.exit(1);
  }
  if (roleFlag && !['owner', 'admin', 'staff'].includes(roleFlag)) {
    console.error('--role must be owner, admin or staff.');
    process.exit(1);
  }
  if (statusFlag && !['active', 'disabled'].includes(statusFlag)) {
    console.error('--status must be active or disabled.');
    process.exit(1);
  }
  if (command === 'reset' && !password) {
    console.error('Provide a new password with --password (or ADMIN_NEW_PASSWORD).');
    process.exit(1);
  }
  if (password !== undefined) {
    const problem = validatePassword(password);
    if (problem) {
      console.error(problem);
      process.exit(1);
    }
  }

  const data = {
    email,
    name,
    role: roleFlag || (command === 'create' ? 'admin' : undefined),
    status: statusFlag || (command === 'create' ? 'active' : undefined),
    passwordHash: password ? hashPassword(password) : null
  };

  if (process.env.DATABASE_URL) await runPostgres(command === 'reset' ? 'reset' : 'create', flags, data);
  else await runSqlite(command === 'reset' ? 'reset' : 'create', flags, data);
}

main().catch((error) => {
  console.error('Admin command failed:', error instanceof Error ? error.message : String(error));
  process.exit(1);
});
