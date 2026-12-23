import 'server-only';
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { dbGet, dbRun, dbTransaction } from '@/lib/db';
import { getClientIp, hashRateKey, cleanText } from '@/lib/request';
import { isSameOrigin } from '@/lib/http';
import {
  generateToken,
  hashToken,
  safeEqual,
  validatePasswordStrength,
  verifyPassword,
  hashPassword
} from './password';
import type { AdminRole } from '@/lib/types';

export const ADMIN_SESSION_COOKIE = 'scalekit_admin_session';
export const SESSION_TTL_MS = 8 * 60 * 60 * 1000;
const RESET_TOKEN_TTL_MS = 30 * 60 * 1000;

export type AdminUser = {
  id: string;
  userId: string;
  email: string;
  name: string;
  role: AdminRole;
};

type ProfileRow = {
  id: number | string;
  user_id: string;
  email: string | null;
  name: string;
  role: string;
  status: string;
  password_hash: string | null;
};

type SessionRow = {
  id: string;
  admin_id: string;
  csrf_token: string;
  expires_at: string | Date;
};

export type AdminSession = {
  token: string;
  adminId: string;
  csrfToken: string;
  expiresAt: string;
};

function toAdmin(row: ProfileRow): AdminUser {
  return {
    id: String(row.id),
    userId: row.user_id,
    email: (row.email || row.user_id).toLowerCase(),
    name: row.name,
    role: row.role as AdminRole
  };
}

function cookieOptions(maxAgeSeconds: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict' as const,
    path: '/',
    maxAge: maxAgeSeconds
  };
}

export function getSessionTokenFromRequest(request: Request): string {
  const cookieHeader = request.headers.get('cookie') || '';
  for (const part of cookieHeader.split(';')) {
    const [name, ...rest] = part.trim().split('=');
    if (name === ADMIN_SESSION_COOKIE) return decodeURIComponent(rest.join('='));
  }
  return '';
}

export function getSessionTokenFromStore(store: Awaited<ReturnType<typeof cookies>>): string {
  return store.get(ADMIN_SESSION_COOKIE)?.value || '';
}

export function canMutate(role: AdminRole) {
  return role === 'owner' || role === 'admin';
}

export async function verifyAdminCredentials(emailInput: string, password: string) {
  const email = cleanText(emailInput, 160).toLowerCase();
  if (!email || !password) return null;
  const row = await dbGet<ProfileRow>(
    `SELECT id, user_id, email, name, role, status, password_hash
     FROM profiles WHERE lower(user_id) = ? OR lower(email) = ? LIMIT 1`,
    [email, email]
  );
  if (!row || row.status !== 'active') return null;
  if (!verifyPassword(password, row.password_hash)) return null;
  return toAdmin(row);
}

export async function createAdminSession(
  admin: AdminUser,
  meta: { request?: Request; ipHash?: string; userAgent?: string } = {}
): Promise<AdminSession & { cookieMaxAge: number }> {
  const token = generateToken(32);
  const csrfToken = generateToken(24);
  const now = Date.now();
  const expiresAt = new Date(now + SESSION_TTL_MS).toISOString();
  const ipHash = meta.ipHash || (meta.request ? hashRateKey(getClientIp(meta.request)) : null);
  const userAgent = (meta.userAgent || meta.request?.headers.get('user-agent') || '').slice(0, 300);

  await dbTransaction(async (q) => {
    await q.run('DELETE FROM admin_sessions WHERE expires_at < ?', [new Date().toISOString()]);
    await q.run(
      `INSERT INTO admin_sessions (id, admin_id, csrf_token, expires_at, last_seen_at, created_at, ip_hash, user_agent)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [hashToken(token), admin.userId, csrfToken, expiresAt, new Date().toISOString(), new Date().toISOString(), ipHash, userAgent]
    );
    await q.run('UPDATE profiles SET last_login_at = ?, updated_at = ? WHERE user_id = ?', [
      new Date().toISOString(),
      new Date().toISOString(),
      admin.userId
    ]);
  });

  return { token, adminId: admin.userId, csrfToken, expiresAt, cookieMaxAge: Math.floor(SESSION_TTL_MS / 1000) };
}

export async function getSessionByToken(token: string): Promise<{ admin: AdminUser; session: AdminSession } | null> {
  if (!token || token.length < 32) return null;
  const row = await dbGet<SessionRow & ProfileRow>(
    `SELECT s.id AS session_id, s.admin_id, s.csrf_token, s.expires_at,
            p.id, p.user_id, p.email, p.name, p.role, p.status, p.password_hash
     FROM admin_sessions s
     JOIN profiles p ON p.user_id = s.admin_id
     WHERE s.id = ? LIMIT 1`,
    [hashToken(token)]
  );
  if (!row) return null;
  const expires = row.expires_at instanceof Date ? row.expires_at : new Date(row.expires_at);
  if (Number.isNaN(expires.getTime()) || expires.getTime() < Date.now()) {
    await dbRun('DELETE FROM admin_sessions WHERE id = ?', [hashToken(token)]);
    return null;
  }
  if (row.status !== 'active') return null;

  return {
    admin: toAdmin(row),
    session: {
      token,
      adminId: row.admin_id,
      csrfToken: row.csrf_token,
      expiresAt: expires.toISOString()
    }
  };
}

export async function destroyAdminSession(token: string) {
  if (!token) return;
  await dbRun('DELETE FROM admin_sessions WHERE id = ?', [hashToken(token)]);
}

export async function destroyAllSessionsForAdmin(userId: string) {
  await dbRun('DELETE FROM admin_sessions WHERE admin_id = ?', [userId]);
}

export function setSessionCookie(response: NextResponse, token: string, maxAge = Math.floor(SESSION_TTL_MS / 1000)) {
  response.cookies.set(ADMIN_SESSION_COOKIE, token, cookieOptions(maxAge));
}

export function clearSessionCookie(response: NextResponse) {
  response.cookies.set(ADMIN_SESSION_COOKIE, '', cookieOptions(0));
}

type GuardOptions = {
  mutate?: boolean;
  roles?: AdminRole[];
  /** Allow staff (normally read-only) to perform this specific mutation. */
  allowStaff?: boolean;
};

export type GuardResult =
  | { ok: true; admin: AdminUser; session: AdminSession }
  | { ok: false; response: NextResponse };

/**
 * Server-side authorisation for admin API routes.
 * - Validates the session cookie against the database.
 * - Enforces role permissions on mutations.
 * - Enforces CSRF token + same-origin checks on mutations.
 */
export async function requireAdminRequest(
  request: Request,
  options: GuardOptions = {}
): Promise<GuardResult> {
  const token = getSessionTokenFromRequest(request);
  const found = await getSessionByToken(token);
  if (!found) {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Unauthorized.' }, { status: 401 })
    };
  }

  const { admin, session } = found;

  if (options.roles && !options.roles.includes(admin.role)) {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Forbidden.' }, { status: 403 })
    };
  }

  if (options.mutate) {
    if (!canMutate(admin.role) && !options.allowStaff) {
      return {
        ok: false,
        response: NextResponse.json(
          { error: 'Forbidden. Your role is read-only.' },
          { status: 403 }
        )
      };
    }
    if (!isSameOrigin(request)) {
      return {
        ok: false,
        response: NextResponse.json({ error: 'Cross-site request blocked.' }, { status: 403 })
      };
    }
    const headerToken = request.headers.get('x-csrf-token') || '';
    if (!headerToken || !safeEqual(headerToken, session.csrfToken)) {
      return {
        ok: false,
        response: NextResponse.json({ error: 'Invalid or missing CSRF token.' }, { status: 403 })
      };
    }
    const contentType = (request.headers.get('content-type') || '').toLowerCase();
    if (!contentType.includes('application/json')) {
      return {
        ok: false,
        response: NextResponse.json({ error: 'JSON content type is required.' }, { status: 415 })
      };
    }
  }

  return { ok: true, admin, session };
}

/** Server-component guard for /admin pages. */
export async function getPageAdmin() {
  const store = await cookies();
  const token = getSessionTokenFromStore(store);
  return getSessionByToken(token);
}

// ---------------------------------------------------------------------------
// Password resets
// ---------------------------------------------------------------------------
export async function issuePasswordReset(emailInput: string) {
  const email = cleanText(emailInput, 160).toLowerCase();
  if (!email) return null;
  const row = await dbGet<ProfileRow>(
    `SELECT id, user_id, email, name, role, status, password_hash
     FROM profiles WHERE (lower(email) = ? OR lower(user_id) = ?) AND status = 'active' LIMIT 1`,
    [email, email]
  );
  if (!row) return null;

  const rawToken = generateToken(32);
  const expiresAt = new Date(Date.now() + RESET_TOKEN_TTL_MS).toISOString();
  await dbTransaction(async (q) => {
    await q.run('DELETE FROM password_reset_tokens WHERE admin_id = ? AND used_at IS NULL', [row.user_id]);
    await q.run(
      'INSERT INTO password_reset_tokens (admin_id, token_hash, expires_at, created_at) VALUES (?, ?, ?, ?)',
      [row.user_id, hashToken(rawToken), expiresAt, new Date().toISOString()]
    );
  });
  return { token: rawToken, admin: toAdmin(row) };
}

export async function consumePasswordReset(rawToken: string, newPassword: unknown) {
  const strengthError = validatePasswordStrength(newPassword);
  if (strengthError) return { ok: false as const, error: strengthError };
  if (!rawToken || rawToken.length < 32) return { ok: false as const, error: 'Invalid reset link.' };

  const tokenHash = hashToken(rawToken);
  const row = await dbGet<{ id: number; admin_id: string; expires_at: string | Date; used_at: string | null }>(
    'SELECT id, admin_id, expires_at, used_at FROM password_reset_tokens WHERE token_hash = ? LIMIT 1',
    [tokenHash]
  );
  if (!row || row.used_at) return { ok: false as const, error: 'Invalid or already used reset link.' };
  const expires = row.expires_at instanceof Date ? row.expires_at : new Date(row.expires_at);
  if (expires.getTime() < Date.now()) {
    return { ok: false as const, error: 'Reset link has expired. Request a new one.' };
  }

  const passwordHash = hashPassword(newPassword as string);
  const now = new Date().toISOString();
  await dbTransaction(async (q) => {
    await q.run('UPDATE profiles SET password_hash = ?, updated_at = ? WHERE user_id = ?', [
      passwordHash,
      now,
      row.admin_id
    ]);
    await q.run('UPDATE password_reset_tokens SET used_at = ? WHERE id = ?', [now, row.id]);
    await q.run('DELETE FROM admin_sessions WHERE admin_id = ?', [row.admin_id]);
  });

  return { ok: true as const, userId: row.admin_id };
}

export async function changeOwnPassword(userId: string, currentPassword: string, newPassword: unknown) {
  const strengthError = validatePasswordStrength(newPassword);
  if (strengthError) return { ok: false as const, error: strengthError };
  const row = await dbGet<ProfileRow>(
    'SELECT id, user_id, email, name, role, status, password_hash FROM profiles WHERE user_id = ? LIMIT 1',
    [userId]
  );
  if (!row || !verifyPassword(currentPassword, row.password_hash)) {
    return { ok: false as const, error: 'Current password is incorrect.' };
  }
  const now = new Date().toISOString();
  await dbRun('UPDATE profiles SET password_hash = ?, updated_at = ? WHERE user_id = ?', [
    hashPassword(newPassword as string),
    now,
    userId
  ]);
  // Keep the current session; drop all other sessions.
  return { ok: true as const };
}

export async function createOrUpdateAdmin(input: {
  email: string;
  password?: string;
  name?: string;
  role?: AdminRole;
  status?: 'active' | 'disabled';
}) {
  const email = cleanText(input.email, 160).toLowerCase();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return { ok: false as const, error: 'A valid email is required.' };
  }
  const role: AdminRole = input.role === 'owner' || input.role === 'staff' ? input.role : 'admin';
  const name = cleanText(input.name, 120) || email.split('@')[0];
  const existing = await dbGet<ProfileRow>(
    'SELECT id, user_id, email, name, role, status, password_hash FROM profiles WHERE user_id = ? OR lower(email) = ? LIMIT 1',
    [email, email]
  );

  if (input.password !== undefined) {
    const strengthError = validatePasswordStrength(input.password);
    if (strengthError) return { ok: false as const, error: strengthError };
  }

  const now = new Date().toISOString();
  if (existing) {
    const updates: string[] = ['name = ?', 'role = ?', 'email = ?', 'updated_at = ?'];
    const params: unknown[] = [name, role, email, now];
    if (input.password) {
      updates.push('password_hash = ?');
      params.push(hashPassword(input.password));
    }
    if (input.status) {
      updates.push('status = ?');
      params.push(input.status);
    }
    params.push(existing.user_id);
    await dbRun(`UPDATE profiles SET ${updates.join(', ')} WHERE user_id = ?`, params as never[]);
    return { ok: true as const, userId: existing.user_id, created: false };
  }

  if (!input.password) return { ok: false as const, error: 'A password is required for a new admin.' };

  await dbRun(
    `INSERT INTO profiles (user_id, email, name, role, status, password_hash, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [email, email, name, role, input.status || 'active', hashPassword(input.password), now, now]
  );
  return { ok: true as const, userId: email, created: true };
}
