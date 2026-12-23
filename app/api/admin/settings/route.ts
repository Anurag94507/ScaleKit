import { NextResponse } from 'next/server';
import { requireAdminRequest } from '@/lib/auth/admin';
import {
  getAppSettings,
  getGeminiModelChain,
  listAdminProfiles,
  listAuditLogs,
  listLlmDiagnostics,
  updateAppSettings
} from '@/lib/data/settings';
import { runRetentionCleanup } from '@/lib/data/inquiries';
import { emailConfig } from '@/lib/email';
import { dbDialect } from '@/lib/db';
import { testGeminiConnection } from '@/lib/chat/engine';
import { readJsonBody } from '@/lib/http';
import { logAudit } from '@/lib/audit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const guard = await requireAdminRequest(request);
  if (!guard.ok) return guard.response;

  const [settings, profiles, auditLogs, diagnostics] = await Promise.all([
    getAppSettings(),
    listAdminProfiles(),
    listAuditLogs(80),
    listLlmDiagnostics(20)
  ]);
  const email = emailConfig();
  return NextResponse.json(
    {
      settings,
      profiles,
      auditLogs,
      diagnostics,
      email: {
        configured: email.configured,
        hasApiKey: email.hasApiKey,
        hasFrom: email.hasFrom,
        hasOwner: email.hasOwner,
        from: email.from,
        ownerEmail: email.ownerEmail
      },
      gemini: {
        configured: Boolean(process.env.GEMINI_API_KEY),
        models: getGeminiModelChain()
      },
      database: dbDialect()
    },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}

export async function PATCH(request: Request) {
  const guard = await requireAdminRequest(request, { mutate: true, roles: ['owner', 'admin'] });
  if (!guard.ok) return guard.response;

  const parsed = await readJsonBody(request, 10_000);
  if (!parsed.ok) return parsed.response;
  const result = await updateAppSettings(parsed.body);
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });

  await logAudit({
    admin: guard.admin,
    action: 'settings.updated',
    resource: 'app_settings',
    details: { keys: Object.keys(parsed.body) },
    request
  });
  return NextResponse.json({ ok: true, settings: result.settings });
}

export async function POST(request: Request) {
  const guard = await requireAdminRequest(request, { mutate: true, roles: ['owner', 'admin'] });
  if (!guard.ok) return guard.response;
  const parsed = await readJsonBody(request, 2_000);
  if (!parsed.ok) return parsed.response;
  const action = parsed.body.action;

  if (action === 'test_gemini') {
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

  if (action === 'run_retention') {
    if (parsed.body.confirm !== 'RUN CLEANUP') {
      return NextResponse.json(
        { error: 'Type RUN CLEANUP to confirm the retention cleanup.' },
        { status: 400 }
      );
    }
    const settings = await getAppSettings();
    const days = Number(parsed.body.days ?? settings.retention_days ?? 365);
    const result = await runRetentionCleanup(days);
    await logAudit({
      admin: guard.admin,
      action: 'privacy.retention_cleanup',
      resource: 'inquiries',
      details: result,
      request
    });
    return NextResponse.json({ ok: true, result });
  }

  return NextResponse.json({ error: 'Unknown action.' }, { status: 400 });
}
