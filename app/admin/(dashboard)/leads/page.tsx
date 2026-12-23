'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import {
  Badge,
  ErrorBanner,
  InfoBanner,
  Loading,
  Modal,
  PageHeader,
  Pagination,
  buildQuery,
  formatDate,
  formatDateTime,
  titleCase,
  useAdmin,
  useDebouncedValue,
  useInitialParam
} from '@/components/admin/ui';
import { LEAD_STATUSES, LEAD_STATUS_LABELS, type LeadStatus } from '@/lib/types';

type Row = Record<string, unknown>;
type Detail = {
  lead: Row;
  notes: Row[];
  history: Row[];
  contactDetails: Row | null;
  chatMessages: Row[];
  assignees: { user_id: string; email: string; name: string; role: string }[];
};

function text(value: unknown) {
  return value === null || value === undefined || value === '' ? '—' : String(value);
}

function digits(value: unknown) {
  return String(value ?? '').replace(/[^\d]/g, '');
}

const SORTS = [
  { value: 'created_at:desc', label: 'Newest first' },
  { value: 'updated_at:desc', label: 'Recently updated' },
  { value: 'follow_up_date:asc', label: 'Follow-up date' },
  { value: 'name:asc', label: 'Name A–Z' },
  { value: 'status:asc', label: 'Status' }
];

export default function AdminLeadsPage() {
  const { api, canMutate } = useAdmin();
  const initialLead = useInitialParam('lead');
  const [rows, setRows] = useState<Row[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const pageSize = 20;
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [source, setSource] = useState('');
  const [followUp, setFollowUp] = useState('');
  const [sortValue, setSortValue] = useState('created_at:desc');
  const [statusCounts, setStatusCounts] = useState<Record<string, number>>({});
  const [followUpsDue, setFollowUpsDue] = useState(0);
  const [sources, setSources] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const debouncedSearch = useDebouncedValue(search, 320);

  const [detail, setDetail] = useState<Detail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState('');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  const [editStatus, setEditStatus] = useState<LeadStatus>('new');
  const [followDate, setFollowDate] = useState('');
  const [followNote, setFollowNote] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [noteText, setNoteText] = useState('');

  const [sort, order] = sortValue.split(':');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api<{
        leads: Row[];
        total: number;
        statusCounts: Record<string, number>;
        followUpsDue: number;
        sources: string[];
      }>(
        `/api/admin/leads${buildQuery({
          search: debouncedSearch,
          status,
          source,
          followUp,
          sort,
          order,
          page,
          pageSize
        })}`
      );
      setRows(data.leads || []);
      setTotal(data.total || 0);
      setStatusCounts(data.statusCounts || {});
      setFollowUpsDue(data.followUpsDue || 0);
      setSources(data.sources || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load leads.');
    } finally {
      setLoading(false);
    }
  }, [api, debouncedSearch, status, source, followUp, sort, order, page]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, status, source, followUp, sortValue]);

  const openDetail = useCallback(
    async (id: unknown) => {
      setDetailLoading(true);
      setDetailError('');
      setMessage('');
      try {
        const data = await api<Detail>(`/api/admin/leads?id=${String(id)}`);
        setDetail(data);
        setEditStatus((data.lead.status as LeadStatus) || 'new');
        setFollowDate(data.lead.follow_up_date ? String(data.lead.follow_up_date).slice(0, 10) : '');
        setFollowNote(data.lead.follow_up_note ? String(data.lead.follow_up_note) : '');
        setAssignedTo(data.lead.assigned_to ? String(data.lead.assigned_to) : '');
        setNoteText('');
      } catch (err) {
        setDetailError(err instanceof Error ? err.message : 'Could not load the lead.');
      } finally {
        setDetailLoading(false);
      }
    },
    [api]
  );

  useEffect(() => {
    if (initialLead && /^\d+$/.test(initialLead)) void openDetail(initialLead);
  }, [initialLead, openDetail]);

  async function patchLead(payload: Record<string, unknown>, successMessage: string) {
    if (!detail || saving) return;
    setSaving(true);
    setDetailError('');
    setMessage('');
    try {
      const data = await api<{ detail: Detail }>('/api/admin/leads', {
        method: 'PATCH',
        body: { id: detail.lead.id, ...payload }
      });
      setDetail((current) => (current ? { ...current, ...data.detail } : data.detail));
      if (typeof payload.note === 'string') setNoteText('');
      setMessage(successMessage);
      await load();
    } catch (err) {
      setDetailError(err instanceof Error ? err.message : 'Could not update the lead.');
    } finally {
      setSaving(false);
    }
  }

  async function quickStatus(id: unknown, nextStatus: string) {
    setError('');
    try {
      await api('/api/admin/leads', { method: 'PATCH', body: { id, status: nextStatus } });
      await load();
      if (detail && String(detail.lead.id) === String(id)) {
        await openDetail(id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update the status.');
    }
  }

  const exportHref = `/api/admin/export${buildQuery({
    resource: 'leads',
    search: debouncedSearch,
    status,
    source,
    followUp,
    sort,
    order
  })}`;

  const lead = detail?.lead;

  return (
    <>
      <PageHeader
        title="Leads pipeline"
        subtitle="Website enquiries and consent-based chatbot leads. Statuses are validated by the API and the database."
        actions={
          <>
            <a className="adm-btn adm-btn-ghost adm-btn-sm" href={exportHref} target="_blank" rel="noopener noreferrer">
              Export CSV
            </a>
            <button type="button" className="adm-btn adm-btn-ghost adm-btn-sm" onClick={() => void load()} disabled={loading}>
              Refresh
            </button>
          </>
        }
      />

      <ErrorBanner message={error} />

      <div className="adm-stats-grid">
        {LEAD_STATUSES.map((item) => (
          <button
            key={item}
            type="button"
            className="adm-stat"
            onClick={() => setStatus(status === item ? '' : item)}
            style={{
              textAlign: 'left',
              cursor: 'pointer',
              borderColor: status === item ? '#2444ed' : undefined,
              boxShadow: status === item ? '0 0 0 2px rgba(36,68,237,0.15)' : undefined
            }}
            aria-pressed={status === item}
          >
            <p className="adm-stat-label">{LEAD_STATUS_LABELS[item]}</p>
            <p className="adm-stat-value">{statusCounts[item] ?? 0}</p>
          </button>
        ))}
      </div>

      {followUpsDue > 0 ? (
        <InfoBanner tone="warn">
          <strong>{followUpsDue}</strong> open lead{followUpsDue === 1 ? '' : 's'} need a follow-up today or earlier.{' '}
          <button
            type="button"
            className="adm-link"
            style={{ background: 'none', border: 0, padding: 0, cursor: 'pointer', font: 'inherit' }}
            onClick={() => setFollowUp(followUp === 'due' ? '' : 'due')}
          >
            {followUp === 'due' ? 'Show all leads' : 'Show due follow-ups'}
          </button>
        </InfoBanner>
      ) : null}

      <div className="adm-toolbar">
        <input
          className="adm-input adm-search"
          type="search"
          placeholder="Search lead, email, phone, company, service, reference or ID…"
          aria-label="Search leads"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <select className="adm-select" aria-label="Filter by source" value={source} onChange={(event) => setSource(event.target.value)}>
          <option value="">Source: All</option>
          {sources.map((item) => (
            <option key={item} value={item}>
              {titleCase(item)}
            </option>
          ))}
        </select>
        <select className="adm-select" aria-label="Filter by follow-up" value={followUp} onChange={(event) => setFollowUp(event.target.value)}>
          <option value="">Follow-up: Any</option>
          <option value="due">Due (today or earlier)</option>
          <option value="overdue">Overdue</option>
          <option value="today">Today</option>
          <option value="upcoming">Upcoming</option>
          <option value="none">No date set</option>
        </select>
        <select className="adm-select" aria-label="Sort leads" value={sortValue} onChange={(event) => setSortValue(event.target.value)}>
          {SORTS.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
        {status ? (
          <button type="button" className="adm-btn adm-btn-ghost adm-btn-sm" onClick={() => setStatus('')}>
            Clear status filter
          </button>
        ) : null}
      </div>

      {loading && rows.length === 0 ? (
        <Loading />
      ) : rows.length === 0 ? (
        <div className="adm-card">
          <div className="adm-empty">No leads match these filters.</div>
        </div>
      ) : (
        <>
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Lead</th>
                  <th>Service</th>
                  <th>Source</th>
                  <th>Status</th>
                  <th>Follow-up</th>
                  <th>Updated</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={String(row.id)} className="is-clickable" onClick={() => void openDetail(row.id)}>
                    <td>
                      <div className="adm-cell-main">{text(row.name || row.email || `Lead #${String(row.id)}`)}</div>
                      <div className="adm-cell-sub">{text(row.email || row.phone)}</div>
                      {row.reference ? <div className="adm-cell-sub">{text(row.reference)}</div> : null}
                    </td>
                    <td>{text(row.service)}</td>
                    <td>
                      <Badge value={String(row.source || 'website')} />
                    </td>
                    <td onClick={(event) => event.stopPropagation()}>
                      <select
                        className="adm-select"
                        aria-label={`Status for lead ${String(row.id)}`}
                        value={String(row.status)}
                        disabled={!canMutate}
                        onChange={(event) => void quickStatus(row.id, event.target.value)}
                        style={{ minWidth: 132, padding: '5px 8px', fontSize: 12 }}
                      >
                        {LEAD_STATUSES.map((item) => (
                          <option key={item} value={item}>
                            {LEAD_STATUS_LABELS[item]}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>{row.follow_up_date ? formatDate(row.follow_up_date) : '—'}</td>
                    <td>{formatDateTime(row.updated_at)}</td>
                    <td onClick={(event) => event.stopPropagation()}>
                      <button type="button" className="adm-btn adm-btn-ghost adm-btn-sm" onClick={() => void openDetail(row.id)}>
                        Open
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} pageSize={pageSize} total={total} onPage={setPage} />
        </>
      )}

      {detailLoading ? (
        <Modal title="Loading lead…" onClose={() => setDetailLoading(false)} wide>
          <Loading />
        </Modal>
      ) : null}

      {detail && lead ? (
        <Modal
          title={text(lead.name || lead.email || `Lead #${String(lead.id)}`)}
          subtitle={`Lead #${String(lead.id)} · ${titleCase(lead.source)}${lead.reference ? ` · ${String(lead.reference)}` : ''}`}
          onClose={() => setDetail(null)}
          wide
        >
          <ErrorBanner message={detailError} />
          {message ? <InfoBanner tone="ok">{message}</InfoBanner> : null}

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 8 }}>
            <Badge value={String(lead.status)} kind="status" />
            {lead.follow_up_date ? <Badge value={`Follow-up ${formatDate(lead.follow_up_date)}`} /> : null}
          </div>

          <div className="adm-contact-actions">
            <a className="adm-btn adm-btn-cobalt adm-btn-sm" href={`mailto:${String(lead.email || '')}`}>
              ✉ Email
            </a>
            {digits(lead.phone) ? (
              <a
                className="adm-btn adm-btn-ghost adm-btn-sm"
                href={`https://wa.me/${digits(lead.phone)}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                WhatsApp ↗
              </a>
            ) : (
              <span className="adm-btn adm-btn-ghost adm-btn-sm" aria-disabled="true" style={{ opacity: 0.5 }}>
                No phone number
              </span>
            )}
            {lead.chat_session_id ? (
              <Link href={`/admin/chat?session=${String(lead.chat_session_id)}`} className="adm-btn adm-btn-ghost adm-btn-sm">
                Chat conversation →
              </Link>
            ) : null}
            {detail.contactDetails?.reference ? (
              <Link
                href={`/admin/enquiries?search=${encodeURIComponent(String(detail.contactDetails.reference))}`}
                className="adm-btn adm-btn-ghost adm-btn-sm"
              >
                Customer enquiry →
              </Link>
            ) : null}
          </div>

          <h3 className="adm-section-title">Customer details</h3>
          <dl className="adm-kv">
            <dt>Email</dt>
            <dd>{text(lead.email)}</dd>
            <dt>Phone / WhatsApp</dt>
            <dd>{text(lead.phone)}</dd>
            <dt>Company</dt>
            <dd>{text(lead.company)}</dd>
            <dt>Service</dt>
            <dd>{text(lead.service)}</dd>
            <dt>Budget</dt>
            <dd>{text(lead.budget)}</dd>
            <dt>Timeline</dt>
            <dd>{text(lead.timeline)}</dd>
            <dt>Message / summary</dt>
            <dd style={{ whiteSpace: 'pre-wrap' }}>{text(lead.message)}</dd>
            <dt>Assigned to</dt>
            <dd>{text(lead.assigned_to)}</dd>
            <dt>Created</dt>
            <dd>{formatDateTime(lead.created_at)}</dd>
            <dt>Updated</dt>
            <dd>{formatDateTime(lead.updated_at)}</dd>
          </dl>

          {detail.chatMessages.length > 0 ? (
            <>
              <h3 className="adm-section-title">Chatbot conversation excerpt</h3>
              <div className="adm-chat-thread" style={{ maxHeight: 220 }}>
                {detail.chatMessages.map((msg) => (
                  <div
                    key={String(msg.id)}
                    className={`adm-bubble ${msg.role === 'user' ? 'adm-bubble-user' : 'adm-bubble-assistant'}`}
                  >
                    {String(msg.content)}
                    <span className="adm-bubble-meta">
                      {msg.role === 'user' ? 'Visitor' : `Assistant${msg.engine ? ` · ${titleCase(msg.engine)}` : ''}`} ·{' '}
                      {formatDateTime(msg.created_at)}
                    </span>
                  </div>
                ))}
              </div>
            </>
          ) : null}

          <h3 className="adm-section-title">Pipeline status</h3>
          {canMutate ? (
            <div className="adm-form-grid">
              <label className="adm-field">
                <span>Status</span>
                <div style={{ display: 'flex', gap: 8 }}>
                  <select className="adm-select" value={editStatus} onChange={(event) => setEditStatus(event.target.value as LeadStatus)}>
                    {LEAD_STATUSES.map((item) => (
                      <option key={item} value={item}>
                        {LEAD_STATUS_LABELS[item]}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="adm-btn adm-btn-sm"
                    disabled={saving || editStatus === lead.status}
                    onClick={() => void patchLead({ status: editStatus }, 'Lead status updated.')}
                  >
                    Update
                  </button>
                </div>
              </label>
              <label className="adm-field">
                <span>Assigned to</span>
                <div style={{ display: 'flex', gap: 8 }}>
                  <select className="adm-select" value={assignedTo} onChange={(event) => setAssignedTo(event.target.value)}>
                    <option value="">Unassigned</option>
                    {detail.assignees.map((person) => (
                      <option key={person.user_id} value={person.user_id}>
                        {person.name} ({person.role})
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="adm-btn adm-btn-sm"
                    disabled={saving}
                    onClick={() => void patchLead({ assignedTo: assignedTo || null }, 'Assignee updated.')}
                  >
                    Assign
                  </button>
                </div>
              </label>
            </div>
          ) : (
            <p className="adm-card-sub" style={{ margin: 0 }}>
              Your role is read-only.
            </p>
          )}

          <h3 className="adm-section-title">Follow-up reminder</h3>
          <div className="adm-form-grid">
            <label className="adm-field">
              <span>Follow-up date</span>
              <input
                className="adm-input"
                type="date"
                value={followDate}
                disabled={!canMutate}
                onChange={(event) => setFollowDate(event.target.value)}
              />
            </label>
            <label className="adm-field">
              <span>Follow-up note</span>
              <input
                className="adm-input"
                type="text"
                value={followNote}
                maxLength={500}
                disabled={!canMutate}
                placeholder="What needs to happen next?"
                onChange={(event) => setFollowNote(event.target.value)}
              />
            </label>
          </div>
          {canMutate ? (
            <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="adm-btn adm-btn-sm"
                disabled={saving}
                onClick={() =>
                  void patchLead(
                    { followUpDate: followDate || null, followUpNote: followNote || null },
                    'Follow-up saved.'
                  )
                }
              >
                Save follow-up
              </button>
              {followDate ? (
                <button
                  type="button"
                  className="adm-btn adm-btn-ghost adm-btn-sm"
                  disabled={saving}
                  onClick={() => {
                    setFollowDate('');
                    setFollowNote('');
                    void patchLead({ followUpDate: null, followUpNote: null }, 'Follow-up cleared.');
                  }}
                >
                  Clear follow-up
                </button>
              ) : null}
            </div>
          ) : null}

          <h3 className="adm-section-title">Private notes</h3>
          {canMutate ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 10 }}>
              <textarea
                className="adm-textarea"
                rows={3}
                value={noteText}
                maxLength={2000}
                onChange={(event) => setNoteText(event.target.value)}
                placeholder="Add a timestamped private note. Customers never see these notes."
              />
              <div>
                <button
                  type="button"
                  className="adm-btn adm-btn-sm"
                  disabled={saving || !noteText.trim()}
                  onClick={() => void patchLead({ note: noteText }, 'Note added.')}
                >
                  Add note
                </button>
              </div>
            </div>
          ) : null}
          {detail.notes.length === 0 ? (
            <p className="adm-card-sub" style={{ margin: 0 }}>
              No notes yet.
            </p>
          ) : (
            detail.notes.map((note) => (
              <div key={String(note.id)} className="adm-note">
                {String(note.body)}
                <span className="adm-note-time">
                  {text(note.author_email)} · {formatDateTime(note.created_at)}
                </span>
              </div>
            ))
          )}

          <h3 className="adm-section-title">Status history</h3>
          {detail.history.length === 0 ? (
            <p className="adm-card-sub" style={{ margin: 0 }}>
              No status changes recorded yet.
            </p>
          ) : (
            <div className="adm-timeline">
              {detail.history.map((item) => (
                <div key={String(item.id)} className="adm-timeline-item">
                  {item.from_status ? `${titleCase(item.from_status)} → ` : 'Created as '}
                  <strong>{titleCase(item.to_status)}</strong>
                  <span>
                    {text(item.changed_by)} · {formatDateTime(item.created_at)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Modal>
      ) : null}
    </>
  );
}
