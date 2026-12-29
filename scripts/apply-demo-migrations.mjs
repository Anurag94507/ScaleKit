#!/usr/bin/env node
/**
 * Apply the additive demo-session, pharmacy and university migrations to the
 * configured PostgreSQL database. Safe to run again: the SQL uses IF NOT EXISTS
 * and CREATE OR REPLACE.
 *
 * Usage: node --env-file=.env scripts/apply-demo-migrations.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { Pool } from 'pg';

if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL is not set. Use --env-file=.env');
  process.exit(1);
}

const files = [
  '20261226090000_demo_sessions.sql',
  '20261226090100_pharmacy.sql',
  '20261226090200_university.sql',
  '20261226100000_lead_context.sql'
];

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
  connectionTimeoutMillis: 20000
});

try {
  for (const file of files) {
    const sql = fs.readFileSync(path.join('supabase', 'migrations', file), 'utf8');
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query(sql);
      await client.query('COMMIT');
      console.log(`applied ${file}`);
    } catch (error) {
      await client.query('ROLLBACK').catch(() => undefined);
      console.error(`failed ${file}: ${error.message}`);
      process.exitCode = 1;
      break;
    } finally {
      client.release();
    }
  }

  const tables = await pool.query(
    `SELECT table_name FROM information_schema.tables
     WHERE table_schema = 'public'
       AND (table_name LIKE 'demo_%' OR table_name LIKE 'pharmacy_%' OR table_name LIKE 'university_%'
            OR table_name IN ('medicines', 'medicine_batches', 'suppliers', 'customers', 'invoices',
                              'payments', 'expenses', 'prescription_reviews', 'inventory_movements',
                              'notifications', 'events', 'programs', 'applications', 'students',
                              'faculty', 'courses', 'attendance', 'marks'))
     ORDER BY table_name`
  );
  console.log(`demo tables now present: ${tables.rows.length}`);
  console.log(tables.rows.map((row) => row.table_name).join(', '));
} finally {
  await pool.end();
}
