#!/usr/bin/env node
/**
 * Backup the local SQLite database before any migration.
 * Writes a timestamped copy plus a SHA-256 checksum into data/backups/.
 */
import Database from 'better-sqlite3';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const source = path.resolve(process.env.DATABASE_PATH || './data/scalekit.db');
const outDir = path.resolve('./data/backups');

if (!fs.existsSync(source)) {
  console.error(`[backup] Database not found: ${source}`);
  process.exit(1);
}

fs.mkdirSync(outDir, { recursive: true });
const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const target = path.join(outDir, `scalekit-sqlite-${stamp}.db`);

const db = new Database(source, { readonly: true });
await db.backup(target);
const tables = db
  .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name")
  .all()
  .map((row) => row.name);
const counts = {};
for (const table of tables) {
  counts[table] = db.prepare(`SELECT COUNT(*) AS count FROM "${table}"`).get().count;
}
db.close();

const hash = crypto.createHash('sha256').update(fs.readFileSync(target)).digest('hex');
fs.writeFileSync(`${target}.sha256`, `${hash}  ${path.basename(target)}\n`, 'utf8');
fs.writeFileSync(
  `${target}.counts.json`,
  `${JSON.stringify({ source, target: path.basename(target), sha256: hash, counts }, null, 2)}\n`,
  'utf8'
);

console.log(
  JSON.stringify(
    {
      backup: path.relative(process.cwd(), target),
      sha256: hash,
      megabytes: Number((fs.statSync(target).size / 1024 / 1024).toFixed(2)),
      rows: Object.values(counts).reduce((sum, value) => sum + value, 0),
      tables: counts
    },
    null,
    2
  )
);
