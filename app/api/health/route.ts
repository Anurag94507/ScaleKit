import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  let database = false;
  try {
    getDb().prepare('SELECT 1').get();
    database = true;
  } catch {
    database = false;
  }

  return NextResponse.json(
    {
      ok: true,
      database,
      assistant: {
        llmConfigured: Boolean(
          process.env.GEMINI_API_KEY ||
            ((process.env.LLM_API_KEY || process.env.ARK_API_KEY) && process.env.LLM_MODEL)
        ),
        fallback: 'studio knowledge engine'
      },
      uptime: Math.round(process.uptime())
    },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}
