#!/usr/bin/env node
/**
 * Verify the consultation lead and demo schema in the configured database.
 * Usage: node --env-file=.env scripts/check-lead.mjs <phone>
 */
import { Pool } from 'pg';

const phone = process.argv[2];
if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL is not set. Use --env-file=.env');
  process.exit(1);
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
  connectionTimeoutMillis: 15000
});

try {
  const lead = await pool.query(
    'SELECT id, name, phone, service, source, status, created_at FROM leads WHERE phone = $1 ORDER BY id DESC LIMIT 1',
    [phone]
  );
  console.log('LEAD:', JSON.stringify(lead.rows[0] ?? null));

  const tables = await pool.query(
    `SELECT table_name FROM information_schema.tables
     WHERE table_schema = 'public' AND (table_name LIKE 'demo_%' OR table_name LIKE 'pharmacy_%' OR table_name LIKE 'university_%')
     ORDER BY table_name`
  );
  console.log('DEMO TABLES:', tables.rows.map((row) => row.table_name));

  const counts = await pool.query('SELECT COUNT(*)::int AS count FROM leads');
  console.log('LEAD COUNT:', counts.rows[0].count);
} finally {
  await pool.end();
}
