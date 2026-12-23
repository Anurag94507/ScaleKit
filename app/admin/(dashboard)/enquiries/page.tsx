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
  formatDateTime,
  titleCase,
  useAdmin,
  useDebouncedValue,
  useInitialParam
} from '@/components/admin/ui';
import { LEAD_STATUSES, LEAD_STATUS_LABELS } from '@/lib/types';

type Row = Record<string, unknown>;
type Detail = {
  inquiry: Row;
  lead: Row | null;
  leadId: number | null;
  notes: Row[];
  history: Row[];
  deliveries: Row[];
};

const SORTS: { value: string; label: string }[] = [
  { value: 'created_at:desc', label: 'Newest first' },
  { value: 'created_at:asc', label: 'Oldest first' },
  { value: 'name:asc', label: 'Name A–Z' },
  { value: 'service:asc', label: 'Service A–Z' }
];

function text(value: unknown) {
  return value === null || value === undefined || value === '' ? '—' : String(value);
}

function digits(value: unknown) {
  return String(value ?? '').replace(/[^\d]/g, '');
}

export default function AdminEnquiriesPage() {
  const { api, canMutate } = useAdmin();
  const initialSearch = useInitialParam('search');
  const [rows, setRows] = useState<Row[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const pageSize = 20;
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [service, setService] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [sortValue, setSortValue] = useState('created_at:desc');
  const [services, setServices] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const debouncedSearch = useDebouncedValue(search, 320);

  const [detail, setDetail] = useState<Detail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState('');
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (initialSearch) setSearch(initialSearch);
  }, [initialSearch]);

  const [sort, order] = sortValue.split(':');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api<{ inquiries: Row[]; total: number; services: string[] }>(
        `/api/admin/inquiries${buildQuery({
          search: debouncedSearch,
          status,
          service,
          from,
          to,
          sort,
          order,
          page,
          pageSize
        })}`
      );
      setRows(data.inquiries || []);
      setTotal(data.total || 0);
      setServices(data.services || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load enquiries.');
    } finally {
      setLoading(false);
    }
  }, [api, debouncedSearch, status, service, from, to, sort, order, page]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, status, service, from, to, sortValue]);

  const openDetail = useCallback(
    async (id: unknown) => {
      setDetailLoading(true);
      setDetailError('');
      setDetail(null);
      try {
        const data = await api<Detail>(`/api/admin/inquiries?id=${String(id)}`);
        setDetail(data);
      } catch (err) {
        setDetailError(err instanceof Error ? err.message : 'Could not load the enquiry.');
      } finally {
        setDetailLoading(false);
      }
    },
    [api]
  );

  async function handleDelete() {
    if (!detail || deleting) return;
    setDeleting(true);
    setDetailError('');
    try {
      await api('/api/admin/inquiries', {
        method: 'DELETE',
        body: { id: detail.inquiry.id, confirm: deleteConfirm.trim() }
      });
      setDeleteOpen(false);
      setDeleteConfirm('');
      setDetail(null);
      await load();
    } catch (err) {
      setDeleting(false);
      setDetailError(err instanceof Error ? err.message : 'Could not delete customer data.');
    }
  }

  const exportHref = `/api/admin/export${buildQuery({
    resource: 'inquiries',
    search: debouncedSearch,
    status,
    service,
    from,
    to,
    sort,
    order
  })}`;

  const inquiry = detail?.inquiry;
  const lead = detail?.lead;

  return (
    <>
      <PageHeader
        title="Customer enquiries"
        subtitle="Every project brief submitted through the public form. Open a row to see full details, email delivery results and private notes."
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

      <div className="adm-toolbar">
        <input
          className="adm-input adm-search"
          type="search"
          placeholder="Search name, email, company, phone, reference…"
          aria-label="Search enquiries"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <select className="adm-select" aria-label="Filter by status" value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="">Status: All</option>
          {LEAD_STATUSES.map((item) => (
            <option key={item} value={item}>
              {LEAD_STATUS_LABELS[item]}
            </option>
          ))}
        </select>
        <select className="adm-select" aria-label="Filter by service" value={service} onChange={(event) => setService(event.target.value)}>
          <option value="">Service: All</option>
          {services.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
        <input className="adm-input" type="date" aria-label="From date" value={from} onChange={(event) => setFrom(event.target.value)} />
        <input className="adm-input" type="date" aria-label="To date" value={to} onChange={(event) => setTo(event.target.value)} />
        <select className="adm-select" aria-label="Sort enquiries" value={sortValue} onChange={(event) => setSortValue(event.target.value)}>
          {SORTS.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </div>

      {loading && rows.length === 0 ? (
        <Loading />
      ) : rows.length === 0 ? (
        <div className="adm-card">
          <div className="adm-empty">No enquiries match these filters.</div>
        </div>
      ) : (
        <>
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Customer</th>
                  <th>Service</th>
                  <th>Budget</th>
                  <th>Status</th>
                  <th>Received</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr
                    key={String(row.id)}
                    className="is-clickable"
                    onClick={() => void openDetail(row.id)}
                    tabIndex={0}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') void openDetail(row.id);
                    }}
                  >
                    <td>
                      <span className="adm-code-inline">{text(row.reference)}</span>
                    </td>
                    <td>
                      <div className="adm-cell-main">{text(row.name)}</div>
                      <div className="adm-cell-sub">{text(row.email)}</div>
                      {row.company ? <div className="adm-cell-sub">{text(row.company)}</div> : null}
                    </td>
                    <td>{text(row.service)}</td>
                    <td>{text(row.budget)}</td>
                    <td>
                      <Badge value={String(row.lead_status || row.status || 'new')} kind="status" />
                    </td>
                    <td>{formatDateTime(row.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} pageSize={pageSize} total={total} onPage={setPage} />
        </>
      )}

      {detailLoading ? (
        <Modal title="Loading enquiry…" onClose={() => setDetailLoading(false)} wide>
          <Loading />
        </Modal>
      ) : null}

      {detail && inquiry ? (
        <Modal
          title={text(inquiry.name)}
          subtitle={`${text(inquiry.reference)} · received ${formatDateTime(inquiry.created_at)}`}
          onClose={() => {
            setDetail(null);
            setDeleteOpen(false);
          }}
          wide
        >
          <ErrorBanner message={detailError} />

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 12 }}>
            <Badge value={String(lead?.status || inquiry.status || 'new')} kind="status" />
            <Badge value={String(inquiry.source || 'website')} />
          </div>

          <div className="adm-contact-actions">
            <a className="adm-btn adm-btn-cobalt adm-btn-sm" href={`mailto:${String(inquiry.email)}`}>
              ✉ Email customer
            </a>
            {digits(inquiry.phone) ? (
              <a
                className="adm-btn adm-btn-ghost adm-btn-sm"
                href={`https://wa.me/${digits(inquiry.phone)}?text=${encodeURIComponent(
                  `Hi ${String(inquiry.name)}, this is Scalekit about your brief ${String(inquiry.reference)}.`
                )}`}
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
            {detail.leadId ? (
              <Link href={`/admin/leads?lead=${detail.leadId}`} className="adm-btn adm-btn-ghost adm-btn-sm">
                Open lead →
              </Link>
            ) : null}
          </div>

          <h3 className="adm-section-title">Brief details</h3>
          <dl className="adm-kv">
            <dt>Email</dt>
            <dd>{text(inquiry.email)}</dd>
            <dt>Phone / WhatsApp</dt>
            <dd>{text(inquiry.phone)}</dd>
            <dt>Company</dt>
            <dd>{text(inquiry.company)}</dd>
            <dt>Service</dt>
            <dd>{text(inquiry.service)}</dd>
            <dt>Budget</dt>
            <dd>{text(inquiry.budget)}</dd>
            <dt>Timeline</dt>
            <dd>{text(inquiry.timeline)}</dd>
            <dt>Message</dt>
            <dd style={{ whiteSpace: 'pre-wrap' }}>{text(inquiry.message)}</dd>
          </dl>

          <h3 className="adm-section-title">Email notifications</h3>
          {detail.deliveries.length === 0 ? (
            <p className="adm-card-sub" style={{ margin: 0 }}>
              No notification deliveries recorded for this enquiry.
            </p>
          ) : (
            detail.deliveries.map((delivery) => (
              <div key={String(delivery.id)} className="adm-delivery">
                <strong>{titleCase(delivery.channel)}</strong> to {text(delivery.recipient)} ·{' '}
                <Badge value={String(delivery.status)} kind="delivery" /> · attempts {String(delivery.attempts ?? 0)}
                {delivery.provider ? (
                  <span>
                    {' '}
                    · provider {String(delivery.provider)}
                    {delivery.provider_message_id ? ` (${String(delivery.provider_message_id)})` : ''}
                  </span>
                ) : null}
                {delivery.error ? <div style={{ color: '#8a4b00' }}>{String(delivery.error)}</div> : null}
                {delivery.last_attempt_at ? (
                  <div style={{ color: '#6c6a62' }}>Last attempt {formatDateTime(delivery.last_attempt_at)}</div>
                ) : null}
              </div>
            ))
          )}
          <p className="adm-field-help" style={{ marginTop: 8 }}>
            An email is only marked <strong>sent</strong> after the provider accepted it. Failed or skipped deliveries are
            shown honestly and never hide a saved enquiry.
          </p>

          {lead ? (
            <>
              <h3 className="adm-section-title">Private notes</h3>
              {detail.notes.length === 0 ? (
                <p className="adm-card-sub" style={{ margin: 0 }}>
                  No notes yet. Add notes from the linked lead.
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

              <h3 className="adm-section-title">Lead status history</h3>
              {detail.history.length === 0 ? (
                <p className="adm-card-sub" style={{ margin: 0 }}>
                  No status changes recorded yet.
                </p>
              ) : (
                <div className="adm-timeline">
                  {detail.history.map((item) => (
                    <div key={String(item.id)} className="adm-timeline-item">
                      {titleCase(item.from_status || 'new')} → <strong>{titleCase(item.to_status)}</strong>
                      <span>
                        {text(item.changed_by)} · {formatDateTime(item.created_at)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : null}

          <h3 className="adm-section-title">Privacy and deletion</h3>
          {canMutate ? (
            <div>
              <p className="adm-card-sub">
                Permanently delete this customer&apos;s enquiries, leads, private notes, linked chatbot conversations and
                consultations. This cannot be undone.
              </p>
              <button type="button" className="adm-btn adm-btn-danger adm-btn-sm" onClick={() => setDeleteOpen(true)}>
                Delete customer data…
              </button>
            </div>
          ) : (
            <p className="adm-card-sub" style={{ margin: 0 }}>
              Your role cannot delete customer data.
            </p>
          )}
        </Modal>
      ) : null}

      {deleteOpen && detail?.inquiry ? (
        <Modal
          title="Delete customer data?"
          subtitle={`Customer: ${String(detail.inquiry.email)}`}
          onClose={() => setDeleteOpen(false)}
        >
          <ErrorBanner message={detailError} />
          <InfoBanner tone="warn">
            This removes all records for this customer email. It cannot be undone.
          </InfoBanner>
          <label className="adm-field">
            <span>Type DELETE to confirm</span>
            <input
              className="adm-input"
              value={deleteConfirm}
              onChange={(event) => setDeleteConfirm(event.target.value)}
              placeholder="DELETE"
              autoComplete="off"
            />
          </label>
          <div className="adm-modal-actions">
            <button type="button" className="adm-btn adm-btn-ghost" onClick={() => setDeleteOpen(false)}>
              Cancel
            </button>
            <button
              type="button"
              className="adm-btn adm-btn-danger"
              disabled={deleting || deleteConfirm.trim() !== 'DELETE'}
              onClick={() => void handleDelete()}
            >
              {deleting ? 'Deleting…' : 'Delete customer data'}
            </button>
          </div>
        </Modal>
      ) : null}
    </>
  );
}
