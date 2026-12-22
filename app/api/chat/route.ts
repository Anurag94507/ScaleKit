import { NextResponse } from 'next/server';
import {
  checkRateLimit,
  ensureChatSession,
  recentChatMessages,
  saveChatMessage
} from '@/lib/db';
import { generateChatReply } from '@/lib/chat/engine';
import type { ChatLang } from '@/lib/chat/types';
import { cleanText, getClientIp, hashRateKey } from '@/lib/request';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const LANGS: ChatLang[] = ['en', 'hi', 'hinglish'];
const SESSION_PATTERN = /^[a-zA-Z0-9-]{8,80}$/;

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit('chat', hashRateKey(ip), 30, 60_000);

  if (!limit.allowed) {
    return NextResponse.json(
      {
        error:
          'You have sent a few messages quickly. Please wait a moment, then continue.'
      },
      { status: 429, headers: { 'Retry-After': '60' } }
    );
  }

  let body: Record<string, unknown>;
  try {
    const raw = await request.text();
    if (raw.length > 8_000) {
      return NextResponse.json({ error: 'Message too long.' }, { status: 413 });
    }
    body = JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'Invalid message.' }, { status: 400 });
  }

  const sessionId = cleanText(body.sessionId, 80);
  const text = cleanText(body.message, 800);
  const selectedLang = LANGS.includes(body.lang as ChatLang)
    ? (body.lang as ChatLang)
    : 'en';

  if (!SESSION_PATTERN.test(sessionId)) {
    return NextResponse.json({ error: 'Invalid chat session.' }, { status: 400 });
  }
  if (!text) {
    return NextResponse.json({ error: 'Write a message first.' }, { status: 400 });
  }

  try {
    // Auto-seed knowledge base if empty
    const { getDb } = await import('@/lib/db');
    const db = getDb();
    const count = (db.prepare('SELECT COUNT(*) as c FROM knowledge_documents').get() as { c: number }).c;
    if (count === 0) {
      try {
        const { seedKnowledgeBase } = await import('@/lib/chat/seed-knowledge');
        seedKnowledgeBase();
      } catch {
        // ignore
      }
    }

    ensureChatSession(sessionId, selectedLang);
    const history = recentChatMessages(sessionId, 8);

    saveChatMessage({
      sessionId,
      role: 'user',
      content: text,
      lang: selectedLang
    });

    const result = await generateChatReply({
      text,
      history,
      selectedLang
    });

    saveChatMessage({
      sessionId,
      role: 'assistant',
      content: result.reply,
      intent: result.intent,
      engine: result.engine,
      lang: result.lang
    });

    return NextResponse.json(result, {
      headers: { 'Cache-Control': 'no-store' }
    });
  } catch (error) {
    console.error('[chat] failed', error);
    return NextResponse.json(
      {
        error:
          'The assistant is having a moment. Please use the project brief or email hello@scalekit.studio.'
      },
      { status: 500 }
    );
  }
}
