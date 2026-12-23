'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import {
  Badge,
  ErrorBanner,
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
import { CHAT_SESSION_STATUSES } from '@/lib/types';

type Row = Record<string, unknown>;
type Detail = {
  session: Row;
  messages: Row[];
  lead: Row | null;
};

function text(value: unknown) {
  return value === null || value === undefined || value === '' ? '—' : String(value);
}

export default function AdminChatPage() {
  const { api, canMutate } = useAdmin();
  const initialSession = useInitialParam('session');
  const [sessions, setSessions] = useState<Row[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const pageSize = 20;
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [statusCounts, setStatusCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const debouncedSearch = useDebouncedValue(search, 320);

  const [selectedId, setSelectedId] = useState('');
  const [detail, setDetail] = useState<Detail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState('');
  const [nextStatus, setNextStatus] = useState('open');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api<{
        sessions: Row[];
        total: number;
        statusCounts: Record<string, number>;
      }>(
        `/api/admin/chat${buildQuery({ search: debouncedSearch, status, page, pageSize })}`
      );
      setSessions(data.sessions || []);
      setTotal(data.total || 0);
      setStatusCounts(data.statusCounts || {});
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load conversations.');
    } finally {
      setLoading(false);
    }
  }, [api, debouncedSearch, status, page, pageSize]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, status]);

  const openSession = useCallback(
    async (sessionId: string) => {
      if (!sessionId) return;
      setSelectedId(sessionId);
      setDetailLoading(true);
      setDetailError('');
      setMessage('');
      try {
        const data = await api<Detail>(`/api/admin/chat?sessionId=${encodeURIComponent(sessionId)}`);
        setDetail(data);
        setNextStatus(String(data.session.status || 'open'));
      } catch (err) {
        setDetail(null);
        setDetailError(err instanceof Error ? err.message : 'Could not load the conversation.');
      } finally {
        setDetailLoading(false);
      }
    },
    [api]
  );

  useEffect(() => {
    if (initialSession) void openSession(initialSession);
  }, [initialSession, openSession]);

  async function saveStatus() {
    if (!detail || saving) return;
    setSaving(true);
    setDetailError('');
    setMessage('');
    try {
      await api('/api/admin/chat', {
        method: 'PATCH',
        body: { sessionId: String(detail.session.id), status: nextStatus }
      });
      setMessage('Conversation status updated.');
      await Promise.all([openSession(String(detail.session.id)), load()]);
    } catch (err) {
      setDetailError(err instanceof Error ? err.message : 'Could not update the conversation.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!detail || deleting) return;
    setDeleting(true);
    setDetailError('');
    try {
      await api('/api/admin/chat', {
        method: 'DELETE',
        body: { sessionId: String(detail.session.id) }
      });
      setDeleteOpen(false);
      setDetail(null);
      setSelectedId('');
      await load();
    } catch (err) {
      setDetailError(err instanceof Error ? err.message : 'Could not delete the conversation.');
    } finally {
      setDeleting(false);
    }
  }

  const session = detail?.session;

  return (
    <>
      <PageHeader
        title="Chatbot conversations"
        subtitle="Stored sessions from the Scalekit Assistant. Each session is isolated by its session ID. Engine badges show whether a reply came from a real LLM or the local fallback."
        actions={
          <button type="button" className="adm-btn adm-btn-ghost adm-btn-sm" onClick={() => void load()} disabled={loading}>
            Refresh
          </button>
        }
      />

      <ErrorBanner message={error} />

      <div className="adm-toolbar">
        <input
          className="adm-input adm-search"
          type="search"
          placeholder="Search session ID, lead name, email or message text…"
          aria-label="Search conversations"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <button
          type="button"
          className="adm-btn adm-btn-sm"
          style={status === '' ? undefined : { background: '#fff', color: '#151513', borderColor: '#e9e6de' }}
          onClick={() => setStatus('')}
        >
          All ({sessions.length ? Object.values(statusCounts).reduce((a, b) => a + b, 0) : 0})
        </button>
        {CHAT_SESSION_STATUSES.map((item) => (
          <button
            key={item}
            type="button"
            className="adm-btn adm-btn-sm"
            style={status === item ? undefined : { background: '#fff', color: '#151513', borderColor: '#e9e6de' }}
            onClick={() => setStatus(item)}
          >
            {titleCase(item)} ({statusCounts[item] ?? 0})
          </button>
        ))}
      </div>

      {loading && sessions.length === 0 ? (
        <Loading />
      ) : (
        <>
          <Pagination page={page} pageSize={pageSize} total={total} onPage={setPage} />
          <div className="adm-chat-layout" style={{ marginTop: 12 }}>
            <div className="adm-chat-list">
              {sessions.length === 0 ? (
                <div className="adm-card">
                  <div className="adm-empty">No conversations match these filters.</div>
                </div>
              ) : (
                sessions.map((item) => (
                  <button
                    key={String(item.id)}
                    type="button"
                    className={`adm-chat-item ${selectedId === String(item.id) ? 'is-active' : ''}`}
                    onClick={() => void openSession(String(item.id))}
                  >
                    <div className="adm-chat-item-top">
                      <strong style={{ fontSize: 12.5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {text(item.lead_name || item.lead_email || `Session ${String(item.id).slice(0, 8)}`)}
                      </strong>
                      <Badge value={String(item.status)} />
                    </div>
                    <span className="adm-cell-sub">
                      {String(item.id).slice(0, 16)}… · {String(item.lang)} · {String(item.message_count ?? 0)} messages ·{' '}
                      {String(item.last_engine || '—')}
                    </span>
                    <span className="adm-chat-item-snippet">{text(item.last_message)}</span>
                    <span className="adm-cell-sub">
                      {formatDateTime(item.last_message_at || item.last_seen)}
                    </span>
                  </button>
                ))
              )}
            </div>

            <div className="adm-card">
              {detailLoading ? (
                <Loading label="Loading conversation…" />
              ) : !detail || !session ? (
                <div className="adm-empty">
                  Select a conversation to read the messages, check the engine used and update its status.
                  {detailError ? <ErrorBanner message={detailError} /> : null}
                </div>
              ) : (
                <>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', alignItems: 'flex-start' }}>
                    <div style={{ minWidth: 0 }}>
                      <h2 style={{ wordBreak: 'break-all' }}>Session {String(session.id).slice(0, 18)}…</h2>
                      <p className="adm-card-sub" style={{ marginBottom: 8 }}>
                        Full ID: <span className="adm-code-inline">{String(session.id)}</span> · Language {String(session.lang)} ·
                        Started {formatDateTime(session.created_at)} · Last seen {formatDateTime(session.last_seen)}
                      </p>
                    </div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <Badge value={String(session.status)} />
                      <Badge value={String(session.last_intent || 'no intent')} />
                    </div>
                  </div>

                  <ErrorBanner message={detailError} />
                  {message ? <div className="adm-banner adm-banner-ok">{message}</div> : null}

                  {detail.lead ? (
                    <div className="adm-note" style={{ marginBottom: 10 }}>
                      <strong>Captured lead:</strong> {text(detail.lead.name || detail.lead.email || detail.lead.phone)} ·{' '}
                      <Badge value={String(detail.lead.status)} kind="status" />{' '}
                      <Link href={`/admin/leads?lead=${String(detail.lead.id)}`} className="adm-link">
                        Open lead →
                      </Link>
                      <span className="adm-note-time">
                        {text(detail.lead.email)} {detail.lead.phone ? `· ${String(detail.lead.phone)}` : ''} ·{' '}
                        {text(detail.lead.service)}
                      </span>
                    </div>
                  ) : null}

                  {canMutate ? (
                    <div className="adm-toolbar" style={{ marginBottom: 12 }}>
                      <select
                        className="adm-select"
                        aria-label="Conversation status"
                        value={nextStatus}
                        onChange={(event) => setNextStatus(event.target.value)}
                        style={{ minWidth: 150 }}
                      >
                        {CHAT_SESSION_STATUSES.map((item) => (
                          <option key={item} value={item}>
                            {titleCase(item)}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        className="adm-btn adm-btn-sm"
                        onClick={() => void saveStatus()}
                        disabled={saving || nextStatus === String(session.status)}
                      >
                        {saving ? 'Saving…' : 'Update status'}
                      </button>
                      <button type="button" className="adm-btn adm-btn-danger adm-btn-sm" onClick={() => setDeleteOpen(true)}>
                        Delete conversation
                      </button>
                    </div>
                  ) : null}

                  <div className="adm-chat-thread">
                    {detail.messages.map((msg) => (
                      <div
                        key={String(msg.id)}
                        className={`adm-bubble ${msg.role === 'user' ? 'adm-bubble-user' : 'adm-bubble-assistant'}`}
                      >
                        {String(msg.content)}
                        <span className="adm-bubble-meta">
                          {msg.role === 'user'
                            ? 'Visitor'
                            : `Assistant · ${msg.engine === 'llm' ? `LLM (${String(msg.provider || 'provider')}${msg.provider_model ? ` / ${String(msg.provider_model)}` : ''})` : 'Local fallback / handoff'}`}
                          {msg.intent ? ` · intent ${String(msg.intent)}` : ''} · {formatDateTime(msg.created_at)}
                        </span>
                        {msg.role === 'assistant' && msg.fallback_reason ? (
                          <span className="adm-bubble-meta">Fallback reason: {String(msg.fallback_reason)}</span>
                        ) : null}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
          {total > pageSize ? <Pagination page={page} pageSize={pageSize} total={total} onPage={setPage} /> : null}
        </>
      )}

      {deleteOpen && detail ? (
        <Modal title="Delete conversation?" subtitle={String(detail.session.id)} onClose={() => setDeleteOpen(false)}>
          <p style={{ margin: '0 0 8px', lineHeight: 1.55 }}>
            This deletes the chat session and all its messages. A lead captured from this session is kept in the leads
            pipeline.
          </p>
          <div className="adm-modal-actions">
            <button type="button" className="adm-btn adm-btn-ghost" onClick={() => setDeleteOpen(false)}>
              Cancel
            </button>
            <button type="button" className="adm-btn adm-btn-danger" disabled={deleting} onClick={() => void handleDelete()}>
              {deleting ? 'Deleting…' : 'Delete conversation'}
            </button>
          </div>
        </Modal>
      ) : null}
    </>
  );
}
