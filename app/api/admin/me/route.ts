import { NextResponse } from 'next/server';
import { requireAdminRequest } from '@/lib/auth/admin';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const guard = await requireAdminRequest(request);
  if (!guard.ok) return guard.response;
  return NextResponse.json(
    {
      admin: guard.admin,
      csrfToken: guard.session.csrfToken,
      expiresAt: guard.session.expiresAt
    },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}
