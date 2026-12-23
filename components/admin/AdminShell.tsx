'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  AdminContext,
  roleCanMutate,
  type AdminUserInfo
} from './ui';

type NavItem = { href: string; label: string; icon: string };
type NavGroup = { label: string; items: NavItem[] };

const NAV: NavGroup[] = [
  {
    label: 'Overview',
    items: [{ href: '/admin', label: 'Overview', icon: '◫' }]
  },
  {
    label: 'Pipeline',
    items: [
      { href: '/admin/enquiries', label: 'Customer enquiries', icon: '✉' },
      { href: '/admin/leads', label: 'Leads pipeline', icon: '◈' },
      { href: '/admin/chat', label: 'Chatbot conversations', icon: '✦' },
      { href: '/admin/consultations', label: 'Consultations', icon: '◷' }
    ]
  },
  {
    label: 'Clients & work',
    items: [
      { href: '/admin/clients', label: 'Clients', icon: '◎' },
      { href: '/admin/projects', label: 'Projects', icon: '▤' },
      { href: '/admin/portfolio', label: 'Portfolio management', icon: '▦' }
    ]
  },
  {
    label: 'Growth',
    items: [
      { href: '/admin/notifications', label: 'Notifications', icon: '◉' },
      { href: '/admin/knowledge', label: 'Chatbot knowledge base', icon: '❖' },
      { href: '/admin/services', label: 'Services', icon: '◇' }
    ]
  },
  {
    label: 'System',
    items: [{ href: '/admin/settings', label: 'Settings', icon: '⚙' }]
  }
];

export default function AdminShell({
  admin,
  csrfToken,
  children
}: {
  admin: AdminUserInfo;
  csrfToken: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const canMutate = roleCanMutate(admin.role);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const api = useCallback(
    async <T,>(
      path: string,
      init: { method?: string; body?: unknown; signal?: AbortSignal } = {}
    ): Promise<T> => {
      const method = init.method || 'GET';
      const headers: Record<string, string> = {};
      if (method !== 'GET') {
        headers['Content-Type'] = 'application/json';
        headers['x-csrf-token'] = csrfToken;
      }
      const response = await fetch(path, {
        method,
        headers,
        body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
        signal: init.signal,
        cache: 'no-store',
        credentials: 'same-origin'
      });
      const data = (await response.json().catch(() => ({}))) as Record<string, unknown>;
      if (response.status === 401) {
        window.location.href = '/admin/login';
        throw new Error('Session expired. Please sign in again.');
      }
      if (!response.ok) {
        throw new Error(typeof data.error === 'string' ? data.error : `Request failed (${response.status}).`);
      }
      return data as T;
    },
    [csrfToken]
  );

  const value = useMemo(
    () => ({ admin, csrfToken, canMutate, api }),
    [admin, csrfToken, canMutate, api]
  );

  async function handleLogout() {
    try {
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-csrf-token': csrfToken },
        body: '{}',
        credentials: 'same-origin'
      });
    } finally {
      window.location.href = '/admin/login';
    }
  }

  const initials = (admin.name || admin.email)
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

  return (
    <AdminContext.Provider value={value}>
      <div className="adm-shell">
        <aside className={`adm-sidebar ${menuOpen ? 'is-open' : ''}`} aria-label="Admin navigation">
          <div className="adm-brand">
            <span className="adm-brand-mark" aria-hidden="true">
              s
            </span>
            <div>
              <strong>Scalekit</strong>
              <span>Studio admin</span>
            </div>
          </div>
          <nav className="adm-nav">
            {NAV.map((group) => (
              <div className="adm-nav-group" key={group.label}>
                <span className="adm-nav-label">{group.label}</span>
                {group.items.map((item) => {
                  const active =
                    item.href === '/admin' ? pathname === '/admin' : pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={active ? 'is-active' : ''}
                      aria-current={active ? 'page' : undefined}
                    >
                      <span className="adm-nav-icon" aria-hidden="true">
                        {item.icon}
                      </span>
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            ))}
          </nav>
          <div className="adm-sidebar-foot">
            {canMutate ? 'Full access' : 'Read-only access'} · {admin.role}
            <br />
            All actions are audit logged.
          </div>
        </aside>

        {menuOpen ? (
          <button
            type="button"
            className="adm-sidebar-scrim"
            aria-label="Close navigation"
            onClick={() => setMenuOpen(false)}
          />
        ) : null}

        <div className="adm-main">
          <header className="adm-topbar">
            <button
              type="button"
              className="adm-menu-btn"
              aria-label="Open navigation"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((open) => !open)}
            >
              ☰
            </button>
            <div className="adm-topbar-right">
              <Link href="/" className="adm-toplink" target="_blank" rel="noopener noreferrer">
                View site ↗
              </Link>
              <div className="adm-user">
                <span className="adm-user-avatar" aria-hidden="true">
                  {initials || 'S'}
                </span>
                <div>
                  <strong>{admin.name}</strong>
                  <span>
                    {admin.email} · {admin.role}
                  </span>
                </div>
              </div>
              <button type="button" className="adm-btn adm-btn-ghost adm-btn-sm" onClick={handleLogout}>
                Sign out
              </button>
            </div>
          </header>
          <main className="adm-content">{children}</main>
        </div>
      </div>
    </AdminContext.Provider>
  );
}
