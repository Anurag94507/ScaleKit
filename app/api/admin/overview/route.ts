import { NextResponse } from 'next/server';
import { requireAdminRequest } from '@/lib/auth/admin';
import { getOverviewStats } from '@/lib/data/settings';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const guard = await requireAdminRequest(request);
  if (!guard.ok) return guard.response;
  const stats = await getOverviewStats();
  return NextResponse.json(stats, { headers: { 'Cache-Control': 'no-store' } });
}
