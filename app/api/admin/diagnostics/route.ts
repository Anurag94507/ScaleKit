import { NextResponse } from 'next/server';
import { requireAdminRequest } from '@/lib/auth/admin';
import { getGeminiModelChain, listLlmDiagnostics } from '@/lib/data/settings';
import { getChatStats } from '@/lib/data/chat';
import { testGeminiConnection } from '@/lib/chat/engine';
import { logAudit } from '@/lib/audit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const guard = await requireAdminRequest(request);
  if (!guard.ok) return guard.response;

  const [diagnostics, chat] = await Promise.all([listLlmDiagnostics(40), getChatStats()]);
  return NextResponse.json(
    {
      gemini: {
        configured: Boolean(process.env.GEMINI_API_KEY),
        models: getGeminiModelChain()
      },
      openaiCompatible: {
        configured: Boolean((process.env.LLM_API_KEY || process.env.ARK_API_KEY) && process.env.LLM_MODEL)
      },
      diagnostics,
      engineCounts: chat.engineCounts
    },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}

export async function POST(request: Request) {
  const guard = await requireAdminRequest(request, { mutate: true, roles: ['owner', 'admin'] });
  if (!guard.ok) return guard.response;
  const result = await testGeminiConnection();
  await logAudit({
    admin: guard.admin,
    action: 'diagnostics.gemini_tested',
    resource: 'llm',
    details: { ok: result.ok, model: 'model' in result ? result.model : null },
    request
  });
  return NextResponse.json({ ok: true, result });
}
