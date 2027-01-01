'use client';

import { useEffect, useRef, useState } from 'react';
import { apiUrl } from '@/lib/api-base';
import {
  COLD_START_HINT_MS,
  COLD_START_TIMEOUT_MS,
  fetchWithTimeout,
  isColdStartError,
  wakeBackend
} from '@/lib/cold-start';
import { services, studioEmail, whatsappHref } from '@/lib/content';
import { serviceBySlug } from '@/lib/v2-pages';

type Status = 'idle' | 'loading' | 'success' | 'error';
type Step = 1 | 2 | 3 | 4 | 5 | 6;
type Errors = Partial<Record<'businessType' | 'services' | 'company' | 'objectives' | 'name' | 'email' | 'phone' | 'consent', string>>;

const businessTypes = ['Restaurant or cafe', 'Education', 'Healthcare', 'Real estate', 'Retail or ecommerce', 'Hospitality', 'Professional services', 'Technology or SaaS', 'Other'];
const budgetOptions = ['Not sure yet', 'Discuss options', 'Budget already planned'];
const timelineOptions = ['Exploring for now', 'As soon as possible', 'In 1–2 months', 'In 3+ months'];

export default function ContactV2() {
  const [step, setStep] = useState<Step>(1);
  const [businessType, setBusinessType] = useState(businessTypes[0]);
  const [selected, setSelected] = useState<string[]>([]);
  const [company, setCompany] = useState('');
  const [objectives, setObjectives] = useState('');
  const [requirements, setRequirements] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [budget, setBudget] = useState(budgetOptions[0]);
  const [timeline, setTimeline] = useState(timelineOptions[0]);
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>('idle');
  const [slow, setSlow] = useState(false);
  const [message, setMessage] = useState('');
  const [reference, setReference] = useState('');
  const submissionKey = useRef('');
  const slowTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const applySelection = (detail: { serviceId?: string; label?: string; note?: string; businessType?: string }) => {
      if (detail?.serviceId && services.some((service) => service.id === detail.serviceId)) {
        setSelected((current) =>
          current.includes(detail.serviceId as string) ? current : [...current, detail.serviceId as string]
        );
      }
      if (detail?.businessType && businessTypes.includes(detail.businessType)) {
        setBusinessType(detail.businessType);
      }
      if (detail?.note) {
        setRequirements((current) => (current ? `${current}\n\n${detail.note}` : detail.note || ''));
      }
    };

    try {
      const raw = sessionStorage.getItem('scalekit-brief-selection');
      if (raw) applySelection(JSON.parse(raw));
    } catch {
      /* storage is optional */
    }

    // Service pages link to /?service=slug#contact, so the planner opens with
    // the relevant discipline already selected.
    try {
      const requested = new URLSearchParams(window.location.search).get('service');
      const matched = requested ? serviceBySlug.get(requested) : null;
      if (matched) applySelection({ serviceId: matched.serviceId });
    } catch {
      /* optional */
    }

    const onBrief = (event: Event) => {
      applySelection((event as CustomEvent<{ serviceId?: string; label?: string; note?: string }>).detail);
    };
    window.addEventListener('scalekit:brief', onBrief);
    return () => window.removeEventListener('scalekit:brief', onBrief);
  }, []);

  useEffect(() => {
    return () => {
      if (slowTimer.current) clearTimeout(slowTimer.current);
    };
  }, []);

  const selectedServices = services.filter((service) => selected.includes(service.id));

  function toggleService(id: string) {
    setSelected((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    );
    setErrors((current) => ({ ...current, services: undefined }));
  }

  function validateBusiness() {
    const next: Errors = {};
    if (company.trim().length < 2) next.company = 'Add your business or company name.';
    if (!businessType) next.businessType = 'Choose the closest business type.';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function validateServices() {
    const next: Errors = {};
    if (!selected.length) next.services = 'Choose at least one service.';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function validateGoals() {
    const next: Errors = {};
    if (objectives.trim().length < 10) next.objectives = 'Tell us the result you want in a little more detail.';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function validateContact() {
    const next: Errors = {};
    if (name.trim().length < 2) next.name = 'Add your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) next.email = 'Add a valid work email.';
    const digits = phone.replace(/\D/g, '');
    if (phone.trim() && (digits.length < 7 || digits.length > 15)) next.phone = 'Check the phone number.';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function goNext() {
    if (step === 1 && !validateBusiness()) return;
    if (step === 2 && !validateServices()) return;
    if (step === 3 && !validateGoals()) return;
    if (step === 6 && !validateContact()) return;
    setErrors({});
    setStep((current) => (current < 6 ? ((current + 1) as Step) : current));
  }

  function goBack() {
    setErrors({});
    setStep((current) => (current > 1 ? ((current - 1) as Step) : current));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === 'loading') return;
    if (!validateBusiness()) {
      setStep(1);
      return;
    }
    if (!validateServices()) {
      setStep(2);
      return;
    }
    if (!validateGoals()) {
      setStep(3);
      return;
    }
    if (!validateContact()) {
      setStep(6);
      return;
    }
    if (!consent) {
      setErrors({ consent: 'Please confirm that we may contact you about this project.' });
      return;
    }

    if (!submissionKey.current) {
      submissionKey.current =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
    }

    const serviceLabel = selectedServices.map((service) => service.short).join(', ');
    const fullMessage = [
      `Business type: ${businessType}`,
      `Business / company: ${company.trim()}`,
      `Objectives: ${objectives.trim()}`,
      `Requirements: ${requirements.trim() || 'Not specified yet'}`,
      `Preferred timeline: ${timeline}`,
      `Budget preference: ${budget}`
    ].join('\n\n').slice(0, 2500);

    setStatus('loading');
    setSlow(false);
    setMessage('');
    setErrors({});
    wakeBackend();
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
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim(),
            phone: phone.trim(),
            company: company.trim(),
            service: serviceLabel.slice(0, 160),
            budget,
            timeline,
            message: fullMessage,
            idempotencyKey: submissionKey.current
          })
        },
        COLD_START_TIMEOUT_MS
      );
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        reference?: string;
        duplicate?: boolean;
      };

      if (!response.ok) {
        setStatus('error');
        setMessage(
          [502, 503, 504].includes(response.status)
            ? 'The server is starting up. Wait a few seconds, then press Send project brief again. Your answers are still here.'
            : data.error || 'We could not send the brief. Please try again or email us.'
        );
        return;
      }

      setStatus('success');
      setReference(data.reference || '');
      setMessage(
        data.duplicate
          ? 'This brief was already received. We have your details.'
          : 'Your project brief is with us.'
      );
      submissionKey.current = '';
      try {
        sessionStorage.removeItem('scalekit-brief-selection');
      } catch {
        /* optional */
      }
    } catch (error) {
      setStatus('error');
      setMessage(
        isColdStartError(error)
          ? 'The server is starting up and took too long. Wait a few seconds, then press Send project brief again. Retrying is safe and will not send a duplicate.'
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

  function sendAnother() {
    setStatus('idle');
    setStep(1);
    setBusinessType(businessTypes[0]);
    setSelected([]);
    setCompany('');
    setObjectives('');
    setRequirements('');
    setName('');
    setEmail('');
    setPhone('');
    setBudget(budgetOptions[0]);
    setTimeline(timelineOptions[0]);
    setConsent(false);
    setReference('');
    setMessage('');
  }

  return (
    <section className="v2-contact section-pad" id="contact" aria-labelledby="v2-contact-title">
      <div className="v2-shell v2-contact-grid">
        <div className="v2-contact-copy">
          <p className="v2-kicker">
            <span className="v2-kicker-dot" aria-hidden="true" />
            Start a project
          </p>
          <h2 className="v2-contact-title" id="v2-contact-title">
            Tell us where
            <br />
            you want to <em>go.</em>
          </h2>
          <p className="v2-contact-lead">
            A new campaign, a sharper website or a product people return to. Share the shape of it.
            We will reply with a point of view, a practical scope and the next sensible step.
          </p>

          <ol className="v2-contact-steps">
            <li>
              <span>01</span>
              <div>
                <strong>Share the shape</strong>
                <p>Business, services, goals and the outcome you need.</p>
              </div>
            </li>
            <li>
              <span>02</span>
              <div>
                <strong>Get a considered reply</strong>
                <p>A real person reviews it. Expect a useful response, not a template.</p>
              </div>
            </li>
            <li>
              <span>03</span>
              <div>
                <strong>Agree the next step</strong>
                <p>Scope, milestones and timeline in writing before work starts.</p>
              </div>
            </li>
          </ol>

          <div className="v2-contact-details">
            <div>
              <span>Email</span>
              <a href={`mailto:${studioEmail}`}>{studioEmail}</a>
            </div>
            <div>
              <span>Prefer to talk?</span>
              {whatsappHref.startsWith('https://') ? (
                <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
                  Message on WhatsApp ↗
                </a>
              ) : (
                <a href="#v2-planner">Use the planner ↓</a>
              )}
            </div>
            <div>
              <span>Studio</span>
              <p>India · Working worldwide</p>
            </div>
          </div>
        </div>

        <div className="v2-planner" id="v2-planner">
          {status === 'success' ? (
            <div className="v2-planner-success" role="status">
              <span className="v2-success-mark" aria-hidden="true">
                ✓
              </span>
              <p className="v2-kicker">Brief received</p>
              <h3>{message}</h3>
              {reference ? <p className="v2-success-ref">Reference {reference}</p> : null}
              <p>
                We will reply to <strong>{email}</strong> with a considered response. Keep this
                reference for your records.
              </p>
              <div className="v2-success-actions">
                <button type="button" className="v2-btn v2-btn--ghost" onClick={sendAnother}>
                  Send another brief
                </button>
                <a href="/" className="v2-text-link">
                  Back to the homepage ↑
                </a>
              </div>
            </div>
          ) : (
            <form id="contact-form" className="v2-wizard" onSubmit={handleSubmit} onFocusCapture={wakeBackend} noValidate>
              <div className="v2-wizard-head">
                <div>
                  <span className="v2-pill v2-pill--dark">Project planner</span>
                  <h3>Shape your brief</h3>
                </div>
                <span className="v2-wizard-count">Step {step} of 6</span>
              </div>

              <div className="v2-wizard-progress" aria-hidden="true">
                <span className={step >= 1 ? 'is-done' : ''} />
                <span className={step >= 2 ? 'is-done' : ''} />
                <span className={step >= 3 ? 'is-done' : ''} />
                <span className={step >= 4 ? 'is-done' : ''} />
                <span className={step >= 5 ? 'is-done' : ''} />
                <span className={step >= 6 ? 'is-done' : ''} />
              </div>

              {step === 1 ? (
                <div className="v2-wizard-step">
                  <label className="v2-field">
                    <span>
                      Business type <span>*</span>
                    </span>
                    <select
                      name="businessType"
                      value={businessType}
                      onChange={(event) => {
                        setBusinessType(event.target.value);
                        setErrors((current) => ({ ...current, businessType: undefined }));
                      }}
                      aria-invalid={Boolean(errors.businessType)}
                    >
                      {businessTypes.map((option) => (
                        <option key={option}>{option}</option>
                      ))}
                    </select>
                    {errors.businessType ? <p className="v2-field-error">{errors.businessType}</p> : null}
                  </label>

                  <label className="v2-field">
                    <span>
                      Business or company name <span>*</span>
                    </span>
                    <input
                      type="text"
                      name="company"
                      value={company}
                      onChange={(event) => {
                        setCompany(event.target.value);
                        setErrors((current) => ({ ...current, company: undefined }));
                      }}
                      placeholder="Company or brand"
                      maxLength={120}
                      aria-invalid={Boolean(errors.company)}
                    />
                    {errors.company ? <p className="v2-field-error">{errors.company}</p> : null}
                  </label>
                  <p className="v2-wizard-note" style={{ marginTop: 14 }}>
                    No registration. This helps us match relevant examples and questions.
                  </p>
                </div>
              ) : null}

              {step === 2 ? (
                <div className="v2-wizard-step">
                  <fieldset className="v2-fieldset">
                    <legend>
                      What do you need help with? <span>*</span>
                    </legend>
                    <div className="v2-service-grid">
                      {services.map((service) => (
                        <label
                          key={service.id}
                          className={`v2-service-option ${selected.includes(service.id) ? 'is-selected' : ''}`}
                        >
                          <input
                            type="checkbox"
                            checked={selected.includes(service.id)}
                            onChange={() => toggleService(service.id)}
                          />
                          <span className="v2-service-num">{service.number}</span>
                          <span>{service.short}</span>
                        </label>
                      ))}
                    </div>
                    {errors.services ? <p className="v2-field-error">{errors.services}</p> : null}
                    <p className="v2-wizard-note" style={{ marginTop: 10 }}>
                      Select one or more. We will suggest the smallest useful scope.
                    </p>
                  </fieldset>
                </div>
              ) : null}

              {step === 3 ? (
                <div className="v2-wizard-step">
                  <label className="v2-field">
                    <span>
                      What should this project achieve? <span>*</span>
                    </span>
                    <textarea
                      name="objectives"
                      rows={4}
                      value={objectives}
                      onChange={(event) => {
                        setObjectives(event.target.value);
                        setErrors((current) => ({ ...current, objectives: undefined }));
                      }}
                      placeholder="More qualified leads, a stronger first impression, a product that is easier to use…"
                      maxLength={900}
                      aria-invalid={Boolean(errors.objectives)}
                    />
                    {errors.objectives ? <p className="v2-field-error">{errors.objectives}</p> : null}
                  </label>

                  <label className="v2-field">
                    <span>Features, integrations or must-haves (optional)</span>
                    <textarea
                      name="requirements"
                      rows={3}
                      value={requirements}
                      onChange={(event) => setRequirements(event.target.value)}
                      placeholder="Existing site, booking system, CRM, payment provider, links…"
                      maxLength={1200}
                    />
                  </label>
                </div>
              ) : null}

              {step === 4 ? (
                <div className="v2-wizard-step">
                  <fieldset className="v2-fieldset">
                    <legend>Budget preference</legend>
                    <div className="v2-service-grid">
                      {budgetOptions.map((option) => (
                        <label
                          key={option}
                          className={`v2-service-option ${budget === option ? 'is-selected' : ''}`}
                        >
                          <input
                            type="radio"
                            name="budget"
                            value={option}
                            checked={budget === option}
                            onChange={() => setBudget(option)}
                          />
                          <span className="v2-service-num">₹</span>
                          <span>{option}</span>
                        </label>
                      ))}
                    </div>
                    <p className="v2-wizard-note" style={{ marginTop: 12 }}>
                      A range helps us suggest a realistic scope. It is not a quote or a commitment.
                    </p>
                  </fieldset>
                </div>
              ) : null}

              {step === 5 ? (
                <div className="v2-wizard-step">
                  <fieldset className="v2-fieldset">
                    <legend>Preferred timeline</legend>
                    <div className="v2-service-grid">
                      {timelineOptions.map((option) => (
                        <label
                          key={option}
                          className={`v2-service-option ${timeline === option ? 'is-selected' : ''}`}
                        >
                          <input
                            type="radio"
                            name="timeline"
                            value={option}
                            checked={timeline === option}
                            onChange={() => setTimeline(option)}
                          />
                          <span className="v2-service-num">↗</span>
                          <span>{option}</span>
                        </label>
                      ))}
                    </div>
                    <p className="v2-wizard-note" style={{ marginTop: 12 }}>
                      We confirm availability before agreeing a start date.
                    </p>
                  </fieldset>
                </div>
              ) : null}

              {step === 6 ? (
                <div className="v2-wizard-step">
                  <div className="v2-review">
                    <div>
                      <span>Business</span>
                      <strong>{company} · {businessType}</strong>
                    </div>
                    <div>
                      <span>Services</span>
                      <strong>{selectedServices.map((service) => service.short).join(', ') || 'None selected'}</strong>
                    </div>
                    <div>
                      <span>Budget / timeline</span>
                      <strong>
                        {budget} · {timeline}
                      </strong>
                    </div>
                  </div>

                  <div className="v2-field-row">
                    <label className="v2-field">
                      <span>
                        Your name <span>*</span>
                      </span>
                      <input
                        type="text"
                        name="name"
                        value={name}
                        onChange={(event) => {
                          setName(event.target.value);
                          setErrors((current) => ({ ...current, name: undefined }));
                        }}
                        placeholder="Your full name"
                        maxLength={80}
                        aria-invalid={Boolean(errors.name)}
                      />
                      {errors.name ? <p className="v2-field-error">{errors.name}</p> : null}
                    </label>
                    <label className="v2-field">
                      <span>
                        Work email <span>*</span>
                      </span>
                      <input
                        type="email"
                        name="email"
                        value={email}
                        onChange={(event) => {
                          setEmail(event.target.value);
                          setErrors((current) => ({ ...current, email: undefined }));
                        }}
                        placeholder="you@company.com"
                        maxLength={160}
                        aria-invalid={Boolean(errors.email)}
                      />
                      {errors.email ? <p className="v2-field-error">{errors.email}</p> : null}
                    </label>
                  </div>

                  <label className="v2-field">
                    <span>Phone / WhatsApp (optional)</span>
                    <input
                      type="tel"
                      name="phone"
                      value={phone}
                      onChange={(event) => {
                        setPhone(event.target.value);
                        setErrors((current) => ({ ...current, phone: undefined }));
                      }}
                      placeholder="+91"
                      maxLength={24}
                      aria-invalid={Boolean(errors.phone)}
                    />
                    {errors.phone ? <p className="v2-field-error">{errors.phone}</p> : null}
                  </label>

                  <label className="v2-consent">
                    <input
                      type="checkbox"
                      name="consent"
                      checked={consent}
                      onChange={(event) => {
                        setConsent(event.target.checked);
                        setErrors((current) => ({ ...current, consent: undefined }));
                      }}
                      aria-invalid={Boolean(errors.consent)}
                    />
                    <span>
                      I agree to be contacted about this project. I have read the{' '}
                      <a href="/privacy/">privacy notice</a>. My details are not sold.
                    </span>
                  </label>
                  {errors.consent ? <p className="v2-field-error">{errors.consent}</p> : null}

                  <div className="v2-form-status" role="status" aria-live="polite">
                    {status === 'loading' ? (
                      <span>
                        {slow
                          ? 'Waking the secure server. The first visit can take up to a minute. Keep this page open.'
                          : 'Sending your brief securely…'}
                      </span>
                    ) : null}
                    {status === 'error' ? (
                      <>
                        <span>{message}</span>
                        <span>Press Send project brief again to retry. Retrying is safe.</span>
                      </>
                    ) : null}
                  </div>
                </div>
              ) : null}

              <div className="v2-wizard-actions">
                {step > 1 ? (
                  <button type="button" className="v2-wizard-back" onClick={goBack} disabled={status === 'loading'}>
                    ← Back
                  </button>
                ) : (
                  <span className="v2-wizard-note">No registration. No spam.</span>
                )}
                {step < 6 ? (
                  <button type="button" className="v2-btn v2-btn--primary" onClick={goNext}>
                    <span>Continue</span>
                    <span className="v2-btn-arrow" aria-hidden="true">→</span>
                  </button>
                ) : (
                  <button type="submit" className="v2-btn v2-btn--primary" disabled={status === 'loading'}>
                    <span>{status === 'loading' ? (slow ? 'Waking the server…' : 'Sending…') : 'Send project brief'}</span>
                    <span className="v2-btn-arrow" aria-hidden="true">{status === 'loading' ? '···' : '↗'}</span>
                  </button>
                )}
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
