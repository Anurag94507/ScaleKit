'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    fetch('/api/admin/me', { cache: 'no-store', credentials: 'same-origin' })
      .then((res) => {
        if (res.ok) window.location.href = '/admin';
        else setChecking(false);
      })
      .catch(() => setChecking(false));
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
        credentials: 'same-origin'
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error || 'Sign in failed.');
        setBusy(false);
        return;
      }
      window.location.href = '/admin';
    } catch {
      setError('Network error. Please try again.');
      setBusy(false);
    }
  }

  if (checking) {
    return (
      <div className="adm-auth">
        <div className="adm-auth-card">
          <p style={{ margin: 0, color: '#6c6a62' }}>Checking your session…</p>
        </div>
      </div>
    );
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
        <h1>Sign in</h1>
        <p>Use your studio admin account to manage enquiries, leads and the assistant.</p>

        {error ? (
          <div className="adm-banner adm-banner-error" role="alert">
            {error}
          </div>
        ) : null}

        <form onSubmit={handleSubmit}>
          <label className="adm-field">
            <span>Email</span>
            <input
              className="adm-input"
              type="email"
              name="email"
              autoComplete="username"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>
          <label className="adm-field">
            <span>Password</span>
            <input
              className="adm-input"
              type="password"
              name="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </label>
          <button className="adm-btn" type="submit" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <div className="adm-auth-links">
          <Link href="/admin/forgot-password">Forgot password?</Link>
          <Link href="/">← Back to website</Link>
        </div>
      </div>
    </div>
  );
}
