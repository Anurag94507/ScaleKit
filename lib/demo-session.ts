import 'server-only';
import crypto from 'node:crypto';
import { dbGet, dbRun } from '@/lib/db';

export const DEMO_SCOPES = [
  'pharmacy',
  'university',
  'gym',
  'restaurant',
  'salon',
  'real-estate',
  'ecommerce',
  'education'
] as const;

export type DemoScope = (typeof DEMO_SCOPES)[number];

export const DEMO_SESSION_HOURS = 24;

export function isDemoScope(value: unknown): value is DemoScope {
  return typeof value === 'string' && (DEMO_SCOPES as readonly string[]).includes(value);
}

export function hashDemoToken(token: string) {
  return crypto.createHash('sha256').update(`demo:${token}`).digest('hex');
}

export function newDemoToken() {
  return crypto.randomBytes(32).toString('base64url');
}

export type DemoSession = { id: string; scope: DemoScope; expires_at: string };

/**
 * Resolve the opaque browser token to one server session. The browser never
 * sends a session id, so a guessed id cannot reach another visitor's rows.
 */
export async function resolveDemoSession(request: Request, scope: DemoScope): Promise<DemoSession | null> {
  const token = request.headers.get('x-demo-token') || '';
  if (!token || token.length < 20 || token.length > 100) return null;
  const now = new Date().toISOString();
  const session = await dbGet<{ id: string; scope: string; expires_at: string; status: string }>(
    'SELECT id, scope, expires_at, status FROM demo_sessions WHERE token_hash = ?',
    [hashDemoToken(token)]
  );
  if (!session) return null;
  if (session.scope !== scope) return null;
  if (session.status !== 'active') return null;
  const expires = String(session.expires_at);
  if (expires < now) {
    await dbRun("UPDATE demo_sessions SET status = 'expired' WHERE id = ?", [session.id]);
    return null;
  }
  return { id: String(session.id), scope, expires_at: expires };
}

export function sessionExpiry() {
  return new Date(Date.now() + DEMO_SESSION_HOURS * 60 * 60 * 1000).toISOString();
}
