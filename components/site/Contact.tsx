'use client';

import { useRef, useState } from 'react';
import Magnetic from '@/components/ui/Magnetic';
import { apiUrl } from '@/lib/api-base';
import {
  COLD_START_HINT_MS,
  COLD_START_TIMEOUT_MS,
  fetchWithTimeout,
  isColdStartError,
  wakeBackend
} from '@/lib/cold-start';
import { services, studioEmail, whatsappHref } from '@/lib/content';

type Status = 'idle' | 'loading' | 'success' | 'error';

export default function Contact() {
  const [status, setStatus] = useState<Status>('idle');
  const [slow, setSlow] = useState(false);
  const [message, setMessage] = useState('');
  const [reference, setReference] = useState('');
  const submissionKey = useRef('');
  const slowTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === 'loading') return;

    const form = event.currentTarget;
    const formData = new FormData(form);
    const payload = Object.fromEntries(formData.entries());

    // One key per submission attempt. Retries and double-clicks reuse it, so
    // the server returns the existing reference instead of creating a duplicate.
    if (!submissionKey.current) {
      submissionKey.current =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
    }

    setStatus('loading');
    setSlow(false);
    setMessage('');
    wakeBackend();

    // The free backend sleeps when idle. After a few seconds, tell the visitor
    // it is waking so the wait does not look like a failure.
    slowTimer.current = setTimeout(() => setSlow(true), COLD_START_HINT_MS);

    try {
      const response = await fetchWithTimeout(
        apiUrl('/api/inquiry'),
        {
          method: 'POST',
          credentials: 'omit',
          headers: {
            'Content-Type': 'application/json',
            'Idempotency-Key': submissionKey.current
          },
          body: JSON.stringify({ ...payload, idempotencyKey: submissionKey.current })
        },
        COLD_START_TIMEOUT_MS
      );
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        reference?: string;
      };

      if (!response.ok) {
        setStatus('error');
        if ([502, 503, 504].includes(response.status)) {
          setMessage(
            'The server is starting up. Wait a few seconds, then press Send the brief again. Your details are still here.'
          );
        } else {
          setMessage(data.error || 'We could not send the brief. Please try again or email us.');
        }
        return;
      }

      setStatus('success');
      setReference(data.reference || '');
      setMessage('Thank you. Your brief is with us.');
      submissionKey.current = '';
      form.reset();
    } catch (error) {
      setStatus('error');
      setMessage(
        isColdStartError(error)
          ? 'The server is starting up and took too long. Wait a few seconds, then press Send the brief again. Retrying is safe and will not send a duplicate.'
          : 'The connection dropped. Please try again or email us directly.'
      );
    } finally {
      if (slowTimer.current) {
        clearTimeout(slowTimer.current);
        slowTimer.current = null;
      }
      setSlow(false);
    }
  }

  return (
    <section className="contact-section section-pad" id="contact" aria-labelledby="contact-title">
      <div className="contact-orbit" aria-hidden="true" />
      <div className="container contact-grid">
        <div className="contact-copy">
          <div className="section-top" data-reveal>
            <p className="eyebrow">
              <span>07</span> Start a project
            </p>
            <p className="section-top-note">Tell us where you want to go.</p>
          </div>

          <h2 className="h-display contact-title" id="contact-title" data-reveal>
            Let&apos;s build the thing
            <br />
            people <span className="accent-cobalt">remember.</span>
          </h2>

          <p className="contact-lead" data-reveal>
            A new brand, a campaign, a site or a product. Send the shape of it.
            We will reply with a point of view, not a deck.
          </p>

          <div className="contact-details" data-reveal>
            <div className="contact-detail">
              <span>Email</span>
              <a href={`mailto:${studioEmail}`}>{studioEmail}</a>
            </div>
            <div className="contact-detail">
              <span>Prefer to talk?</span>
              {whatsappHref.startsWith('https://') ? (
                <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
                  Message us on WhatsApp ↗
                </a>
              ) : (
                <a href="#contact-form">Use the project brief ↓</a>
              )}
            </div>
            <div className="contact-detail">
              <span>Studio</span>
              <p>India · Working worldwide</p>
            </div>
          </div>

          <div className="contact-contact-card" data-reveal>
            <span className="contact-card-mark" aria-hidden="true">
              ✳
            </span>
            <p>
              Good brief. Clear ambition. A real problem to solve.
              <span> That is all we need to start.</span>
            </p>
          </div>
        </div>

        <div className="contact-form-wrap" data-reveal>
          <div className="contact-form-head">
            <span>Project brief</span>
            <span>≈ 2 minutes</span>
          </div>

          <form
            id="contact-form"
            className="contact-form"
            onSubmit={handleSubmit}
            onFocusCapture={() => wakeBackend()}
            aria-label="Project inquiry form"
          >
            <div className="form-row">
              <label className="field">
                <span>Your name *</span>
                <input
                  type="text"
                  name="name"
                  autoComplete="name"
                  placeholder="Alex Morgan"
                  required
                  minLength={2}
                  maxLength={80}
                />
              </label>
              <label className="field">
                <span>Work email *</span>
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  placeholder="alex@company.com"
                  required
                  maxLength={160}
                />
              </label>
            </div>

            <div className="form-row">
              <label className="field">
                <span>Company</span>
                <input
                  type="text"
                  name="company"
                  autoComplete="organization"
                  placeholder="Company or brand"
                  maxLength={120}
                />
              </label>
              <label className="field">
                <span>Phone / WhatsApp</span>
                <input
                  type="tel"
                  name="phone"
                  autoComplete="tel"
                  placeholder="+91"
                  maxLength={24}
                />
              </label>
            </div>

            <div className="form-row">
              <label className="field">
                <span>What do you need? *</span>
                <select name="service" required defaultValue="">
                  <option value="" disabled>
                    Choose a starting point
                  </option>
                  {services.map((service) => (
                    <option value={service.title} key={service.id}>
                      {service.title}
                    </option>
                  ))}
                  <option value="Integrated marketing + product">
                    Integrated marketing + product
                  </option>
                  <option value="Not sure yet">Not sure yet — help me frame it</option>
                </select>
              </label>
              <label className="field">
                <span>Indicative budget *</span>
                <select name="budget" required defaultValue="">
                  <option value="" disabled>
                    Select a range
                  </option>
                  <option value="Under ₹50,000">Under ₹50,000</option>
                  <option value="₹50,000 – ₹1,50,000">₹50,000 – ₹1,50,000</option>
                  <option value="₹1,50,000 – ₹5,00,000">₹1,50,000 – ₹5,00,000</option>
                  <option value="₹5,00,000+">₹5,00,000+</option>
                  <option value="Not sure yet">Not sure yet</option>
                </select>
              </label>
            </div>

            <label className="field">
              <span>When would you like to start? *</span>
              <select name="timeline" required defaultValue="">
                <option value="" disabled>
                  Choose a timeline
                </option>
                <option value="As soon as possible">As soon as possible</option>
                <option value="In 1–2 months">In 1–2 months</option>
                <option value="In 3+ months">In 3+ months</option>
                <option value="Exploring for now">Exploring for now</option>
              </select>
            </label>

            <label className="field">
              <span>Tell us about the project *</span>
              <textarea
                name="message"
                rows={5}
                placeholder="What are you building, what is getting in the way, and what would great look like?"
                required
                minLength={10}
                maxLength={2500}
              />
            </label>

            <div
              className={`form-status ${status !== 'idle' ? `is-${status}` : ''}`}
              role="status"
              aria-live="polite"
            >
              {status === 'loading' && (
                <span>
                  {slow
                    ? 'Waking the secure server… the first visit can take up to a minute. Keep this page open.'
                    : 'Sending your brief securely…'}
                </span>
              )}
              {status === 'success' && (
                <>
                  <strong>{message}</strong>
                  <span>
                    {reference ? `Reference ${reference}. ` : ''}
                    We will reply to the email you shared.
                  </span>
                </>
              )}
              {status === 'error' && (
                <>
                  <span>{message}</span>
                  <span>Press Send the brief again to retry. Retrying is safe.</span>
                </>
              )}
            </div>

            <div className="form-submit-row">
              <Magnetic>
                <button className="btn btn-dark btn-submit" type="submit" disabled={status === 'loading'}>
                  <span>
                    {status === 'loading'
                      ? slow
                        ? 'Waking the server…'
                        : 'Sending the brief…'
                      : 'Send the brief'}
                  </span>
                  <span className="btn-arrow" aria-hidden="true">
                    {status === 'loading' ? '···' : '↗'}
                  </span>
                </button>
              </Magnetic>
              <p className="form-privacy">
                By sending this, you agree to be contacted about your enquiry.
                We never sell your details. Read our{' '}
                <a href="/privacy" style={{ textDecoration: 'underline' }}>
                  privacy notice
                </a>
                .
              </p>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
