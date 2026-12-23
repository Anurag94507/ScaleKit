import 'server-only';
import { createChatbotLead } from '@/lib/data/leads';
import { getAppSettings } from '@/lib/data/settings';
import type { ChatLang } from './types';

const EMAIL_RE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
const PHONE_RE = /(?:\+?\d[\d\s().-]{8,17}\d)/;
const NAME_PATTERNS = [
  /\bmy name is\s+([A-Za-z][A-Za-z .'-]{1,60})/i,
  /\bthis is\s+([A-Za-z][A-Za-z .'-]{1,60})/i,
  /\bmera naam\s+([A-Za-z\u0900-\u097F][A-Za-z\u0900-\u097F .'-]{1,60})\s*(?:hai|है)/i,
  /\bmujhe\s+([A-Za-z][A-Za-z .'-]{1,40})\s+kehte/i
];
const CONSENT_PATTERNS = [
  /\b(please|you can|you may|feel free to|go ahead and)\s+(contact|call|email|whatsapp|reach out to|message)\s+me\b/i,
  /\b(contact|call|email|whatsapp|reach out to)\s+me\b/i,
  /\byes[,.! ]+(please\s+)?(contact|call|email|whatsapp|reach out)/i,
  /\b(ok|okay|sure)[,.! ]+(you can\s+)?(contact|call|email|whatsapp|reach out)/i,
  /\bi\s+(consent|agree|give (you )?permission)\b/i,
  /\bcontact kar sakte\b|\bcall kar sakte\b|\bemail kar sakte\b|\bcontact kar lena\b|\bmujhe (call|email|contact) kar/i,
  /\bhaan[,. ]*(aap\s+)?(contact|call|email|whatsapp)\b|\btheek hai[,. ]*(aap\s+)?(contact|call|email)/i,
  /संपर्क कर (सकते|लीजिए)|कॉल कर (सकते|लीजिए)|ईमेल कर (सकते|लीजिए)|मुझे (कॉल|ईमेल|संपर्क) कर/i
];

export function extractContact(text: string) {
  const email = text.match(EMAIL_RE)?.[0]?.toLowerCase() || null;
  const phoneMatch = text.match(PHONE_RE)?.[0]?.replace(/[^\d+]/g, '') || null;
  const phoneDigits = phoneMatch ? phoneMatch.replace(/\D/g, '').length : 0;
  const phone = phoneDigits >= 10 && phoneDigits <= 15 ? phoneMatch : null;
  let name: string | null = null;
  for (const pattern of NAME_PATTERNS) {
    const match = text.match(pattern);
    if (match?.[1]) {
      name = match[1].trim().replace(/\s+/g, ' ').slice(0, 80);
      break;
    }
  }
  return { email, phone, name };
}

export function hasContactConsent(text: string) {
  return CONSENT_PATTERNS.some((pattern) => pattern.test(text));
}

const SERVICE_BY_INTENT: Record<string, string> = {
  website: 'Website or e-commerce development',
  ads: 'Meta Ads and Google Ads',
  leads: 'Lead generation and performance marketing',
  social: 'Social media marketing and management',
  app: 'Android and iOS app development',
  webapp: 'Custom web application',
  creative: 'Creative advertising, reels and content strategy',
  ux: 'UI/UX design',
  services: 'Not specified yet',
  process: 'Not specified yet'
};

export function captureConfirmation(lang: ChatLang) {
  if (lang === 'hi') {
    return ' आपकी संपर्क जानकारी स्टूडियो टीम के पास सुरक्षित कर दी गई है। टीम आपसे संपर्क करेगी।';
  }
  if (lang === 'hinglish') {
    return ' Aapki contact details studio team ke paas save ho gayi hain. Team aapse contact karegi.';
  }
  return ' Your contact details are saved for the studio team, and they will follow up with you.';
}

/**
 * Create a lead only when the visitor shared an email/phone AND used an
 * explicit consent phrase. Runs after the chat reply is generated.
 */
export async function maybeCaptureLead(input: {
  sessionId: string;
  userText: string;
  recentUserMessages: string[];
  intent: string | null;
  lang: ChatLang;
}) {
  try {
    const settings = await getAppSettings();
    if (settings.chat_lead_capture_enabled === false) return null;

    const allUserText = [...input.recentUserMessages, input.userText].join('\n');
    const contact = extractContact(allUserText);
    if (!contact.email && !contact.phone) return null;
    if (!hasContactConsent(allUserText)) return null;

    const service = input.intent ? SERVICE_BY_INTENT[input.intent] : null;
    const summaryMessages = [...input.recentUserMessages, input.userText]
      .map((message) => message.replace(/\s+/g, ' ').trim())
      .filter(Boolean)
      .slice(-4)
      .join(' | ')
      .slice(0, 600);

    // Qualified when we know the service interest; otherwise captured as new.
    const status: 'new' | 'qualified' =
      service && service !== 'Not specified yet' ? 'qualified' : 'new';

    const result = await createChatbotLead({
      sessionId: input.sessionId,
      name: contact.name,
      email: contact.email,
      phone: contact.phone,
      service,
      message: summaryMessages,
      status
    });
    if (result.duplicate) return { captured: false, duplicate: true, leadId: Number(result.lead.id) };
    return { captured: true, duplicate: false, leadId: Number(result.lead.id), qualified: status === 'qualified' };
  } catch (error) {
    console.error('[chat] lead capture failed', error instanceof Error ? error.message : 'unknown');
    return null;
  }
}
