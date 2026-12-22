import { NextResponse } from 'next/server';
import { createInquiry, checkRateLimit } from '@/lib/db';
import { cleanMultiline, cleanText, getClientIp, hashRateKey } from '@/lib/request';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit('inquiry', hashRateKey(ip), 5, 60_000);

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

  const name = cleanText(body.name, 80);
  const email = cleanText(body.email, 160).toLowerCase();
  const phoneRaw = cleanText(body.phone, 24);
  const company = cleanText(body.company, 120);
  const service = cleanText(body.service, 160);
  const budget = cleanText(body.budget, 80);
  const timeline = cleanText(body.timeline, 80);
  const message = cleanMultiline(body.message, 2500);
  const phone = phoneRaw ? phoneRaw.replace(/[^\d+]/g, '') : null;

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
  if (message.length < 10) {
    return NextResponse.json(
      { error: 'Please add a little more detail about the project.' },
      { status: 400 }
    );
  }

  try {
    const result = createInquiry({
      name,
      email,
      phone,
      company: company || null,
      service,
      budget,
      timeline,
      message
    });

    // Create a lead record for the inquiry
    try {
      const { getDb } = await import('@/lib/db');
      getDb()
        .prepare(
          `INSERT INTO leads (inquiry_id, source, status) VALUES (?, 'website', 'new')`
        )
        .run(result.id);
    } catch {
      // lead creation is non-critical
    }

    return NextResponse.json(
      {
        ok: true,
        reference: result.reference,
        message: 'Project brief received.'
      },
      {
        status: 201,
        headers: { 'Cache-Control': 'no-store' }
      }
    );
  } catch (error) {
    console.error('[inquiry] failed to store brief', error);
    return NextResponse.json(
      { error: 'We could not store the brief. Please email hello@scalekit.studio.' },
      { status: 500 }
    );
  }
}
