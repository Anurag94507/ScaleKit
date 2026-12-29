'use client';

import React, { useState } from 'react';
import { Application, Program, programs } from './data';

type Props = {
  onBack: () => void;
  onSubmit: (application: Application) => void;
  initialProgram?: string;
  applications: Application[];
};

const steps = ['Personal', 'Academics', 'Programme', 'Review'];

export default function Admissions({ onBack, onSubmit, initialProgram, applications }: Props) {
  const [step, setStep] = useState(0);
  const [submitted, setSubmitted] = useState<Application | null>(null);
  const [details, setDetails] = useState({
    name: '',
    email: '',
    phone: '',
    city: '',
    board: 'CBSE',
    score: '',
    statement: '',
    programId: initialProgram || programs[0].id
  });
  const [error, setError] = useState('');

  const selected: Program = programs.find((program) => program.id === details.programId) ?? programs[0];

  function next() {
    if (step === 0 && (!details.name || !details.email || !details.phone)) {
      setError('Add your name, email and phone number to continue.');
      return;
    }
    if (step === 1 && (!details.board || !details.score)) {
      setError('Add your board and result to continue.');
      return;
    }
    setError('');
    setStep((current) => Math.min(current + 1, steps.length - 1));
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const highest = applications.reduce((max, item) => {
      const numeric = Number(item.id.split('-').pop());
      return Number.isFinite(numeric) ? Math.max(max, numeric) : max;
    }, 1043);
    const application: Application = {
      id: `AV-2027-${highest + 1}`,
      name: details.name,
      email: details.email,
      phone: details.phone,
      board: details.board,
      score: details.score,
      programId: details.programId,
      statement: details.statement || 'No statement added.',
      status: 'Submitted',
      created: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
    };
    onSubmit(application);
    setSubmitted(application);
  }

  if (submitted) {
    return (
      <div className="av-portal av-portal--ivory">
        <div className="av-shell av-submitted">
          <span className="av-submitted-mark" aria-hidden="true">✓</span>
          <p className="av-eyebrow av-eyebrow--dark">Application received</p>
          <h1>Welcome, {submitted.name.split(' ')[0]}.</h1>
          <p className="av-lead">
            Your demonstration application is saved in this browser session. Open the admin demo to review
            and admit it, then check the student portal.
          </p>
          <div className="av-ticket">
            <span>Application ID</span>
            <strong>{submitted.id}</strong>
            <small>{submitted.name} · {selected.name} · {submitted.status}</small>
          </div>
          <div className="av-tracker">
            {['Submitted', 'Under review', 'Admitted'].map((status, index) => (
              <div key={status} className={index === 0 ? 'is-done' : ''}>
                <i aria-hidden="true" />
                <span>{status}</span>
              </div>
            ))}
          </div>
          <div className="av-submitted-actions">
            <button type="button" className="av-btn av-btn--navy" onClick={onBack}>Back to the university</button>
            <button type="button" className="av-btn av-btn--line-dark" onClick={() => { setSubmitted(null); setStep(0); setDetails({ ...details, name: '', email: '', phone: '', city: '', score: '', statement: '' }); }}>
              Start another application
            </button>
          </div>
          <p className="av-disclaimer">Demo only. No real admission decision was made and no personal data was sent.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="av-portal av-portal--ivory">
      <div className="av-shell av-admissions">
        <div className="av-admissions-head">
          <div>
            <p className="av-eyebrow av-eyebrow--dark">Admissions · Autumn 2027</p>
            <h1>Application <em>for {selected.name}.</em></h1>
          </div>
          <button type="button" className="av-btn av-btn--line-dark" onClick={onBack}>Back</button>
        </div>

        <ol className="av-steps" aria-label="Application progress">
          {steps.map((label, index) => (
            <li key={label} className={index === step ? 'is-active' : index < step ? 'is-done' : ''}>
              <span>{index + 1}</span>
              {label}
            </li>
          ))}
        </ol>

        <div className="av-admissions-grid">
          <form className="av-card" onSubmit={submit}>
            {step === 0 ? (
              <>
                <h2>Personal details</h2>
                <p className="av-form-note">Use fictional details only. This is a public demo.</p>
                <div className="av-field-row">
                  <label><span>Full name</span><input required value={details.name} onChange={(event) => setDetails({ ...details, name: event.target.value })} placeholder="Demo applicant" /></label>
                  <label><span>Email</span><input required type="email" value={details.email} onChange={(event) => setDetails({ ...details, email: event.target.value })} placeholder="you@example.com" /></label>
                </div>
                <div className="av-field-row">
                  <label><span>Phone</span><input required value={details.phone} onChange={(event) => setDetails({ ...details, phone: event.target.value })} placeholder="+91 …" /></label>
                  <label><span>City</span><input value={details.city} onChange={(event) => setDetails({ ...details, city: event.target.value })} placeholder="Mumbai" /></label>
                </div>
              </>
            ) : null}

            {step === 1 ? (
              <>
                <h2>Academic record</h2>
                <p className="av-form-note">Add a recent result. No documents are collected in this demo.</p>
                <div className="av-field-row">
                  <label>
                    <span>Board / qualification</span>
                    <select value={details.board} onChange={(event) => setDetails({ ...details, board: event.target.value })}>
                      {['CBSE', 'ISC', 'IB', 'A Levels', 'State board', 'Bachelor’s degree'].map((board) => (
                        <option key={board}>{board}</option>
                      ))}
                    </select>
                  </label>
                  <label><span>Result</span><input required value={details.score} onChange={(event) => setDetails({ ...details, score: event.target.value })} placeholder="e.g. 92.4% or 38/45" /></label>
                </div>
                <label>
                  <span>Statement of purpose (optional)</span>
                  <textarea value={details.statement} onChange={(event) => setDetails({ ...details, statement: event.target.value })} placeholder="What do you want to build?" />
                </label>
              </>
            ) : null}

            {step === 2 ? (
              <>
                <h2>Programme choice</h2>
                <p className="av-form-note">You can change your mind before submission.</p>
                <div className="av-program-choices">
                  {programs.map((program) => (
                    <label key={program.id} className={details.programId === program.id ? 'is-selected' : ''}>
                      <input
                        type="radio"
                        name="programme"
                        value={program.id}
                        checked={details.programId === program.id}
                        onChange={() => setDetails({ ...details, programId: program.id })}
                      />
                      <span>
                        <strong>{program.name}</strong>
                        <small>{program.level} · {program.duration} · ₹{program.fee.toLocaleString('en-IN')} / year (demo)</small>
                      </span>
                    </label>
                  ))}
                </div>
              </>
            ) : null}

            {step === 3 ? (
              <>
                <h2>Review and submit</h2>
                <p className="av-form-note">Check the details. This creates a fictional application in your demo session.</p>
                <dl className="av-review">
                  <div><dt>Applicant</dt><dd>{details.name}</dd></div>
                  <div><dt>Contact</dt><dd>{details.email} · {details.phone}</dd></div>
                  <div><dt>Record</dt><dd>{details.board} · {details.score}</dd></div>
                  <div><dt>Programme</dt><dd>{selected.name}</dd></div>
                  <div><dt>Statement</dt><dd>{details.statement || 'Not added'}</dd></div>
                  <div><dt>Consent</dt><dd>Demo submission only. No real data is stored on a server.</dd></div>
                </dl>
              </>
            ) : null}

            {error ? <p className="av-error" role="alert">{error}</p> : null}

            <div className="av-form-actions">
              <button type="button" className="av-btn av-btn--line-dark" onClick={() => setStep((current) => Math.max(0, current - 1))} disabled={step === 0}>
                Back
              </button>
              {step < steps.length - 1 ? (
                <button type="button" className="av-btn av-btn--navy" onClick={next}>Continue</button>
              ) : (
                <button type="submit" className="av-btn av-btn--navy">Submit application</button>
              )}
            </div>
          </form>

          <aside className="av-summary">
            <span className="av-summary-kicker">Your selection</span>
            <h3>{selected.name}</h3>
            <p>{selected.desc}</p>
            <dl>
              <div><dt>Level</dt><dd>{selected.level}</dd></div>
              <div><dt>Department</dt><dd>{selected.department}</dd></div>
              <div><dt>Duration</dt><dd>{selected.duration}</dd></div>
              <div><dt>Fee</dt><dd>₹{selected.fee.toLocaleString('en-IN')} / year (demo)</dd></div>
              <div><dt>Intake</dt><dd>{selected.seats} seats</dd></div>
            </dl>
            <p className="av-disclaimer">Fees, seats and programme details are demonstration data.</p>
          </aside>
        </div>
      </div>
    </div>
  );
}
