'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  Badge,
  ErrorBanner,
  InfoBanner,
  Loading,
  PageHeader,
  formatDateTime,
  titleCase,
  useAdmin
} from '@/components/admin/ui';

type Row = Record<string, unknown>;

type SettingsData = {
  settings: Record<string, unknown>;
  profiles: Row[];
  auditLogs: Row[];
  diagnostics: Row[];
  email: { configured: boolean; hasApiKey: boolean; hasFrom: boolean; hasOwner: boolean; from: string; ownerEmail: string };
  gemini: { configured: boolean; models: string[] };
  database: string;
};

type GeminiTestResult = {
  ok: boolean;
  configured: boolean;
  model?: string;
  status?: number | null;
  latencyMs?: number;
  reason?: string;
  attempts?: Row[];
};

function text(value: unknown) {
  return value === null || value === undefined || value === '' ? '—' : String(value);
}

export default function AdminSettingsPage() {
  const { api, canMutate, admin } = useAdmin();
  const [data, setData] = useState<SettingsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const [retentionDays, setRetentionDays] = useState('365');
  const [privacyNotice, setPrivacyNotice] = useState('');
  const [leadCapture, setLeadCapture] = useState(true);
  const [savingSettings, setSavingSettings] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordMessage, setPasswordMessage] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  const [cleanupConfirm, setCleanupConfirm] = useState('');
  const [cleanupBusy, setCleanupBusy] = useState(false);
  const [cleanupResult, setCleanupResult] = useState<Row | null>(null);

  const [geminiBusy, setGeminiBusy] = useState(false);
  const [geminiResult, setGeminiResult] = useState<GeminiTestResult | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await api<SettingsData>('/api/admin/settings');
      setData(result);
      setRetentionDays(String(result.settings.retention_days ?? 365));
      setPrivacyNotice(String(result.settings.privacy_notice ?? ''));
      setLeadCapture(result.settings.chat_lead_capture_enabled !== false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load settings.');
    } finally {
      setLoading(false);
    }
  }, [api]);

  useEffect(() => {
    void load();
  }, [load]);

  const canEditSettings = canMutate && (admin.role === 'owner' || admin.role === 'admin');

  async function saveSettings(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (savingSettings) return;
    setSavingSettings(true);
    setError('');
    setMessage('');
    try {
      await api('/api/admin/settings', {
        method: 'PATCH',
        body: {
          retention_days: Number(retentionDays),
          privacy_notice: privacyNotice,
          chat_lead_capture_enabled: leadCapture
        }
      });
      setMessage('Settings saved.');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save settings.');
    } finally {
      setSavingSettings(false);
    }
  }

  async function changePassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPasswordError('');
    setPasswordMessage('');
    if (newPassword !== confirmPassword) {
      setPasswordError('The two new passwords do not match.');
      return;
    }
    setSavingPassword(true);
    try {
      await api('/api/admin/password', {
        method: 'POST',
        body: { currentPassword, newPassword }
      });
      setPasswordMessage('Password updated. Use the new password at your next sign-in.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setPasswordError(err instanceof Error ? err.message : 'Could not change the password.');
    } finally {
      setSavingPassword(false);
    }
  }

  async function runCleanup() {
    if (cleanupBusy || cleanupConfirm.trim() !== 'RUN CLEANUP') return;
    setCleanupBusy(true);
    setError('');
    setMessage('');
    try {
      const result = await api<{ result: Row }>('/api/admin/settings', {
        method: 'POST',
        body: { action: 'run_retention', confirm: cleanupConfirm.trim(), days: Number(retentionDays) }
      });
      setCleanupResult(result.result);
      setCleanupConfirm('');
      setMessage('Retention cleanup finished.');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Retention cleanup failed.');
    } finally {
      setCleanupBusy(false);
    }
  }

  async function testGemini() {
    setGeminiBusy(true);
    setError('');
    setMessage('');
    try {
      const result = await api<{ result: GeminiTestResult }>('/api/admin/settings', {
        method: 'POST',
        body: { action: 'test_gemini' }
      });
      setGeminiResult(result.result);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gemini test failed.');
    } finally {
      setGeminiBusy(false);
    }
  }

  if (!data && loading) {
    return (
      <>
        <PageHeader title="Settings" />
        <Loading label="Loading settings…" />
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Settings"
        subtitle="Account security, privacy and retention, AI diagnostics, email configuration status and the audit trail."
        actions={
          <button type="button" className="adm-btn adm-btn-ghost adm-btn-sm" onClick={() => void load()} disabled={loading}>
            Refresh
          </button>
        }
      />

      <ErrorBanner message={error} />
      {message ? <InfoBanner tone="ok">{message}</InfoBanner> : null}

      {data ? (
        <div className="adm-stack">
          <div className="adm-grid-2">
            <div className="adm-card">
              <h2>Account</h2>
              <p className="adm-card-sub">Signed in as {admin.email}. Sessions expire after 8 hours and are stored as hashed tokens.</p>
              <dl className="adm-kv">
                <dt>Name</dt>
                <dd>{admin.name}</dd>
                <dt>Email</dt>
                <dd>{admin.email}</dd>
                <dt>Role</dt>
                <dd>{admin.role}</dd>
              </dl>

              <h3 className="adm-section-title">Change password</h3>
              <ErrorBanner message={passwordError} />
              {passwordMessage ? <InfoBanner tone="ok">{passwordMessage}</InfoBanner> : null}
              <form onSubmit={changePassword} className="adm-form-grid">
                <label className="adm-field adm-col-span">
                  <span>Current password</span>
                  <input
                    className="adm-input"
                    type="password"
                    autoComplete="current-password"
                    value={currentPassword}
                    onChange={(event) => setCurrentPassword(event.target.value)}
                    required
                  />
                </label>
                <label className="adm-field">
                  <span>New password</span>
                  <input
                    className="adm-input"
                    type="password"
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(event) => setNewPassword(event.target.value)}
                    minLength={12}
                    required
                  />
                </label>
                <label className="adm-field">
                  <span>Confirm new password</span>
                  <input
                    className="adm-input"
                    type="password"
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    minLength={12}
                    required
                  />
                </label>
                <div className="adm-col-span">
                  <button type="submit" className="adm-btn adm-btn-sm" disabled={savingPassword}>
                    {savingPassword ? 'Updating…' : 'Change password'}
                  </button>
                </div>
              </form>
              <p className="adm-field-help" style={{ marginTop: 8 }}>
                Use at least 12 characters with three of: lowercase, uppercase, number, symbol. Forgot-password resets
                need email delivery configured; without email, use <span className="adm-code-inline">npm run admin:reset-password</span>{' '}
                on the server.
              </p>
            </div>

            <div className="adm-card">
              <h2>Email delivery</h2>
              <p className="adm-card-sub">
                Transactional email uses Resend on the server only. Credentials are never sent to the browser.
              </p>
              {data.email.configured ? (
                <InfoBanner tone="ok">Email delivery is configured.</InfoBanner>
              ) : (
                <InfoBanner tone="warn">
                  Email delivery is <strong>not configured</strong>. New enquiries are saved and notifications are shown
                  in the dashboard, but email deliveries are recorded as <em>skipped</em>.
                </InfoBanner>
              )}
              <dl className="adm-kv">
                <dt>RESEND_API_KEY</dt>
                <dd>{data.email.hasApiKey ? 'Set' : 'Missing'}</dd>
                <dt>EMAIL_FROM</dt>
                <dd>{data.email.hasFrom ? `Set (${data.email.from})` : 'Missing — use a verified domain address'}</dd>
                <dt>OWNER_EMAIL</dt>
                <dd>{data.email.hasOwner ? `Set (${data.email.ownerEmail})` : 'Missing — owner notification recipient'}</dd>
                <dt>Verified domain</dt>
                <dd>Add and verify your sending domain in Resend before using a custom EMAIL_FROM.</dd>
              </dl>

              <h2 style={{ marginTop: 22 }}>Database</h2>
              <dl className="adm-kv">
                <dt>Active engine</dt>
                <dd>{data.database === 'postgres' ? 'Supabase PostgreSQL (DATABASE_URL)' : 'SQLite local fallback (data/scalekit.db)'}</dd>
                <dt>Migrations</dt>
                <dd>
                  <span className="adm-code-inline">supabase/migrations/</span> applied with{' '}
                  <span className="adm-code-inline">npm run db:migrate</span>
                </dd>
              </dl>
            </div>
          </div>

          <div className="adm-card">
            <h2>Gemini integration and diagnostics</h2>
            <p className="adm-card-sub">
              A reply is only treated as real AI when Gemini returns HTTP 200 with visible text. The dashboard never stores
              prompts, replies or API keys in diagnostics.
            </p>
            {data.gemini.configured ? (
              <InfoBanner tone={data.gemini.models.length ? 'info' : 'warn'}>
                GEMINI_API_KEY is set. Model order: <strong>{data.gemini.models.join(' → ')}</strong>. The engine tries
                each model in order and records every attempt.
              </InfoBanner>
            ) : (
              <InfoBanner tone="warn">GEMINI_API_KEY is not set. The assistant uses the local knowledge fallback.</InfoBanner>
            )}
            <div className="adm-toolbar">
              <button type="button" className="adm-btn adm-btn-sm" onClick={() => void testGemini()} disabled={geminiBusy || !canEditSettings}>
                {geminiBusy ? 'Testing Gemini…' : 'Run live Gemini test'}
              </button>
              {!canEditSettings ? <span className="adm-field-help">Only owner/admin roles can run diagnostics.</span> : null}
            </div>

            {geminiResult ? (
              <div className={`adm-banner ${geminiResult.ok ? 'adm-banner-ok' : 'adm-banner-error'}`}>
                {geminiResult.ok
                  ? `Real Gemini response verified with model ${geminiResult.model} (HTTP ${String(geminiResult.status)}, ${String(geminiResult.latencyMs)} ms).`
                  : `Gemini test failed: ${geminiResult.reason || 'no model returned a response.'}`}
                {(geminiResult.attempts || []).length ? (
                  <ul style={{ margin: '8px 0 0', paddingLeft: 18 }}>
                    {(geminiResult.attempts || []).map((attempt, index) => (
                      <li key={index}>
                        {text(attempt.model)} → {attempt.ok ? 'OK' : text(attempt.errorCode || attempt.errorMessage)}
                        {attempt.status ? ` (HTTP ${String(attempt.status)})` : ''} · {String(attempt.latencyMs ?? 0)} ms
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ) : null}

            {data.diagnostics.length === 0 ? (
              <p className="adm-card-sub" style={{ marginBottom: 0 }}>
                No provider attempts recorded yet.
              </p>
            ) : (
              <div className="adm-table-wrap" style={{ marginTop: 10 }}>
                <table className="adm-table">
                  <thead>
                    <tr>
                      <th>Time</th>
                      <th>Provider</th>
                      <th>Model</th>
                      <th>Operation</th>
                      <th>Result</th>
                      <th>Status / error</th>
                      <th>Latency</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.diagnostics.map((row) => (
                      <tr key={String(row.id)}>
                        <td>{formatDateTime(row.created_at)}</td>
                        <td>{text(row.provider)}</td>
                        <td>{text(row.model)}</td>
                        <td>{text(row.operation)}</td>
                        <td>
                          <span className={`adm-badge ${row.ok === true || row.ok === 1 ? 'adm-badge-sent' : 'adm-badge-failed'}`}>
                            {row.ok === true || row.ok === 1 ? 'Success' : 'Failed'}
                          </span>
                        </td>
                        <td>
                          {row.status_code ? `HTTP ${String(row.status_code)} · ` : ''}
                          {text(row.error_code)}
                          {row.error_message ? <div className="adm-cell-sub">{String(row.error_message)}</div> : null}
                        </td>
                        <td>{row.latency_ms !== null && row.latency_ms !== undefined ? `${String(row.latency_ms)} ms` : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="adm-grid-2">
            <div className="adm-card">
              <h2>Privacy and retention</h2>
              <p className="adm-card-sub">
                The privacy notice is shown on the public <span className="adm-code-inline">/privacy</span> page. Retention
                cleanup only runs when you confirm it manually.
              </p>
              <form onSubmit={saveSettings} className="adm-form-grid">
                <label className="adm-field">
                  <span>Retention period (days)</span>
                  <input
                    className="adm-input"
                    type="number"
                    min={30}
                    max={3650}
                    value={retentionDays}
                    disabled={!canEditSettings}
                    onChange={(event) => setRetentionDays(event.target.value)}
                    required
                  />
                </label>
                <label className="adm-check" style={{ alignSelf: 'end' }}>
                  <input
                    type="checkbox"
                    checked={leadCapture}
                    disabled={!canEditSettings}
                    onChange={(event) => setLeadCapture(event.target.checked)}
                  />
                  Allow consent-based chatbot lead capture
                </label>
                <label className="adm-field adm-col-span">
                  <span>Privacy notice</span>
                  <textarea
                    className="adm-textarea"
                    rows={5}
                    value={privacyNotice}
                    disabled={!canEditSettings}
                    onChange={(event) => setPrivacyNotice(event.target.value)}
                  />
                </label>
                <div className="adm-col-span">
                  <button type="submit" className="adm-btn adm-btn-sm" disabled={!canEditSettings || savingSettings}>
                    {savingSettings ? 'Saving…' : 'Save privacy settings'}
                  </button>
                </div>
              </form>

              <h3 className="adm-section-title">Run retention cleanup</h3>
              <p className="adm-card-sub">
                Deletes enquiries older than the retention period, deletes old unlinked chatbot sessions, and anonymises old
                unlinked chatbot leads. Type <strong>RUN CLEANUP</strong> to confirm.
              </p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <input
                  className="adm-input"
                  style={{ maxWidth: 220 }}
                  value={cleanupConfirm}
                  disabled={!canEditSettings}
                  onChange={(event) => setCleanupConfirm(event.target.value)}
                  placeholder="RUN CLEANUP"
                />
                <button
                  type="button"
                  className="adm-btn adm-btn-danger adm-btn-sm"
                  disabled={!canEditSettings || cleanupBusy || cleanupConfirm.trim() !== 'RUN CLEANUP'}
                  onClick={() => void runCleanup()}
                >
                  {cleanupBusy ? 'Running…' : 'Run cleanup'}
                </button>
              </div>
              {cleanupResult ? (
                <div className="adm-banner adm-banner-info" style={{ marginTop: 10 }}>
                  Cutoff {String(cleanupResult.cutoff)} · deleted {String(cleanupResult.deletedInquiries)} enquiries,{' '}
                  {String(cleanupResult.deletedChatSessions)} chat sessions · anonymised{' '}
                  {String(cleanupResult.anonymisedLeads)} leads.
                </div>
              ) : null}
            </div>

            <div className="adm-card">
              <h2>Admin profiles</h2>
              <p className="adm-card-sub">
                Staff accounts stored in the profiles table. Create or reset accounts with{' '}
                <span className="adm-code-inline">npm run admin:create</span> /{' '}
                <span className="adm-code-inline">npm run admin:reset-password</span>.
              </p>
              <div className="adm-table-wrap">
                <table className="adm-table" style={{ minWidth: 0 }}>
                  <thead>
                    <tr>
                      <th>Email</th>
                      <th>Name</th>
                      <th>Role</th>
                      <th>Status</th>
                      <th>Last login</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.profiles.map((profile) => (
                      <tr key={String(profile.user_id)}>
                        <td>{text(profile.email || profile.user_id)}</td>
                        <td>{text(profile.name)}</td>
                        <td>{titleCase(profile.role)}</td>
                        <td>
                          <Badge value={String(profile.status)} />
                        </td>
                        <td>{profile.last_login_at ? formatDateTime(profile.last_login_at) : 'Never'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="adm-card">
            <h2>Audit log</h2>
            <p className="adm-card-sub">Important administrative actions. Passwords, tokens and API keys are never written to the audit log.</p>
            {data.auditLogs.length === 0 ? (
              <div className="adm-empty">No audit events yet.</div>
            ) : (
              <div className="adm-table-wrap">
                <table className="adm-table">
                  <thead>
                    <tr>
                      <th>Time</th>
                      <th>Actor</th>
                      <th>Action</th>
                      <th>Resource</th>
                      <th>Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.auditLogs.map((log) => (
                      <tr key={String(log.id)}>
                        <td style={{ whiteSpace: 'nowrap' }}>{formatDateTime(log.created_at)}</td>
                        <td>{text(log.actor_email || log.admin_id)}</td>
                        <td>
                          <span className="adm-code-inline">{String(log.action)}</span>
                        </td>
                        <td>
                          {text(log.resource)}
                          {log.resource_id ? ` #${String(log.resource_id)}` : ''}
                        </td>
                        <td>
                          <pre className="adm-pre" style={{ maxWidth: 360 }}>
                            {JSON.stringify(log.details ?? {})}
                          </pre>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </>
  );
}
