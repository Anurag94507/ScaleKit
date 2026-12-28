import 'server-only';
import { escapeHtml } from '@/lib/http';

export type EmailResult = {
  ok: boolean;
  skipped?: boolean;
  messageId?: string;
  error?: string;
};

export function emailConfig() {
  const cloudflare = Boolean(process.env.CLOUDFLARE_EMAIL_TOKEN && process.env.CLOUDFLARE_EMAIL_ACCOUNT_ID);
  const provider = cloudflare ? 'cloudflare' : 'resend';
  const apiKey = cloudflare ? process.env.CLOUDFLARE_EMAIL_TOKEN || '' : process.env.RESEND_API_KEY || '';
  const from = process.env.EMAIL_FROM || '';
  const ownerEmail = process.env.OWNER_EMAIL || '';
  return {
    provider,
    configured: Boolean(apiKey && from && ownerEmail),
    hasApiKey: Boolean(apiKey),
    hasFrom: Boolean(from),
    hasOwner: Boolean(ownerEmail),
    from,
    ownerEmail
  };
}

function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL || 'http://127.0.0.1:3002').replace(/\/$/, '');
}

function textToHtml(text: string) {
  return `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.6;color:#151513">${text
    .split('\n')
    .map((line) => `<p style="margin:0 0 10px">${escapeHtml(line) || '&nbsp;'}</p>`)
    .join('')}</div>`;
}

/**
 * Send an email through a configured provider. Never throws: failures are returned so the
 * caller can record an honest delivery status.
 */
export async function sendEmail(input: {
  to: string;
  subject: string;
  text: string;
  html?: string;
  replyTo?: string;
}): Promise<EmailResult> {
  const config = emailConfig();
  if (!config.configured) {
    return {
      ok: false,
      skipped: true,
      error:
        'Email provider is not configured. Set an email provider token, EMAIL_FROM and OWNER_EMAIL in the server environment.'
    };
  }
  const to = input.to.trim();
  if (!to || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(to)) {
    return { ok: false, error: 'Invalid recipient email address.' };
  }

  // Cloudflare's free plan is owner-only. Do not attempt to send to unverified customers.
  if (config.provider === 'cloudflare') {
    if (to.toLowerCase() !== config.ownerEmail.trim().toLowerCase()) {
      return { ok: false, skipped: true, error: 'Free Cloudflare Email Sending is limited to the verified owner address.' };
    }
    const accountId = process.env.CLOUDFLARE_EMAIL_ACCOUNT_ID || '';
    if (!/^[a-f0-9]{32}$/i.test(accountId)) return { ok: false, error: 'Invalid Cloudflare email account ID.' };
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10_000);
    try {
      const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${accountId}/email/sending/send`, {
        method: 'POST',
        signal: controller.signal,
        headers: {
          Authorization: `Bearer ${process.env.CLOUDFLARE_EMAIL_TOKEN}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          from: config.from,
          to,
          subject: input.subject,
          text: input.text,
          html: input.html || textToHtml(input.text),
          ...(input.replyTo ? { reply_to: input.replyTo } : {})
        })
      });
      const payload = (await response.json().catch(() => ({}))) as {
        success?: boolean;
        result?: { message_id?: string; delivered?: string[]; queued?: string[]; permanent_bounces?: string[]; suppressed_recipients?: string[] };
        errors?: { message?: string }[];
      };
      const result = payload.result;
      const accepted = [...(result?.delivered || []), ...(result?.queued || [])].some(address => address.toLowerCase() === to.toLowerCase());
      if (response.ok && payload.success && result?.message_id && accepted) return { ok: true, messageId: result.message_id };
      return { ok: false, error: (payload.errors?.[0]?.message || (response.ok ? 'Cloudflare did not accept the recipient.' : `Cloudflare returned HTTP ${response.status}`)).slice(0, 300) };
    } catch (error) {
      return { ok: false, error: error instanceof Error && error.name === 'AbortError' ? 'Cloudflare email timed out.' : 'Cloudflare email request failed.' };
    } finally {
      clearTimeout(timer);
    }
  }

  let lastError = 'Email delivery failed.';
  for (let attempt = 1; attempt <= 2; attempt += 1) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 10_000);
      try {
        const response = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          signal: controller.signal,
          headers: {
            Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            from: config.from,
            to: [to],
            subject: input.subject,
            text: input.text,
            html: input.html || textToHtml(input.text),
            ...(input.replyTo ? { reply_to: input.replyTo } : {})
          })
        });
        const payload = (await response.json().catch(() => ({}))) as {
          id?: string;
          message?: string;
          error?: { message?: string };
        };
        if (response.ok && payload.id) {
          return { ok: true, messageId: payload.id };
        }
        lastError = (payload.error?.message || payload.message || `Resend returned HTTP ${response.status}`).slice(0, 300);
        // 4xx errors other than rate limiting will not succeed on retry.
        if (response.status >= 400 && response.status < 500 && response.status !== 429) break;
      } finally {
        clearTimeout(timer);
      }
    } catch (error) {
      lastError =
        error instanceof Error
          ? (error.name === 'AbortError' ? 'Email provider timed out.' : error.message)
          : 'Email delivery failed.';
    }
    if (attempt < 2) await new Promise((resolve) => setTimeout(resolve, 500));
  }
  return { ok: false, error: lastError };
}

export function ownerEmailAddress() {
  return emailConfig().ownerEmail || process.env.NEXT_PUBLIC_CONTACT_EMAIL || '';
}

export function enquiryOwnerEmail(inquiry: {
  reference: string;
  name: string;
  email: string;
  phone?: string | null;
  company?: string | null;
  service: string;
  budget: string;
  timeline: string;
  message: string;
  created_at?: string | Date;
}) {
  const adminLink = `${siteUrl()}/admin/enquiries?search=${encodeURIComponent(inquiry.reference)}`;
  const lines = [
    `New project brief: ${inquiry.reference}`,
    '',
    `Name: ${inquiry.name}`,
    `Email: ${inquiry.email}`,
    inquiry.phone ? `Phone / WhatsApp: ${inquiry.phone}` : '',
    inquiry.company ? `Company: ${inquiry.company}` : '',
    `Service: ${inquiry.service}`,
    `Budget: ${inquiry.budget}`,
    `Timeline: ${inquiry.timeline}`,
    '',
    'Message:',
    inquiry.message,
    '',
    `Open in the admin dashboard: ${adminLink}`
  ].filter((line) => line !== '');
  return {
    to: ownerEmailAddress(),
    subject: `New project brief ${inquiry.reference} from ${inquiry.name}`,
    text: lines.join('\n'),
    replyTo: inquiry.email
  };
}

export function enquiryCustomerEmail(inquiry: { reference: string; name: string; email: string }) {
  const lines = [
    `Hi ${inquiry.name},`,
    '',
    `Thank you for sending your project brief to Scalekit. Your reference is ${inquiry.reference}.`,
    '',
    'A person at the studio reviews every brief. We will reply to this email address with a clear scope and proposal.',
    '',
    'If you need to add anything, reply to this email and keep the reference in the subject.',
    '',
    'Scalekit',
    siteUrl()
  ];
  return {
    to: inquiry.email,
    subject: `We received your brief (${inquiry.reference}) — Scalekit`,
    text: lines.join('\n')
  };
}

export function qualifiedLeadOwnerEmail(lead: {
  id: string | number;
  name?: string | null;
  email?: string | null;
  phone?: string | null;
  service?: string | null;
  message?: string | null;
  sessionId?: string | null;
}) {
  const adminLink = `${siteUrl()}/admin/leads?lead=${lead.id}`;
  const lines = [
    'A visitor qualified in the Scalekit Assistant chatbot and gave consent to be contacted.',
    '',
    lead.name ? `Name: ${lead.name}` : '',
    lead.email ? `Email: ${lead.email}` : '',
    lead.phone ? `Phone / WhatsApp: ${lead.phone}` : '',
    lead.service ? `Interest: ${lead.service}` : '',
    lead.message ? `Conversation summary: ${lead.message}` : '',
    '',
    `Open the lead: ${adminLink}`
  ].filter((line) => line !== '');
  return {
    to: ownerEmailAddress(),
    subject: 'New qualified chatbot lead',
    text: lines.join('\n'),
    replyTo: lead.email || undefined
  };
}

export function consultationLeadOwnerEmail(lead: {
  reference: string;
  name: string;
  phone: string;
  email?: string | null;
  service: string;
  industry?: string | null;
  demo?: string | null;
  sourcePage?: string | null;
}) {
  const lines = [
    `New callback request: ${lead.reference}`,
    '',
    `Name: ${lead.name}`,
    `Phone / WhatsApp: ${lead.phone}`,
    lead.email ? `Email: ${lead.email}` : '',
    `Service: ${lead.service}`,
    lead.industry ? `Industry: ${lead.industry}` : '',
    lead.demo ? `Demo: ${lead.demo}` : '',
    lead.sourcePage ? `Source page: ${lead.sourcePage}` : '',
    '',
    'The visitor agreed to be contacted about this request. The lead is saved in the database.',
    `${siteUrl()}/admin/leads`
  ].filter((line) => line !== '');
  return {
    to: ownerEmailAddress(),
    subject: `New callback request ${lead.reference} — ${lead.name}`,
    text: lines.join('\n'),
    replyTo: lead.email || undefined
  };
}

export function consultationCustomerEmail(lead: { reference: string; name: string; service: string }) {
  return {
    to: '',
    subject: `We received your request (${lead.reference}) — ScaleKit`,
    text: [
      `Hi ${lead.name},`,
      '',
      `Thank you for requesting a callback from ScaleKit. Your reference is ${lead.reference}.`,
      '',
      `We will contact you about: ${lead.service}.`,
      '',
      'If you need to add anything, reply to this email and keep the reference in the subject.',
      '',
      'ScaleKit',
      siteUrl()
    ].join('\n')
  };
}

export function passwordResetEmail(resetLink: string) {
  return {
    subject: 'Reset your Scalekit admin password',
    text: [
      'A password reset was requested for your Scalekit admin account.',
      '',
      `Reset your password within 30 minutes: ${resetLink}`,
      '',
      'If you did not request this, ignore this email. Your password has not changed.'
    ].join('\n')
  };
}
