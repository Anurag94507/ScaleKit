'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import {
  Badge,
  ErrorBanner,
  InfoBanner,
  Loading,
  PageHeader,
  Pagination,
  buildQuery,
  formatDateTime,
  titleCase,
  useAdmin
} from '@/components/admin/ui';

type Delivery = Record<string, unknown>;
type Notification = Record<string, unknown> & { deliveries?: Delivery[] };

function text(value: unknown) {
  return value === null || value === undefined || value === '' ? '—' : String(value);
}

export default function AdminNotificationsPage() {
  const { api, canMutate } = useAdmin();
  const [rows, setRows] = useState<Notification[]>([]);
  const [total, setTotal] = useState(0);
  const [unread, setUnread] = useState(0);
  const [page, setPage] = useState(1);
  const pageSize = 20;
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busyId, setBusyId] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api<{ notifications: Notification[]; total: number; unread: number }>(
        `/api/admin/notifications${buildQuery({ unread: unreadOnly ? '1' : '', page, pageSize })}`
      );
      setRows(data.notifications || []);
      setTotal(data.total || 0);
      setUnread(data.unread || 0);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load notifications.');
    } finally {
      setLoading(false);
    }
  }, [api, unreadOnly, page]);

  useEffect(() => {
    void load();
  }, [load]);

  async function act(action: () => Promise<unknown>, successMessage: string, key = '') {
    setError('');
    setMessage('');
    setBusyId(key || 'action');
    try {
      await action();
      setMessage(successMessage);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Action failed.');
    } finally {
      setBusyId('');
    }
  }

  return (
    <>
      <PageHeader
        title="Notifications"
        subtitle="Internal alerts for new enquiries, qualified chatbot leads and handoff requests, plus the real delivery status of each email."
        actions={
          <>
            <button
              type="button"
              className="adm-btn adm-btn-ghost adm-btn-sm"
              onClick={() => setUnreadOnly((value) => !value)}
            >
              {unreadOnly ? 'Show all' : 'Show unread only'}
            </button>
            {canMutate ? (
              <>
                <button
                  type="button"
                  className="adm-btn adm-btn-ghost adm-btn-sm"
                  disabled={unread === 0 || busyId !== ''}
                  onClick={() =>
                    void act(() => api('/api/admin/notifications', { method: 'PATCH', body: { id: 'all' } }), 'All notifications marked as read.', 'all')
                  }
                >
                  Mark all read
                </button>
                <button
                  type="button"
                  className="adm-btn adm-btn-ghost adm-btn-sm"
                  disabled={busyId !== ''}
                  onClick={() =>
                    void act(() => api('/api/admin/notifications', { method: 'DELETE' }), 'Read notifications cleared.', 'clear')
                  }
                >
                  Clear read
                </button>
              </>
            ) : null}
          </>
        }
      />

      <ErrorBanner message={error} />
      {message ? <InfoBanner tone="ok">{message}</InfoBanner> : null}

      <p className="adm-card-sub" style={{ marginBottom: 12 }}>
        {unread} unread notification{unread === 1 ? '' : 's'}. An email is marked <strong>sent</strong> only when the
        provider accepted it; <strong>skipped</strong> means the email provider is not configured, and{' '}
        <strong>failed</strong> stores the provider error.
      </p>

      {loading && rows.length === 0 ? (
        <Loading />
      ) : rows.length === 0 ? (
        <div className="adm-card">
          <div className="adm-empty">{unreadOnly ? 'No unread notifications.' : 'No notifications yet.'}</div>
        </div>
      ) : (
        <>
          <div className="adm-card">
            {rows.map((item) => (
              <div key={String(item.id)} className="adm-notif-item">
                <div className="adm-notif-body">
                  <div className="adm-notif-title">
                    {!item.read_at ? <Badge value="unread" /> : null}
                    <Badge value={String(item.type)} />
                    <span>{text(item.title)}</span>
                  </div>
                  <p className="adm-notif-text">{text(item.body)}</p>
                  <p className="adm-notif-text">
                    {formatDateTime(item.created_at)} · audience {text(item.audience)}
                    {item.read_at ? ` · read ${formatDateTime(item.read_at)}` : ''}
                  </p>

                  {(item.deliveries || []).map((delivery) => (
                    <div key={String(delivery.id)} className="adm-delivery">
                      <strong>{titleCase(delivery.channel)}</strong> → {text(delivery.recipient)} ·{' '}
                      <Badge value={String(delivery.status)} kind="delivery" /> · attempts {String(delivery.attempts ?? 0)}
                      {delivery.provider ? ` · provider ${String(delivery.provider)}` : ''}
                      {delivery.provider_message_id ? ` · id ${String(delivery.provider_message_id)}` : ''}
                      {delivery.error ? <div style={{ color: '#8a4b00' }}>{String(delivery.error)}</div> : null}
                      {delivery.last_attempt_at ? (
                        <div style={{ color: '#6c6a62' }}>Last attempt {formatDateTime(delivery.last_attempt_at)}</div>
                      ) : null}
                      {canMutate && delivery.status !== 'sent' ? (
                        <div style={{ marginTop: 6 }}>
                          <button
                            type="button"
                            className="adm-btn adm-btn-ghost adm-btn-sm"
                            disabled={busyId !== ''}
                            onClick={() =>
                              void act(
                                () =>
                                  api('/api/admin/notifications', {
                                    method: 'POST',
                                    body: { action: 'retry', deliveryId: delivery.id }
                                  }),
                                'Delivery retry finished. Check the recorded status.',
                                `retry-${String(delivery.id)}`
                              )
                            }
                          >
                            {busyId === `retry-${String(delivery.id)}` ? 'Retrying…' : 'Retry delivery'}
                          </button>
                        </div>
                      ) : null}
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'flex-end' }}>
                  {typeof item.link === 'string' && item.link ? (
                    <Link href={item.link} className="adm-btn adm-btn-ghost adm-btn-sm">
                      Open →
                    </Link>
                  ) : null}
                  {canMutate && !item.read_at ? (
                    <button
                      type="button"
                      className="adm-btn adm-btn-ghost adm-btn-sm"
                      disabled={busyId !== ''}
                      onClick={() =>
                        void act(
                          () => api('/api/admin/notifications', { method: 'PATCH', body: { id: item.id } }),
                          'Marked as read.',
                          `read-${String(item.id)}`
                        )
                      }
                    >
                      Mark read
                    </button>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
          <Pagination page={page} pageSize={pageSize} total={total} onPage={setPage} />
        </>
      )}
    </>
  );
}
