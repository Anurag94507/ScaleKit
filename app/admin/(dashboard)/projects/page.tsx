'use client';

import { useEffect, useMemo, useState } from 'react';
import ResourcePage, { type ColumnDef, type FieldDef, type Row } from '@/components/admin/ResourcePage';
import { Badge, formatDate, useAdmin } from '@/components/admin/ui';

const columns: ColumnDef[] = [
  {
    key: 'name',
    label: 'Project',
    sortKey: 'name',
    render: (row) => (
      <>
        <div className="adm-cell-main">{String(row.name ?? '—')}</div>
        <div className="adm-cell-sub">{String(row.scope ?? '').slice(0, 80)}</div>
      </>
    )
  },
  { key: 'client_name', label: 'Client', render: (row) => String(row.client_name ?? '—') },
  {
    key: 'services',
    label: 'Services',
    render: (row) => {
      const value = row.services;
      if (Array.isArray(value)) return value.join(', ') || '—';
      return String(value ?? '—');
    }
  },
  { key: 'status', label: 'Status', sortKey: 'status', render: (row) => <Badge value={String(row.status)} /> },
  { key: 'timeline', label: 'Timeline', render: (row) => String(row.timeline ?? '—') },
  { key: 'created_at', label: 'Created', sortKey: 'created_at', render: (row) => formatDate(row.created_at) }
];

export default function AdminProjectsPage() {
  const { api } = useAdmin();
  const [clientOptions, setClientOptions] = useState<{ value: string; label: string }[]>([{ value: '', label: 'No client linked' }]);

  useEffect(() => {
    api<{ rows: Row[] }>('/api/admin/resources/clients?limit=100&sort=name&order=asc')
      .then((data) => {
        setClientOptions([
          { value: '', label: 'No client linked' },
          ...(data.rows || []).map((row) => ({
            value: String(row.id),
            label: `${String(row.name)}${row.organization ? ` — ${String(row.organization)}` : ''}`
          }))
        ]);
      })
      .catch(() => {
        /* The project form still works without clients. */
      });
  }, [api]);

  const fields = useMemo<FieldDef[]>(
    () => [
      { name: 'name', label: 'Project name', type: 'text', required: true, placeholder: 'Website redesign' },
      { name: 'client_id', label: 'Client', type: 'select', options: clientOptions },
      {
        name: 'status',
        label: 'Status',
        type: 'select',
        options: [
          { value: 'discovery', label: 'Discovery' },
          { value: 'in_progress', label: 'In progress' },
          { value: 'review', label: 'Review' },
          { value: 'launched', label: 'Launched' },
          { value: 'on_hold', label: 'On hold' },
          { value: 'closed', label: 'Closed' }
        ]
      },
      { name: 'timeline', label: 'Timeline', type: 'text', placeholder: '6 weeks' },
      { name: 'services', label: 'Services', type: 'tags', wide: true, help: 'Comma-separated list, for example: Website, SEO' },
      { name: 'scope', label: 'Scope', type: 'textarea', wide: true }
    ],
    [clientOptions]
  );

  return (
    <ResourcePage
      resource="projects"
      title="Projects"
      subtitle="Delivery records for clients. Link a project to a client and track its status and timeline."
      columns={columns}
      fields={fields}
      filters={[
        {
          name: 'status',
          label: 'Status',
          options: [
            { value: 'discovery', label: 'Discovery' },
            { value: 'in_progress', label: 'In progress' },
            { value: 'review', label: 'Review' },
            { value: 'launched', label: 'Launched' },
            { value: 'on_hold', label: 'On hold' },
            { value: 'closed', label: 'Closed' }
          ]
        }
      ]}
      searchPlaceholder="Search project, scope, status or client…"
      createLabel="Add project"
      emptyText="No projects yet. Add a project and link it to a client."
    />
  );
}
