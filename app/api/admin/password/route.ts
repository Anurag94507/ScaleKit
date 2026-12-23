import { NextResponse } from 'next/server';
import { changeOwnPassword, requireAdminRequest } from '@/lib/auth/admin';
import { readJsonBody } from '@/lib/http';
import { logAudit } from '@/lib/audit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const guard = await requireAdminRequest(request, { mutate: true, allowStaff: true });
  if (!guard.ok) return guard.response;

  const parsed = await readJsonBody(request, 2_000);
  if (!parsed.ok) return parsed.response;
  const currentPassword = typeof parsed.body.currentPassword === 'string' ? parsed.body.currentPassword : '';
  const newPassword = parsed.body.newPassword;

  const result = await changeOwnPassword(guard.admin.userId, currentPassword, newPassword);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  await logAudit({ admin: guard.admin, action: 'admin.password.changed', resource: 'profile', resourceId: guard.admin.userId, request });
  return NextResponse.json({ ok: true, message: 'Password updated.' });
}
