'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

export default function ResetPasswordPage() {
  const [token, setToken] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setToken(new URLSearchParams(window.location.search).get('token') || '');
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setError('');
    setMessage('');
    if (password !== confirm) {
      setError('The two passwords do not match.');
      return;
    }
    setBusy(true);
    try {
      const res = await fetch('/api/admin/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
        credentials: 'same-origin'
      });
      const data = (await res.json().catch(() => ({}))) as { message?: string; error?: string };
      if (!res.ok) setError(data.error || 'Reset failed.');
      else {
        setMessage(data.message || 'Password updated.');
        setPassword('');
        setConfirm('');
      }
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
        <h1>Choose a new password</h1>
        <p>Use at least 12 characters with three of: lowercase, uppercase, number, symbol.</p>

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
          <input type="hidden" name="token" value={token} />
          <label className="adm-field">
            <span>New password</span>
            <input
              className="adm-input"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              minLength={12}
              required
            />
          </label>
          <label className="adm-field">
            <span>Confirm password</span>
            <input
              className="adm-input"
              type="password"
              autoComplete="new-password"
              value={confirm}
              onChange={(event) => setConfirm(event.target.value)}
              minLength={12}
              required
            />
          </label>
          <button className="adm-btn" type="submit" disabled={busy || !token}>
            {busy ? 'Updating…' : 'Update password'}
          </button>
        </form>
        {!token ? (
          <p style={{ marginTop: 12, color: '#a35b00', fontSize: 12.5 }}>
            This page needs a valid reset link. Request a new one from the forgot-password page.
          </p>
        ) : null}

        <div className="adm-auth-links">
          <Link href="/admin/login">← Back to sign in</Link>
        </div>
      </div>
    </div>
  );
}
