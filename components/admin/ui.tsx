'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

export type AdminUserInfo = {
  id: string;
  userId: string;
  email: string;
  name: string;
  role: 'owner' | 'admin' | 'staff';
};

export type AdminContextValue = {
  admin: AdminUserInfo;
  csrfToken: string;
  canMutate: boolean;
  api: <T>(
    path: string,
    init?: { method?: string; body?: unknown; signal?: AbortSignal }
  ) => Promise<T>;
};

export const AdminContext = createContext<AdminContextValue | null>(null);

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error('Admin context is not available.');
  return ctx;
}

export function roleCanMutate(role: string) {
  return role === 'owner' || role === 'admin';
}

export function formatDate(value: unknown) {
  if (!value) return '—';
  const date = value instanceof Date ? value : new Date(String(value));
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function formatDateTime(value: unknown) {
  if (!value) return '—';
  const date = value instanceof Date ? value : new Date(String(value));
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export function titleCase(value: unknown) {
  return String(value ?? '')
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export function buildQuery(params: Record<string, string | number | boolean | undefined | null>) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '' || value === false) continue;
    search.set(key, value === true ? '1' : String(value));
  }
  const query = search.toString();
  return query ? `?${query}` : '';
}

export function useDebouncedValue<T>(value: T, delay = 320) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

/** Read a query-string value on mount without breaking static rendering. */
export function useInitialParam(name: string) {
  const [value, setValue] = useState('');
  useEffect(() => {
    const param = new URLSearchParams(window.location.search).get(name);
    if (param) setValue(param);
  }, [name]);
  return value;
}

export function PageHeader({
  title,
  subtitle,
  actions
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="adm-pagehead">
      <div>
        <h1>{title}</h1>
        {subtitle ? <p>{subtitle}</p> : null}
      </div>
      {actions ? <div className="adm-pagehead-actions">{actions}</div> : null}
    </div>
  );
}

export function ErrorBanner({ message }: { message?: string | null }) {
  if (!message) return null;
  return (
    <div className="adm-banner adm-banner-error" role="alert">
      {message}
    </div>
  );
}

export function InfoBanner({
  children,
  tone = 'info'
}: {
  children: ReactNode;
  tone?: 'info' | 'warn' | 'ok' | 'error';
}) {
  return <div className={`adm-banner adm-banner-${tone}`}>{children}</div>;
}

export function Loading({ label = 'Loading…' }: { label?: string }) {
  return <div className="adm-empty">{label}</div>;
}

export function Badge({ value, kind }: { value: string; kind?: 'status' | 'delivery' | 'engine' }) {
  const normalized = String(value || '').toLowerCase().replace(/\s+/g, '_');
  const label =
    kind === 'status'
      ? titleCase(normalized)
      : normalized === 'llm'
        ? 'LLM'
        : titleCase(normalized);
  return <span className={`adm-badge adm-badge-${normalized}`}>{label}</span>;
}

export function Pagination({
  page,
  pageSize,
  total,
  onPage
}: {
  page: number;
  pageSize: number;
  total: number;
  onPage: (page: number) => void;
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);
  return (
    <div className="adm-pagination">
      <span>
        {total === 0 ? 'No records' : `Showing ${from}–${to} of ${total}`}
      </span>
      <div className="adm-pagination-controls">
        <button
          type="button"
          className="adm-btn adm-btn-ghost adm-btn-sm"
          disabled={page <= 1}
          onClick={() => onPage(page - 1)}
        >
          ← Prev
        </button>
        <span>
          Page {page} / {pages}
        </span>
        <button
          type="button"
          className="adm-btn adm-btn-ghost adm-btn-sm"
          disabled={page >= pages}
          onClick={() => onPage(page + 1)}
        >
          Next →
        </button>
      </div>
    </div>
  );
}

export function Modal({
  title,
  subtitle,
  onClose,
  children,
  wide
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
}) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="adm-modal-overlay"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className={`adm-modal ${wide ? 'adm-modal-wide' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="adm-modal-head">
          <div>
            <h2>{title}</h2>
            {subtitle ? <p>{subtitle}</p> : null}
          </div>
          <button type="button" className="adm-modal-close" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
