import { NextResponse } from 'next/server';
import { checkRateLimit, dbTransaction } from '@/lib/db';
import {
  ensureChatSession,
  recentChatMessages,
  saveChatMessage,
  updateChatSessionStatus,
  getChatSessionDetail
} from '@/lib/data/chat';
import { seedKnowledgeBaseIfEmpty } from '@/lib/data/knowledge';
import { createNotification } from '@/lib/notifications';
import { generateChatReply } from '@/lib/chat/engine';
import { captureConfirmation, maybeCaptureLead } from '@/lib/chat/lead-capture';
import type { ChatLang } from '@/lib/chat/types';
import { cleanText, getClientIp, hashRateKey } from '@/lib/request';
import { publicPreflight, withPublicCors } from '@/lib/cors';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const LANGS: ChatLang[] = ['en', 'hi', 'hinglish'];
const SESSION_PATTERN = /^[a-zA-Z0-9-]{8,80}$/;

async function handlePost(request: Request) {
  const ip = getClientIp(request);
  const ipLimit = await checkRateLimit('chat', hashRateKey(ip), 30, 60_000);

  if (!ipLimit.allowed) {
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

  // Per-session limit protects one conversation from abuse without blocking others.
  const sessionLimit = await checkRateLimit('chat_session', hashRateKey(sessionId), 20, 60_000);
  if (!sessionLimit.allowed) {
    return NextResponse.json(
      { error: 'This chat is sending messages too quickly. Please wait a minute.' },
      { status: 429, headers: { 'Retry-After': '60' } }
    );
  }

  try {
    await seedKnowledgeBaseIfEmpty();

    const existingDetail = await getChatSessionDetail(sessionId);
    const previousStatus = existingDetail?.session.status || 'open';

    await ensureChatSession(sessionId, selectedLang);
    // History is scoped strictly to this session id.
    const history = await recentChatMessages(sessionId, 8);

    await saveChatMessage({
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

    let replyText = result.reply;

    // Consent-based lead capture (only after explicit consent + contact details).
    let leadCaptured = false;
    try {
      const leadResult = await maybeCaptureLead({
        sessionId,
        userText: text,
        recentUserMessages: history
          .filter((message) => message.role === 'user')
          .slice(-3)
          .map((message) => message.content),
        intent: result.intent,
        lang: result.lang
      });
      if (leadResult?.captured) {
        leadCaptured = true;
        replyText = `${replyText}${captureConfirmation(result.lang)}`;
      }
    } catch (error) {
      console.error('[chat] lead capture skipped', error instanceof Error ? error.message : 'unknown');
    }

    // Human handoff: mark the session and notify the admin notification centre.
    if (result.handoff && previousStatus !== 'handoff') {
      try {
        await dbTransaction(async (q) => {
          await createNotification(q, {
            type: 'chat_handoff',
            title: 'Chat visitor asked for a human',
            body: `Session ${sessionId} requested human follow-up. Review the conversation in Chatbot conversations.`,
            link: `/admin/chat?session=${encodeURIComponent(sessionId)}`,
            audience: 'admin'
          });
        });
      } catch (error) {
        console.error('[chat] handoff notification failed', error instanceof Error ? error.message : 'unknown');
      }
    }
    if (result.handoff) {
      await updateChatSessionStatus(sessionId, 'handoff');
    }

    await saveChatMessage({
      sessionId,
      role: 'assistant',
      content: replyText,
      intent: result.intent,
      engine: result.engine,
      provider: result.provider ?? null,
      providerModel: result.model ?? null,
      providerStatus: result.engine === 'llm' ? 200 : null,
      fallbackReason: result.fallbackReason ?? null,
      latencyMs: null,
      lang: result.lang
    });

    if (result.intent) {
      await dbTransaction(async (q) => {
        await q.run('UPDATE chat_sessions SET last_intent = ? WHERE id = ?', [result.intent, sessionId]);
      });
    }

    return NextResponse.json(
      {
        reply: replyText,
        intent: result.intent,
        lang: result.lang,
        engine: result.engine,
        suggestions: result.suggestions,
        cta: result.cta,
        handoff: Boolean(result.handoff),
        leadCaptured
      },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error) {
    console.error('[chat] failed', error instanceof Error ? error.message : 'unknown');
    return NextResponse.json(
      {
        error:
          'The assistant is having a moment. Please use the project brief or email hello@scalekit.studio.'
      },
      { status: 500 }
    );
  }
}

export const POST = withPublicCors(handlePost);
export const OPTIONS = publicPreflight;
