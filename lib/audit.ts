import 'server-only';
import { dbRun } from '@/lib/db';
import { getClientIp, hashRateKey } from '@/lib/request';
import type { AdminUser } from '@/lib/auth/admin';

const SENSITIVE_KEY = /pass(word)?|token|secret|api[_-]?key|authorization|cookie/i;

export function sanitizeDetails(value: unknown, depth = 0): unknown {
  if (depth > 4) return '[truncated]';
  if (value === null || value === undefined) return value;
  if (Array.isArray(value)) return value.slice(0, 30).map((item) => sanitizeDetails(item, depth + 1));
  if (typeof value === 'object') {
    const result: Record<string, unknown> = {};
    for (const [key, entry] of Object.entries(value as Record<string, unknown>)) {
      if (SENSITIVE_KEY.test(key)) continue;
      result[key] = sanitizeDetails(entry, depth + 1);
    }
    return result;
  }
  if (typeof value === 'string') return value.slice(0, 500);
  return value;
}

export async function logAudit(input: {
  admin?: AdminUser | null;
  actorEmail?: string;
  action: string;
  resource?: string;
  resourceId?: string | number | null;
  details?: Record<string, unknown>;
  request?: Request;
}) {
  try {
    const details = JSON.stringify(sanitizeDetails(input.details ?? {})).slice(0, 4000);
    const ipHash = input.request ? hashRateKey(getClientIp(input.request)) : null;
    await dbRun(
      `INSERT INTO audit_logs (admin_id, actor_email, action, resource, resource_id, details, ip_hash, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        input.admin?.userId ?? null,
        input.admin?.email ?? input.actorEmail ?? null,
        input.action.slice(0, 80),
        input.resource ?? null,
        input.resourceId === null || input.resourceId === undefined ? null : String(input.resourceId),
        details,
        ipHash,
        new Date().toISOString()
      ]
    );
  } catch (error) {
    console.error('[audit] failed to write log', error instanceof Error ? error.message : 'unknown');
  }
}
