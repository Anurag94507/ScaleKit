import { NextResponse } from 'next/server';
import { checkRateLimit } from '@/lib/db';
import { createInquiry } from '@/lib/data/inquiries';
import { cleanMultiline, cleanText, getClientIp, hashRateKey } from '@/lib/request';
import { publicPreflight, withPublicCors } from '@/lib/cors';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

async function handlePost(request: Request) {
  const ip = getClientIp(request);
  const limit = await checkRateLimit('inquiry', hashRateKey(ip), 5, 60_000);

  if (!limit.allowed) {
    return NextResponse.json(
      { error: 'Too many briefs from this connection. Please wait a minute and try again.' },
      { status: 429, headers: { 'Retry-After': '60' } }
    );
  }

  let body: Record<string, unknown>;
  try {
    const raw = await request.text();
    if (raw.length > 30_000) {
      return NextResponse.json({ error: 'The brief is too long.' }, { status: 413 });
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
  const email = cleanText(body.email, 160).toLowerCase();
  const phoneRaw = cleanText(body.phone, 24);
  const company = cleanText(body.company, 120);
  const service = cleanText(body.service, 160);
  const budget = cleanText(body.budget, 80);
  const timeline = cleanText(body.timeline, 80);
  const message = cleanMultiline(body.message, 2500);
  const phone = phoneRaw ? phoneRaw.replace(/[^\d+]/g, '') : null;

  const idempotencyKey =
    request.headers.get('idempotency-key') ||
    (typeof body.idempotencyKey === 'string' ? body.idempotencyKey : '') ||
    (typeof body.submissionId === 'string' ? body.submissionId : '');

  if (name.length < 2) {
    return NextResponse.json({ error: 'Please share your name.' }, { status: 400 });
  }
  if (!EMAIL_PATTERN.test(email)) {
    return NextResponse.json({ error: 'Please share a valid work email.' }, { status: 400 });
  }
  if (phone && (phone.replace(/\D/g, '').length < 7 || phone.replace(/\D/g, '').length > 15)) {
    return NextResponse.json({ error: 'Please check the phone number.' }, { status: 400 });
  }
  if (!service || !budget || !timeline) {
    return NextResponse.json(
      { error: 'Please choose a service, budget range and timeline.' },
      { status: 400 }
    );
  }
  if (service.length > 160 || budget.length > 80 || timeline.length > 80) {
    return NextResponse.json({ error: 'One of the selected options is too long.' }, { status: 400 });
  }
  if (message.length < 10) {
    return NextResponse.json(
      { error: 'Please add a little more detail about the project.' },
      { status: 400 }
    );
  }

  try {
    // The inquiry, lead and pending notifications are saved in one transaction
    // BEFORE any email is attempted or any success response is returned.
    const result = await createInquiry(
      {
        name,
        email,
        phone,
        company: company || null,
        service,
        budget,
        timeline,
        message
      },
      { idempotencyKey: idempotencyKey || null, ipHash: hashRateKey(ip) }
    );

    return NextResponse.json(
      {
        ok: true,
        reference: result.inquiry.reference,
        duplicate: result.duplicate,
        message: result.duplicate
          ? 'This brief was already received.'
          : 'Project brief received.'
      },
      {
        status: result.duplicate ? 200 : 201,
        headers: { 'Cache-Control': 'no-store' }
      }
    );
  } catch (error) {
    console.error('[inquiry] failed to store brief', error instanceof Error ? error.message : 'unknown');
    return NextResponse.json(
      { error: 'We could not store the brief. Please email hello@scalekit.studio.' },
      { status: 500 }
    );
  }
}

export const POST = withPublicCors(handlePost);
export const OPTIONS = publicPreflight;
