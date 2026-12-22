import { NextResponse } from 'next/server';
import { getDb, checkRateLimit } from '@/lib/db';
import { cleanText, getClientIp, hashRateKey } from '@/lib/request';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit('consultation', hashRateKey(ip), 5, 60_000);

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

  try {
    const db = getDb();
    const result = db
      .prepare(
        `INSERT INTO consultations (preferred_date, preferred_time, contact_details, status)
         VALUES (?, ?, ?, 'pending')`
      )
      .run(
        preferredDate || null,
        preferredTime || null,
        JSON.stringify({ name, email, phone, message })
      );

    return NextResponse.json(
      { ok: true, id: result.lastInsertRowid, message: 'Consultation request received.' },
      { status: 201, headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error) {
    console.error('[consultation] failed', error);
    return NextResponse.json(
      { error: 'We could not store the request. Please email hello@scalekit.studio.' },
      { status: 500 }
    );
  }
}