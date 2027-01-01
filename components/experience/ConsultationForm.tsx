'use client';

import React, { useRef, useState } from 'react';
import { apiUrl } from '@/lib/api-base';
import { wakeBackend, COLD_START_TIMEOUT_MS, COLD_START_HINT_MS } from '@/lib/cold-start';
import { studioEmail } from '@/lib/content';
import type { ConsultContext } from '@/lib/consult-context';

type Status = 'idle' | 'loading' | 'success' | 'error';
type Errors = Partial<Record<'name' | 'phone' | 'email', string>>;

/**
 * Short callback form: name and phone only, with optional email.
 * The page context (service, industry, demo, source) is sent with the request,
 * so the visitor never selects a service they already opened.
 */
export default function ConsultationForm({
  compact = false,
  source = 'website',
  context,
  contextHeading,
  onDone
}: {
  compact?: boolean;
  source?: string;
  context?: ConsultContext;
  contextHeading?: string;
  onDone?: () => void;
}) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [emailOpen, setEmailOpen] = useState(false);
  const [honeypot, setHoneypot] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>('idle');
  const [notice, setNotice] = useState('');
  const [reference, setReference] = useState('');
  const [verify, setVerify] = useState<{ state: 'idle' | 'sending' | 'demo' | 'sent' | 'verified' | 'error'; text: string }>({
    state: 'idle',
    text: ''
  });
  const [code, setCode] = useState('');
  const submissionKey = useRef('');

  async function sendCode() {
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setErrors((current) => ({ ...current, email: 'Add a valid email first.' }));
      return;
    }
    setVerify({ state: 'sending', text: 'Sending a code…' });
    try {
      const response = await fetch(apiUrl('/api/verify/email'), {
        method: 'POST',
        credentials: 'omit',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() })
      });
      const data = (await response.json().catch(() => ({}))) as { mode?: string; sent?: boolean; message?: string; error?: string };
      if (!response.ok) {
        setVerify({ state: 'error', text: data.error || 'The code could not be sent.' });
        return;
      }
      if (data.mode === 'demo') {
        setVerify({ state: 'demo', text: data.message || 'Demonstration mode. No code was sent.' });
        return;
      }
      setVerify({ state: 'sent', text: `Code sent. It expires in 10 minutes.` });
    } catch {
      setVerify({ state: 'error', text: 'The connection failed. You can still send the callback request.' });
    }
  }

  async function confirmCode() {
    setVerify({ state: 'sending', text: 'Checking the code…' });
    try {
      const response = await fetch(apiUrl('/api/verify/email'), {
        method: 'PUT',
        credentials: 'omit',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), code })
      });
      const data = (await response.json().catch(() => ({}))) as { verified?: boolean; error?: string };
      if (!response.ok || !data.verified) {
        setVerify({ state: 'error', text: data.error || 'That code is not correct.' });
        return;
      }
      setVerify({ state: 'verified', text: 'Email verified.' });
    } catch {
      setVerify({ state: 'error', text: 'The connection failed. Try again.' });
    }
  }

  function validate() {
    const next: Errors = {};
    if (name.trim().length < 2) next.name = 'Add your name.';
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 7 || digits.length > 15) next.phone = 'Add a number with 7 to 15 digits.';
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      next.email = 'Check the email, or leave it empty.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === 'loading') return;
    if (!validate()) return;

    if (!submissionKey.current) {
      submissionKey.current =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
    }

    setStatus('loading');
    setNotice('Sending your request…');
    setReference('');

    const page = typeof window !== 'undefined' ? window.location.pathname : context?.sourcePage || '/';
    const referrer = typeof document !== 'undefined' ? document.referrer || '' : '';
    let plannerNote = '';
    if (source === 'project-planner') {
      try { const draft = JSON.parse(sessionStorage.getItem('scalekit-brief-selection') || '{}'); plannerNote = typeof draft.note === 'string' && draft.note.startsWith('Project brief:') ? draft.note : '';  } catch {}
    }
    const payload = {
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      consent: true,
      source,
      service: context?.service || '',
      serviceSlug: context?.serviceSlug || '',
      industry: context?.industry || '',
      demo: context?.demo || '',
      sourcePage: page,
      referrer,
      message: [context?.heading, plannerNote].filter(Boolean).join(' — ').slice(0, 1000),
      website: honeypot,
      idempotencyKey: submissionKey.current
    };

    const controller = new AbortController();
    wakeBackend();
    const timer = setTimeout(() => controller.abort(), COLD_START_TIMEOUT_MS);
    const hint = setTimeout(() => setNotice('Connecting to our server. Your request has not been sent yet — please keep this page open.'), COLD_START_HINT_MS);
    try {
      const response = await fetch(apiUrl('/api/consultation'), {
        method: 'POST',
        credentials: 'omit',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': submissionKey.current },
        body: JSON.stringify(payload),
        signal: controller.signal
      });
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        reference?: string;
        duplicate?: boolean;
      };

      if (!response.ok || !data.reference) {
        setStatus('error');
        setNotice(data.error || 'We could not save the request. Please try again, or email us.');
        return;
      }

      setStatus('success');
      setReference(data.reference || '');
      setNotice(
        data.duplicate
          ? 'We already have your request. The team has your number.'
          : 'Thank you. Your callback request is saved.'
      );
      submissionKey.current = '';
      onDone?.();
    } catch (error) {
      setStatus('error');
      setNotice(
        error instanceof DOMException && error.name === 'AbortError'
          ? 'The request took too long. Check your connection and try again.'
          : 'The connection failed. Please try again, or email us directly.'
      );
    } finally {
      clearTimeout(timer);
      clearTimeout(hint);
    }
  }

  if (status === 'success') {
    return (
      <div className="v4-form-success" role="status" aria-live="polite">
        <span className="v4-form-success-mark" aria-hidden="true">✓</span>
        <h3>Request received.</h3>
        <p>{notice}</p>
        {reference ? <p className="v4-form-ref">Reference {reference}</p> : null}
        <a href={`mailto:${studioEmail}`} className="v4-form-success-link">{studioEmail}</a>
      </div>
    );
  }

  return (
    <form className={`v4-form ${compact ? 'v4-form--compact' : ''}`} onSubmit={submit} onFocusCapture={wakeBackend} noValidate>
      {contextHeading || context?.heading ? (
        <p className="v41-form-context">
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 4v12h13m-5-5 5 5-5 5" /></svg>
          {contextHeading || context?.heading}
        </p>
      ) : null}

      <div className="v4-form-row">
        <label className="v4-field">
          <span>Name <b aria-hidden="true">*</b></span>
          <input
            type="text"
            name="name"
            autoComplete="name"
            value={name}
            maxLength={80}
            onChange={(event) => {
              setName(event.target.value);
              setErrors((current) => ({ ...current, name: undefined }));
            }}
            placeholder="Your name"
            aria-invalid={Boolean(errors.name)}
          />
          {errors.name ? <em className="v4-field-error">{errors.name}</em> : null}
        </label>

        <label className="v4-field">
          <span>Mobile or WhatsApp <b aria-hidden="true">*</b></span>
          <input
            type="tel"
            name="phone"
            autoComplete="tel"
            inputMode="tel"
            value={phone}
            maxLength={24}
            onChange={(event) => {
              setPhone(event.target.value);
              setErrors((current) => ({ ...current, phone: undefined }));
            }}
            placeholder="+91"
            aria-invalid={Boolean(errors.phone)}
          />
          {errors.phone ? <em className="v4-field-error">{errors.phone}</em> : null}
        </label>
      </div>

      <button
        type="button"
        className="v41-form-more"
        aria-expanded={emailOpen}
        onClick={() => setEmailOpen((value) => !value)}
      >
        {emailOpen ? 'Hide email field' : 'Add email (optional)'}
      </button>

      {emailOpen ? (
        <label className="v4-field">
          <span>Email (optional)</span>
          <input
            type="email"
            name="email"
            autoComplete="email"
            value={email}
            maxLength={160}
            onChange={(event) => {
              setEmail(event.target.value);
              setErrors((current) => ({ ...current, email: undefined }));
            }}
            placeholder="you@company.com"
            aria-invalid={Boolean(errors.email)}
          />
          {errors.email ? <em className="v4-field-error">{errors.email}</em> : null}
        </label>
      ) : null}

      {emailOpen ? (
        <div className="v41-verify">
          {verify.state === 'verified' ? (
            <p className="v41-verify-note is-ok">✓ {verify.text}</p>
          ) : (
            <>
              <div className="v41-verify-row">
                <button type="button" className="v41-form-more" onClick={sendCode} disabled={verify.state === 'sending'}>
                  Send verification code
                </button>
                {verify.state === 'sent' || verify.state === 'error' ? (
                  <>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={code}
                      onChange={(event) => setCode(event.target.value.replace(/\D/g, ''))}
                      placeholder="6-digit code"
                      aria-label="Verification code"
                    />
                    <button type="button" className="v41-form-more" onClick={confirmCode} disabled={code.length !== 6}>
                      Confirm
                    </button>
                  </>
                ) : null}
              </div>
              {verify.text ? (
                <p className={`v41-verify-note ${verify.state === 'demo' ? 'is-demo' : ''}`} role="status">
                  {verify.text}
                </p>
              ) : (
                <p className="v41-verify-note">Optional. The callback request does not need it.</p>
              )}
            </>
          )}
        </div>
      ) : null}

      <label className="v4-honeypot" aria-hidden="true">
        Website
        <input
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(event) => setHoneypot(event.target.value)}
        />
      </label>

      <div className="v4-form-actions">
        <button type="submit" className="v4-submit" disabled={status === 'loading'}>
          <span>{status === 'loading' ? 'Sending…' : 'Request Callback'}</span>
          <span aria-hidden="true">{status === 'loading' ? '···' : '↗'}</span>
        </button>
      </div>

      <p className="v41-form-privacy">
        By requesting a callback you agree that ScaleKit may contact you about this request. Read the{' '}
        <a href="/privacy/">privacy notice</a>.
      </p>

      <div className="v4-form-status" role="status" aria-live="polite">
        {status === 'error' ? (
          <p>{notice} <a href={`mailto:${studioEmail}`}>Email {studioEmail}</a></p>
        ) : null}
      </div>
    </form>
  );
}
