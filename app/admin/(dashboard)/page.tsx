'use client';

import Link from 'next/link';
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
import { LEAD_STATUSES, LEAD_STATUS_LABELS } from '@/lib/types';

type Row = Record<string, unknown>;

type Overview = {
  database: string;
  generatedAt: string;
  totals: Record<string, number | null>;
  leadStatusCounts: Record<string, number>;
  chat: { sessions: number; handoffs: number; qualified: number; messages: number; engineCounts: Record<string, number> };
  deliveries: Record<string, number>;
  recentInquiries: Row[];
  recentLeads: Row[];
  recentNotifications: Row[];
  followUps: Row[];
  llm: {
    geminiConfigured: boolean;
    models: string[];
    lastAttempt: Row | null;
    success24h: number;
    failure24h: number;
  };
  email: { configured: boolean; hasApiKey: boolean; hasFrom: boolean; hasOwner: boolean; from: string; ownerEmail: string };
};

const PIPELINE_COLORS: Record<string, string> = {
  new: '#2444ed',
  contacted: '#d98a00',
  qualified: '#167a45',
  proposal_sent: '#ff4d2e',
  converted: '#0f6a35',
  closed: '#9a978e'
};

function num(value: unknown) {
  const n = Number(value ?? 0);
  return Number.isFinite(n) ? n : 0;
}

function text(value: unknown) {
  return value === null || value === undefined || value === '' ? '—' : String(value);
}

export default function AdminOverviewPage() {
  const { api, admin } = useAdmin();
  const [stats, setStats] = useState<Overview | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api<Overview>('/api/admin/overview');
      setStats(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load overview.');
    } finally {
      setLoading(false);
    }
  }, [api]);

  useEffect(() => {
    void load();
  }, [load]);

  const totals = stats?.totals ?? {};
  const totalLeads = num(totals.totalLeads);
  const converted = num(stats?.leadStatusCounts?.converted);

  return (
    <>
      <PageHeader
        title={`Welcome, ${admin.name}`}
        subtitle="Live figures from the database. Every number is counted from stored records — no sample or estimated metrics."
        actions={
          <>
            <button type="button" className="adm-btn adm-btn-ghost adm-btn-sm" onClick={() => void load()} disabled={loading}>
              {loading ? 'Refreshing…' : 'Refresh'}
            </button>
            <Link href="/admin/settings" className="adm-btn adm-btn-ghost adm-btn-sm">
              Settings
            </Link>
          </>
        }
      />

      <ErrorBanner message={error} />

      {!stats && loading ? <Loading label="Loading live data…" /> : null}

      {stats ? (
        <>
          {!stats.email.configured ? (
            <InfoBanner tone="warn">
              <strong>Email delivery is not configured.</strong> Enquiries are saved, and email deliveries are recorded as{' '}
              <em>skipped</em>. Set <span className="adm-code-inline">RESEND_API_KEY</span>,{' '}
              <span className="adm-code-inline">EMAIL_FROM</span> and <span className="adm-code-inline">OWNER_EMAIL</span>{' '}
              on the server to enable owner and customer emails.
            </InfoBanner>
          ) : null}
          {!stats.llm.geminiConfigured ? (
            <InfoBanner tone="warn">
              <strong>Gemini is not configured.</strong> The assistant is using the approved local knowledge fallback.
            </InfoBanner>
          ) : stats.llm.lastAttempt && stats.llm.lastAttempt.ok !== true ? (
            <InfoBanner tone="warn">
              <strong>The last Gemini attempt failed.</strong>{' '}
              {text(stats.llm.lastAttempt.model)} → {text(stats.llm.lastAttempt.error_code)}{' '}
              {stats.llm.lastAttempt.status_code ? `(HTTP ${String(stats.llm.lastAttempt.status_code)})` : ''}. Replies
              fell back to the local engine. Open Settings to run a live connection test.
            </InfoBanner>
          ) : null}

          <div className="adm-stats-grid">
            <div className="adm-stat">
              <p className="adm-stat-label">Total enquiries</p>
              <p className="adm-stat-value">{num(totals.totalInquiries)}</p>
              <p className="adm-stat-note">
                {num(totals.inquiries7)} in the last 7 days · {num(totals.inquiries30)} in 30 days
              </p>
            </div>
            <div className="adm-stat">
              <p className="adm-stat-label">Open leads</p>
              <p className="adm-stat-value">{num(totals.openLeads)}</p>
              <p className="adm-stat-note">{totalLeads} total leads across all sources</p>
            </div>
            <div className="adm-stat">
              <p className="adm-stat-label">Qualified</p>
              <p className="adm-stat-value">{num(stats.leadStatusCounts.qualified)}</p>
              <p className="adm-stat-note">Leads marked qualified in the pipeline</p>
            </div>
            <div className="adm-stat">
              <p className="adm-stat-label">Converted</p>
              <p className="adm-stat-value">{converted}</p>
              <p className="adm-stat-note">
                {stats.totals.conversionRate === null
                  ? 'No leads yet — rate unavailable'
                  : `${stats.totals.conversionRate}% of all leads converted`}
              </p>
            </div>
            <div className="adm-stat">
              <p className="adm-stat-label">Follow-ups due</p>
              <p className="adm-stat-value">{num(totals.followUpsDue)}</p>
              <p className="adm-stat-note">Open leads with a follow-up date today or earlier</p>
            </div>
            <div className="adm-stat">
              <p className="adm-stat-label">Chat sessions</p>
              <p className="adm-stat-value">{stats.chat.sessions}</p>
              <p className="adm-stat-note">
                {stats.chat.handoffs} handoff · {stats.chat.qualified} qualified · {stats.chat.messages} messages
              </p>
            </div>
            <div className="adm-stat">
              <p className="adm-stat-label">Unread notifications</p>
              <p className="adm-stat-value">{num(totals.unreadNotifications)}</p>
              <p className="adm-stat-note">
                Email sent {num(stats.deliveries.sent)} · failed {num(stats.deliveries.failed)} · skipped{' '}
                {num(stats.deliveries.skipped)}
              </p>
            </div>
            <div className="adm-stat">
              <p className="adm-stat-label">Clients / projects</p>
              <p className="adm-stat-value">{num(totals.clients)}</p>
              <p className="adm-stat-note">
                {num(totals.activeClients)} active clients · {num(totals.projects)} projects ({num(totals.activeProjects)} active)
              </p>
            </div>
          </div>

          <div className="adm-grid-2">
            <div className="adm-card">
              <h2>Leads pipeline</h2>
              <p className="adm-card-sub">Counts by current status. Statuses are validated by the server and database.</p>
              <div className="adm-pipeline-bar" aria-hidden="true">
                {LEAD_STATUSES.map((status) => {
                  const count = num(stats.leadStatusCounts[status]);
                  if (!count || !totalLeads) return null;
                  return (
                    <span
                      key={status}
                      style={{
                        width: `${(count / totalLeads) * 100}%`,
                        background: PIPELINE_COLORS[status],
                        display: 'block'
                      }}
                    />
                  );
                })}
              </div>
              <div className="adm-pipeline-legend">
                {LEAD_STATUSES.map((status) => (
                  <span key={status}>
                    <i className="adm-legend-dot" style={{ background: PIPELINE_COLORS[status] }} />
                    {LEAD_STATUS_LABELS[status]}: <strong>{num(stats.leadStatusCounts[status])}</strong>
                  </span>
                ))}
              </div>
            </div>

            <div className="adm-card">
              <h2>Follow-ups due</h2>
              <p className="adm-card-sub">Leads with a follow-up date today or earlier that are not converted or closed.</p>
              {stats.followUps.length === 0 ? (
                <div className="adm-empty" style={{ padding: '18px 0' }}>
                  No follow-ups due.
                </div>
              ) : (
                <div className="adm-stack" style={{ gap: 8 }}>
                  {stats.followUps.map((lead) => (
                    <Link
                      key={String(lead.id)}
                      href={`/admin/leads?lead=${String(lead.id)}`}
                      className="adm-note"
                      style={{ textDecoration: 'none', color: 'inherit' }}
                    >
                      <strong>{text(lead.name || lead.email || `Lead #${String(lead.id)}`)}</strong>{' '}
                      <Badge value={String(lead.status)} kind="status" />
                      <span className="adm-note-time">
                        Due {formatDateTime(lead.follow_up_date)} · {text(lead.service)}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="adm-grid-2">
            <div className="adm-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}>
                <h2>Recent enquiries</h2>
                <Link href="/admin/enquiries" className="adm-link" style={{ fontSize: 12 }}>
                  View all →
                </Link>
              </div>
              <p className="adm-card-sub">The five newest project briefs.</p>
              {stats.recentInquiries.length === 0 ? (
                <div className="adm-empty" style={{ padding: '18px 0' }}>
                  No enquiries yet.
                </div>
              ) : (
                <div className="adm-table-wrap" style={{ border: 0 }}>
                  <table className="adm-table" style={{ minWidth: 0 }}>
                    <thead>
                      <tr>
                        <th>Customer</th>
                        <th>Service</th>
                        <th>Status</th>
                        <th>Received</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats.recentInquiries.map((row) => (
                        <tr key={String(row.id)}>
                          <td>
                            <div className="adm-cell-main">{text(row.name)}</div>
                            <div className="adm-cell-sub">{text(row.reference)}</div>
                          </td>
                          <td>{text(row.service)}</td>
                          <td>
                            <Badge value={String(row.lead_status || row.status || 'new')} kind="status" />
                          </td>
                          <td>{formatDateTime(row.created_at)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="adm-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}>
                <h2>Recent leads</h2>
                <Link href="/admin/leads" className="adm-link" style={{ fontSize: 12 }}>
                  Open pipeline →
                </Link>
              </div>
              <p className="adm-card-sub">The five newest leads from the website and chatbot.</p>
              {stats.recentLeads.length === 0 ? (
                <div className="adm-empty" style={{ padding: '18px 0' }}>
                  No leads yet.
                </div>
              ) : (
                <div className="adm-table-wrap" style={{ border: 0 }}>
                  <table className="adm-table" style={{ minWidth: 0 }}>
                    <thead>
                      <tr>
                        <th>Lead</th>
                        <th>Source</th>
                        <th>Status</th>
                        <th>Created</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats.recentLeads.map((row) => (
                        <tr key={String(row.id)}>
                          <td>
                            <Link href={`/admin/leads?lead=${String(row.id)}`} className="adm-cell-main adm-link">
                              {text(row.name || row.email || `Lead #${String(row.id)}`)}
                            </Link>
                            <div className="adm-cell-sub">{text(row.service)}</div>
                          </td>
                          <td>{text(row.source)}</td>
                          <td>
                            <Badge value={String(row.status)} kind="status" />
                          </td>
                          <td>{formatDateTime(row.created_at)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          <div className="adm-grid-2">
            <div className="adm-card">
              <h2>Assistant and delivery status</h2>
              <p className="adm-card-sub">Internal diagnostics. Message content and API keys are never stored here.</p>
              <dl className="adm-kv">
                <dt>Database</dt>
                <dd>{stats.database === 'postgres' ? 'Supabase PostgreSQL' : 'SQLite (local fallback)'}</dd>
                <dt>Gemini</dt>
                <dd>
                  {stats.llm.geminiConfigured ? 'Configured' : 'Not configured'} · models:{' '}
                  {stats.llm.models.length ? stats.llm.models.join(', ') : '—'}
                </dd>
                <dt>Last AI attempt</dt>
                <dd>
                  {stats.llm.lastAttempt ? (
                    <>
                      {text(stats.llm.lastAttempt.provider)} / {text(stats.llm.lastAttempt.model)} ·{' '}
                      {stats.llm.lastAttempt.ok === true || stats.llm.lastAttempt.ok === 1 ? 'Success' : 'Failed'}
                      {stats.llm.lastAttempt.status_code
                        ? ` (HTTP ${String(stats.llm.lastAttempt.status_code)})`
                        : ''}{' '}
                      · {text(stats.llm.lastAttempt.error_code || '')}
                    </>
                  ) : (
                    'No AI attempts recorded yet'
                  )}
                </dd>
                <dt>AI attempts (24h)</dt>
                <dd>
                  {stats.llm.success24h} succeeded · {stats.llm.failure24h} failed
                </dd>
                <dt>Chat replies</dt>
                <dd>
                  {num(stats.chat.engineCounts.llm)} from a real LLM · {num(stats.chat.engineCounts.studio)} local
                  fallback / handoff
                </dd>
                <dt>Email</dt>
                <dd>
                  {stats.email.configured
                    ? `Configured · from ${stats.email.from} · owner ${stats.email.ownerEmail}`
                    : 'Not configured — set RESEND_API_KEY, EMAIL_FROM and OWNER_EMAIL'}
                </dd>
                <dt>Email deliveries</dt>
                <dd>
                  sent {num(stats.deliveries.sent)} · failed {num(stats.deliveries.failed)} · skipped{' '}
                  {num(stats.deliveries.skipped)} · pending {num(stats.deliveries.pending)}
                </dd>
              </dl>
            </div>

            <div className="adm-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}>
                <h2>Latest notifications</h2>
                <Link href="/admin/notifications" className="adm-link" style={{ fontSize: 12 }}>
                  Notification centre →
                </Link>
              </div>
              <p className="adm-card-sub">Recent internal alerts.</p>
              {stats.recentNotifications.length === 0 ? (
                <div className="adm-empty" style={{ padding: '18px 0' }}>
                  No notifications yet.
                </div>
              ) : (
                <div>
                  {stats.recentNotifications.map((row) => (
                    <div key={String(row.id)} className="adm-note" style={{ marginTop: 8 }}>
                      <strong>{text(row.title)}</strong> · {titleCase(row.type)}
                      <span className="adm-note-time">{formatDateTime(row.created_at)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      ) : null}
    </>
  );
}
