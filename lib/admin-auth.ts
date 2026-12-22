import 'server-only';
import crypto from 'node:crypto';
import { getDb } from '@/lib/db';

export const ADMIN_SESSION_COOKIE = 'scalekit_admin_session';
const SESSION_DURATION_MS = 8 * 60 * 60 * 1000; // 8 hours

export function getAdminCredentials() {
  const email = process.env.ADMIN_EMAIL || '';
  const password = process.env.ADMIN_PASSWORD || '';
  return { email, password };
}

export function isAdminConfigured() {
  const { email, password } = getAdminCredentials();
  return Boolean(email && password);
}

export function verifyAdminCredentials(email: string, password: string): boolean {
  const creds = getAdminCredentials();
  if (!creds.email || !creds.password) return false;

  // Constant-time comparison to prevent timing attacks
  const emailMatch =
    email.length === creds.email.length &&
    crypto.timingSafeEqual(Buffer.from(email), Buffer.from(creds.email));
  const passwordMatch =
    password.length === creds.password.length &&
    crypto.timingSafeEqual(Buffer.from(password), Buffer.from(creds.password));

  return emailMatch && passwordMatch;
}

export function createAdminSession(adminId: string): string {
  const db = getDb();
  const sessionId = crypto.randomUUID();
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS).toISOString();

  db.prepare(
    'INSERT INTO admin_sessions (id, admin_id, expires_at) VALUES (?, ?, ?)'
  ).run(sessionId, adminId, expiresAt);

  return sessionId;
}

export function validateAdminSession(sessionId: string): { valid: boolean; adminId: string | null } {
  if (!sessionId) return { valid: false, adminId: null };

  const db = getDb();
  const row = db
    .prepare('SELECT admin_id, expires_at FROM admin_sessions WHERE id = ?')
    .get(sessionId) as { admin_id: string; expires_at: string } | undefined;

  if (!row) return { valid: false, adminId: null };

  if (new Date(row.expires_at) < new Date()) {
    // Clean up expired session
    db.prepare('DELETE FROM admin_sessions WHERE id = ?').run(sessionId);
    return { valid: false, adminId: null };
  }

  return { valid: true, adminId: row.admin_id };
}

export function destroyAdminSession(sessionId: string) {
  const db = getDb();
  db.prepare('DELETE FROM admin_sessions WHERE id = ?').run(sessionId);
}

export function cleanExpiredSessions() {
  const db = getDb();
  db.prepare("DELETE FROM admin_sessions WHERE expires_at < datetime('now')").run();
}