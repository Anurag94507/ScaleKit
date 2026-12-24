import { NextResponse } from 'next/server';
import { checkRateLimit } from '@/lib/db';
import { createConsultation } from '@/lib/data/resources';
import { cleanText, getClientIp, hashRateKey } from '@/lib/request';
import { publicPreflight, withPublicCors } from '@/lib/cors';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

async function handlePost(request: Request) {
  const ip = getClientIp(request);
  const limit = await checkRateLimit('consultation', hashRateKey(ip), 5, 60_000);

  if (!limit.allowed) {
    return NextResponse.json(
      { error: 'Too many requests. Please wait a minute.' },
      { status: 429, headers: { 'Retry-After': '60' } }
    );
  }

  let body: Record<string, unknown>;
  try {
    const raw = await request.text();
    if (raw.length > 10_000) {
      return NextResponse.json({ error: 'Request too large.' }, { status: 413 });
    }
    body = JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }

  const name = cleanText(body.name, 80);
  const email = cleanText(body.email, 160).toLowerCase();
  const phone = cleanText(body.phone, 24);
  const preferredDate = cleanText(body.preferredDate, 40);
  const preferredTime = cleanText(body.preferredTime, 40);
  const message = cleanText(body.message, 1000);

  if (name.length < 2) {
    return NextResponse.json({ error: 'Please share your name.' }, { status: 400 });
  }
  if (!EMAIL_PATTERN.test(email)) {
    return NextResponse.json({ error: 'Please share a valid email.' }, { status: 400 });
  }
  if (preferredDate && !/^\d{4}-\d{2}-\d{2}$/.test(preferredDate)) {
    return NextResponse.json({ error: 'Preferred date must use YYYY-MM-DD.' }, { status: 400 });
  }

  try {
    const id = await createConsultation({
      name,
      email,
      phone: phone || null,
      preferred_date: preferredDate || null,
      preferred_time: preferredTime || null,
      message: message || null
    });

    return NextResponse.json(
      { ok: true, id, message: 'Consultation request received.' },
      { status: 201, headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error) {
    console.error('[consultation] failed', error instanceof Error ? error.message : 'unknown');
    return NextResponse.json(
      { error: 'We could not store the request. Please email hello@scalekit.studio.' },
      { status: 500 }
    );
  }
}

export const POST = withPublicCors(handlePost);
export const OPTIONS = publicPreflight;
