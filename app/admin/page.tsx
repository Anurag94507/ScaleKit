'use client';

import { useEffect, useState } from 'react';

type Lead = {
  id: number;
  inquiry_id: number;
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  service: string;
  budget: string;
  timeline: string;
  message: string;
  reference: string;
  status: string;
  notes: string | null;
  assigned_to: string | null;
  created_at: string;
};

type Stats = {
  totalInquiries: number;
  totalLeads: number;
  newLeads: number;
  wonLeads: number;
};

const STATUSES = ['new', 'contacted', 'qualified', 'proposal', 'won', 'lost'];

export default function AdminPage() {
  const [authed, setAuthed] = useState(false);
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [leads, setLeads] = useState<Lead[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    checkAuth();
  }, []);

  async function checkAuth() {
    try {
      const res = await fetch('/api/admin/leads');
      if (res.ok) {
        const data = await res.json();
        setLeads(data.leads || []);
        setStats(data.stats || null);
        setAuthed(true);
      }
    } catch {
      // Not authed
    }
    setChecking(false);
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoggingIn(true);
    setLoginError('');

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      if (res.ok) {
        setAuthed(true);
        await fetchLeads();
      } else {
        const data = await res.json();
        setLoginError(data.error || 'Login failed.');
      }
    } catch {
      setLoginError('Network error. Please try again.');
    }
    setLoggingIn(false);
  }

  async function handleLogout() {
    await fetch('/api/admin/logout', { method: 'POST' });
    setAuthed(false);
    setLeads([]);
    setStats(null);
  }

  async function fetchLeads() {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/leads');
      if (res.ok) {
        const data = await res.json();
        setLeads(data.leads || []);
        setStats(data.stats || null);
      }
    } catch {
      // ignore
    }
    setLoading(false);
  }

  async function updateLead(leadId: number, updates: Record<string, unknown>) {
    try {
      const res = await fetch('/api/admin/leads', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ leadId, ...updates })
      });
      if (res.ok) {
        await fetchLeads();
        if (selectedLead && selectedLead.id === leadId) {
          setSelectedLead({ ...selectedLead, ...updates } as Lead);
        }
      }
    } catch {
      // ignore
    }
  }

  if (checking) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
        <p>Loading...</p>
      </div>
    );
  }

  if (!authed) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', padding: '20px' }}>
        <form onSubmit={handleLogin} style={{ width: '100%', maxWidth: '400px', padding: '40px', background: '#fff', borderRadius: '12px', boxShadow: '0 4px 24px rgba(0,0,0,0.08)' }}>
          <h1 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '8px' }}>Scalekit Admin</h1>
          <p style={{ color: '#6c6a62', fontSize: '14px', marginBottom: '24px' }}>Sign in to manage leads and inquiries.</p>

          {loginError && (
            <div style={{ padding: '10px 14px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', color: '#dc2626', fontSize: '14px', marginBottom: '16px' }}>
              {loginError}
            </div>
          )}

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#6c6a62' }}>
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={{ width: '100%', padding: '12px 14px', border: '1px solid #e9e6de', borderRadius: '8px', fontSize: '16px' }}
            />
          </div>

          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#6c6a62' }}>
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={{ width: '100%', padding: '12px 14px', border: '1px solid #e9e6de', borderRadius: '8px', fontSize: '16px' }}
            />
          </div>

          <button
            type="submit"
            disabled={loggingIn}
            style={{ width: '100%', padding: '14px', background: '#151513', color: '#F7F6F2', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: 600, cursor: loggingIn ? 'not-allowed' : 'pointer', opacity: loggingIn ? 0.7 : 1 }}
          >
            {loggingIn ? 'Signing in...' : 'Sign in'}
          </button>

          {!process.env.NEXT_PUBLIC_SITE_URL && (
            <p style={{ marginTop: '16px', fontSize: '12px', color: '#6c6a62', textAlign: 'center' }}>
              Set ADMIN_EMAIL and ADMIN_PASSWORD in .env to enable login.
            </p>
          )}
        </form>
      </div>
    );
  }

  const filteredLeads = filterStatus === 'all' ? leads : leads.filter((l) => l.status === filterStatus);

  return (
    <div style={{ padding: '24px', maxWidth: '1400px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px', paddingBottom: '16px', borderBottom: '1px solid #e9e6de' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 700 }}>Scalekit Admin</h1>
          <p style={{ color: '#6c6a62', fontSize: '14px' }}>Lead and inquiry management</p>
        </div>
        <button onClick={handleLogout} style={{ padding: '10px 20px', background: 'transparent', border: '1px solid #e9e6de', borderRadius: '8px', fontSize: '14px', cursor: 'pointer' }}>
          Sign out
        </button>
      </div>

      {/* Stats */}
      {stats && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '32px' }}>
          {[
            { label: 'Total Inquiries', value: stats.totalInquiries },
            { label: 'Total Leads', value: stats.totalLeads },
            { label: 'New Leads', value: stats.newLeads },
            { label: 'Won', value: stats.wonLeads }
          ].map((stat) => (
            <div key={stat.label} style={{ padding: '20px', background: '#fff', borderRadius: '12px', border: '1px solid #e9e6de' }}>
              <p style={{ fontSize: '12px', color: '#6c6a62', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>{stat.label}</p>
              <p style={{ fontSize: '32px', fontWeight: 700 }}>{stat.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Filter */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', flexWrap: 'wrap' }}>
        <button
          onClick={() => setFilterStatus('all')}
          style={{ padding: '8px 16px', background: filterStatus === 'all' ? '#151513' : 'transparent', color: filterStatus === 'all' ? '#F7F6F2' : '#151513', border: '1px solid #e9e6de', borderRadius: '100px', fontSize: '13px', cursor: 'pointer' }}
        >
          All ({leads.length})
        </button>
        {STATUSES.map((status) => (
          <button
            key={status}
            onClick={() => setFilterStatus(status)}
            style={{ padding: '8px 16px', background: filterStatus === status ? '#151513' : 'transparent', color: filterStatus === status ? '#F7F6F2' : '#151513', border: '1px solid #e9e6de', borderRadius: '100px', fontSize: '13px', cursor: 'pointer', textTransform: 'capitalize' }}
          >
            {status} ({leads.filter((l) => l.status === status).length})
          </button>
        ))}
        <button onClick={fetchLeads} style={{ padding: '8px 16px', background: 'transparent', border: '1px solid #e9e6de', borderRadius: '100px', fontSize: '13px', cursor: 'pointer', marginLeft: 'auto' }}>
          Refresh
        </button>
      </div>

      {/* Leads table */}
      {loading ? (
        <p>Loading leads...</p>
      ) : filteredLeads.length === 0 ? (
        <div style={{ padding: '40px', textAlign: 'center', color: '#6c6a62' }}>
          <p>No leads found. Inquiries will appear here once submitted.</p>
        </div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', background: '#fff', borderRadius: '12px', overflow: 'hidden' }}>
            <thead>
              <tr style={{ background: '#f7f6f2', borderBottom: '1px solid #e9e6de' }}>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#6c6a62' }}>Name</th>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#6c6a62' }}>Service</th>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#6c6a62' }}>Budget</th>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#6c6a62' }}>Status</th>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#6c6a62' }}>Date</th>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#6c6a62' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredLeads.map((lead) => (
                <tr key={lead.id} style={{ borderBottom: '1px solid #e9e6de', cursor: 'pointer' }} onClick={() => setSelectedLead(lead)}>
                  <td style={{ padding: '12px 16px', fontSize: '14px' }}>
                    <div style={{ fontWeight: 600 }}>{lead.name}</div>
                    <div style={{ fontSize: '12px', color: '#6c6a62' }}>{lead.email}</div>
                  </td>
                  <td style={{ padding: '12px 16px', fontSize: '13px' }}>{lead.service}</td>
                  <td style={{ padding: '12px 16px', fontSize: '13px' }}>{lead.budget}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{
                      padding: '4px 10px',
                      borderRadius: '100px',
                      fontSize: '11px',
                      fontWeight: 600,
                      textTransform: 'capitalize',
                      background: lead.status === 'won' ? '#dcfce7' : lead.status === 'lost' ? '#fef2f2' : lead.status === 'new' ? '#e8eaff' : '#f7f6f2',
                      color: lead.status === 'won' ? '#16a34a' : lead.status === 'lost' ? '#dc2626' : lead.status === 'new' ? '#2444ed' : '#151513'
                    }}>
                      {lead.status}
                    </span>
                  </td>
                  <td style={{ padding: '12px 16px', fontSize: '12px', color: '#6c6a62' }}>
                    {new Date(lead.created_at).toLocaleDateString()}
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <select
                      value={lead.status}
                      onChange={(e) => {
                        e.stopPropagation();
                        updateLead(lead.id, { status: e.target.value });
                      }}
                      onClick={(e) => e.stopPropagation()}
                      style={{ padding: '6px 10px', border: '1px solid #e9e6de', borderRadius: '6px', fontSize: '12px', cursor: 'pointer' }}
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Lead detail modal */}
      {selectedLead && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '20px' }} onClick={() => setSelectedLead(null)}>
          <div style={{ background: '#fff', borderRadius: '16px', padding: '32px', maxWidth: '600px', width: '100%', maxHeight: '80vh', overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
              <div>
                <h2 style={{ fontSize: '24px', fontWeight: 700 }}>{selectedLead.name}</h2>
                <p style={{ color: '#6c6a62', fontSize: '14px' }}>{selectedLead.reference}</p>
              </div>
              <button onClick={() => setSelectedLead(null)} style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer', color: '#6c6a62' }}>&times;</button>
            </div>

            <div style={{ display: 'grid', gap: '12px', fontSize: '14px' }}>
              <div><strong>Email:</strong> {selectedLead.email}</div>
              {selectedLead.phone && <div><strong>Phone:</strong> {selectedLead.phone}</div>}
              {selectedLead.company && <div><strong>Company:</strong> {selectedLead.company}</div>}
              <div><strong>Service:</strong> {selectedLead.service}</div>
              <div><strong>Budget:</strong> {selectedLead.budget}</div>
              <div><strong>Timeline:</strong> {selectedLead.timeline}</div>
              <div><strong>Message:</strong> {selectedLead.message}</div>
              <div><strong>Date:</strong> {new Date(selectedLead.created_at).toLocaleString()}</div>
            </div>

            <div style={{ marginTop: '24px' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#6c6a62' }}>Notes</label>
              <textarea
                defaultValue={selectedLead.notes || ''}
                onBlur={(e) => updateLead(selectedLead.id, { notes: e.target.value })}
                style={{ width: '100%', padding: '12px', border: '1px solid #e9e6de', borderRadius: '8px', fontSize: '14px', minHeight: '80px', resize: 'vertical' }}
                placeholder="Add notes about this lead..."
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}