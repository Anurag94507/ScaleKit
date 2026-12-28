import { NextResponse } from 'next/server';
import { checkRateLimit, dbTransaction, isPostgres } from '@/lib/db';
import { createConsultationNotifications, processNotifications } from '@/lib/notifications';
import { cleanMultiline, cleanText, getClientIp, hashRateKey } from '@/lib/request';
import { publicPreflight, withPublicCors } from '@/lib/cors';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Short, context-aware callback request.
 *
 * Required: name, phone and consent. Email is optional. The page context
 * (service, industry, demo, source page, referrer) is attached by the form, so
 * a visitor never selects a service they already opened. The lead row is the
 * reliable record even when email delivery is unavailable.
 */
async function handlePost(request: Request) {
  const ip = getClientIp(request);
  const limit = await checkRateLimit('consultation', hashRateKey(ip), 6, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: 'Too many requests. Please wait a minute and try again.' },
      { status: 429, headers: { 'Retry-After': '60' } }
    );
  }

  let body: Record<string, unknown>;
  try {
    const raw = await request.text();
    if (raw.length > 12_000) {
      return NextResponse.json({ error: 'The request is too long.' }, { status: 413 });
    }
    body = JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  // Honeypot: real visitors never fill this hidden field.
  if (typeof body.website === 'string' && body.website.trim()) {
    return NextResponse.json({ error: 'Invalid submission.' }, { status: 400 });
  }

  const name = cleanText(body.name, 80);
  const phoneRaw = cleanText(body.phone, 24);
  const email = cleanText(body.email, 160).toLowerCase();
  const service = cleanText(body.service, 160) || 'General enquiry';
  const serviceSlug = cleanText(body.serviceSlug, 80);
  const industry = cleanText(body.industry, 120);
  const demo = cleanText(body.demo, 80);
  const sourcePage = cleanText(body.sourcePage, 240);
  const referrer = cleanText(body.referrer, 500);
  const message = cleanMultiline(body.message, 1200);
  const consent = body.consent === true;
  const phone = phoneRaw.replace(/[^\d+]/g, '');
  const digits = phone.replace(/\D/g, '');

  if (name.length < 2) {
    return NextResponse.json({ error: 'Please share your name.' }, { status: 400 });
  }
  if (digits.length < 7 || digits.length > 15) {
    return NextResponse.json({ error: 'Please check the phone or WhatsApp number.' }, { status: 400 });
  }
  if (email && !EMAIL_PATTERN.test(email)) {
    return NextResponse.json({ error: 'Please check the email address, or leave it empty.' }, { status: 400 });
  }
  if (!consent) {
    return NextResponse.json({ error: 'Please agree to be contacted about this request.' }, { status: 400 });
  }

  const now = new Date().toISOString();
  const cutoff = new Date(Date.now() - 10 * 60 * 1000).toISOString();

  try {
    const outcome = await dbTransaction(async (q) => {
      // Duplicate protection: same phone, same source, inside ten minutes.
      const recent = await q.get<{ id: number }>(
        'SELECT id FROM leads WHERE phone = ? AND source = ? AND created_at >= ? ORDER BY id DESC LIMIT 1',
        [phone, 'consultation', cutoff]
      );
      if (recent) {
        return { id: Number(recent.id), duplicate: true, notificationIds: [] as number[] };
      }

      // Existing production deployments may not yet have the optional context
      // migration. Keep the lead, consent and context even on that older schema.
      const contextCols = ['industry','demo_slug','service_slug','source_page','referrer','consent_at'];
      const columns = isPostgres()
        ? await q.all<{ column_name:string }>("SELECT column_name FROM information_schema.columns WHERE table_schema = current_schema() AND table_name = 'leads'")
        : await q.all<{ name:string }>("PRAGMA table_info(leads)");
      const names = new Set(columns.map((column) => 'column_name' in column ? column.column_name : column.name));
      const contextReady = contextCols.every(column => names.has(column));
      const contextNote = [message, `Consent: ${now}`, industry && `Industry: ${industry}`, demo && `Demo: ${demo}`, serviceSlug && `Service: ${serviceSlug}`, sourcePage && `Page: ${sourcePage}`, referrer && `Referrer: ${referrer}`].filter(Boolean).join('\n');
      const inserted = contextReady
        ? await q.get<{ id:number }>(`INSERT INTO leads
          (name,email,phone,service,message,source,status,created_at,updated_at,industry,demo_slug,service_slug,source_page,referrer,consent_at)
          VALUES (?,?,?,?,?,'consultation','new',?,?,?,?,?,?,?,?) RETURNING id`,
          [name,email||null,phone,service,message||null,now,now,industry||null,demo||null,serviceSlug||null,sourcePage||null,referrer||null,now])
        : await q.get<{ id:number }>(`INSERT INTO leads
          (name,email,phone,service,message,source,status,created_at,updated_at)
          VALUES (?,?,?,?,?,'consultation','new',?,?) RETURNING id`,
          [name,email||null,phone,service,contextNote,now,now]);
      const leadId = Number(inserted?.id);
      await q.run(
        `INSERT INTO lead_status_history (lead_id, from_status, to_status, changed_by, note, created_at)
         VALUES (?, NULL, 'new', 'website', ?, ?)`,
        [leadId, `Short callback request. Consent given. Context: ${service}${industry ? ` / ${industry}` : ''}.`, now]
      );

      const lead = await q.get<{
        id: number;
        name: string | null;
        email: string | null;
        phone: string | null;
        service: string | null;
        message: string | null;
      }>('SELECT id, name, email, phone, service, message FROM leads WHERE id = ?', [leadId]);
      let notificationIds: number[] = [];
      if (lead) {
        try {
          notificationIds = await createConsultationNotifications(q, {
            ...lead,
            reference: `SK-${leadId}`,
            industry,
            demo,
            sourcePage
          });
        } catch (error) {
          console.error('[consultation] notification skipped', error instanceof Error ? error.message : 'unknown');
        }
      }
      return { id: leadId, duplicate: false, notificationIds };
    });

    if (outcome.notificationIds.length) {
      try {
        await processNotifications(outcome.notificationIds);
      } catch (error) {
        console.error('[consultation] notification delivery failed', error instanceof Error ? error.message : 'unknown');
      }
    }

    return NextResponse.json(
      {
        ok: true,
        reference: `SK-${outcome.id}`,
        duplicate: outcome.duplicate,
        message: outcome.duplicate ? 'We already have this request.' : 'Callback request received.'
      },
      { status: outcome.duplicate ? 200 : 201, headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error) {
    console.error('[consultation] failed to store request', error instanceof Error ? error.message : 'unknown');
    return NextResponse.json(
      { error: 'We could not save the request. Please email hello@scalekit.studio.' },
      { status: 500 }
    );
  }
}

export const POST = withPublicCors(handlePost);
export const OPTIONS = publicPreflight;
