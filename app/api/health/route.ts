import { NextResponse } from 'next/server';
import { dbGet, dbDialect } from '@/lib/db';
import { emailConfig } from '@/lib/email';
import trainedIntent from '@/lib/chat/intent-model.json';
import { getGeminiModelChain } from '@/lib/data/settings';
import { publicPreflight, withPublicCors } from '@/lib/cors';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

async function handleGet() {
  let database = false;
  try {
    await dbGet('SELECT 1 AS ok');
    database = true;
  } catch {
    database = false;
  }

  const email = emailConfig();

  return NextResponse.json(
    {
      ok: true,
      database,
      databaseEngine: dbDialect(),
      assistant: {
        llmConfigured: Boolean(
          process.env.GEMINI_API_KEY ||
            ((process.env.LLM_API_KEY || process.env.ARK_API_KEY) && process.env.LLM_MODEL)
        ),
        geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
        geminiModels: process.env.GEMINI_API_KEY ? getGeminiModelChain() : [],
        fallback: 'approved studio knowledge + trained neural intent classifier',
        intentModel: { architecture: 'MLP 384-48-24-16', trainingExamples: trainedIntent.metrics.training_examples, evaluationExamples: trainedIntent.metrics.evaluation_examples, evaluationAccuracy: trainedIntent.metrics.evaluation_accuracy }
      },
      email: {
        configured: email.configured
      },
      uptime: Math.round(process.uptime())
    },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}

export const GET = withPublicCors(handleGet);
export const OPTIONS = publicPreflight;
