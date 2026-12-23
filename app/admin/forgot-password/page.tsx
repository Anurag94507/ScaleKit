'use client';

import Link from 'next/link';
import { useState } from 'react';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const res = await fetch('/api/admin/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
        credentials: 'same-origin'
      });
      const data = (await res.json().catch(() => ({}))) as { message?: string; error?: string };
      if (!res.ok) setError(data.error || 'Request failed.');
      else setMessage(data.message || 'If an account exists, reset instructions have been sent.');
    } catch {
      setError('Network error. Please try again.');
    }
    setBusy(false);
  }

  return (
    <div className="adm-auth">
      <div className="adm-auth-card">
        <div className="adm-auth-brand">
          <span className="adm-brand-mark" aria-hidden="true">
            s
          </span>
          <strong>Scalekit Studio Admin</strong>
        </div>
        <h1>Reset password</h1>
        <p>Enter your admin email. If the account exists, we will send a reset link that works for 30 minutes.</p>

        {error ? (
          <div className="adm-banner adm-banner-error" role="alert">
            {error}
          </div>
        ) : null}
        {message ? (
          <div className="adm-banner adm-banner-ok" role="status">
            {message}
          </div>
        ) : null}

        <form onSubmit={handleSubmit}>
          <label className="adm-field">
            <span>Email</span>
            <input
              className="adm-input"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>
          <button className="adm-btn" type="submit" disabled={busy}>
            {busy ? 'Sending…' : 'Send reset link'}
          </button>
        </form>

        <div className="adm-auth-links">
          <Link href="/admin/login">← Back to sign in</Link>
        </div>
      </div>
    </div>
  );
}
