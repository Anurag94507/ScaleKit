'use client';

import ResourcePage, { type ColumnDef, type FieldDef } from '@/components/admin/ResourcePage';
import { Badge, formatDate } from '@/components/admin/ui';

const fields: FieldDef[] = [
  { name: 'name', label: 'Contact name', type: 'text', required: true, placeholder: 'Client contact' },
  { name: 'organization', label: 'Organization', type: 'text', placeholder: 'Company or brand' },
  { name: 'email', label: 'Email', type: 'text', placeholder: 'name@company.com' },
  { name: 'phone', label: 'Phone / WhatsApp', type: 'text', placeholder: '+91…' },
  {
    name: 'status',
    label: 'Status',
    type: 'select',
    options: [
      { value: 'active', label: 'Active' },
      { value: 'inactive', label: 'Inactive' },
      { value: 'archived', label: 'Archived' }
    ]
  },
  { name: 'notes', label: 'Notes', type: 'textarea', wide: true }
];

const columns: ColumnDef[] = [
  {
    key: 'name',
    label: 'Client',
    sortKey: 'name',
    render: (row) => (
      <>
        <div className="adm-cell-main">{String(row.name ?? '—')}</div>
        <div className="adm-cell-sub">{String(row.organization ?? '') || 'No organization'}</div>
      </>
    )
  },
  {
    key: 'email',
    label: 'Contact',
    render: (row) => (
      <>
        <div>{String(row.email ?? '—')}</div>
        <div className="adm-cell-sub">{String(row.phone ?? '')}</div>
      </>
    )
  },
  { key: 'status', label: 'Status', sortKey: 'status', render: (row) => <Badge value={String(row.status)} /> },
  {
    key: 'notes',
    label: 'Notes',
    render: (row) => <span className="adm-truncate" style={{ display: 'inline-block' }}>{String(row.notes ?? '—')}</span>
  },
  { key: 'created_at', label: 'Created', sortKey: 'created_at', render: (row) => formatDate(row.created_at) }
];

export default function AdminClientsPage() {
  return (
    <ResourcePage
      resource="clients"
      title="Clients"
      subtitle="Client records you manage in the studio CRM. These are separate from customer enquiries until you convert a lead."
      columns={columns}
      fields={fields}
      filters={[
        {
          name: 'status',
          label: 'Status',
          options: [
            { value: 'active', label: 'Active' },
            { value: 'inactive', label: 'Inactive' },
            { value: 'archived', label: 'Archived' }
          ]
        }
      ]}
      searchPlaceholder="Search name, organization, email or phone…"
      createLabel="Add client"
      emptyText="No clients yet. Add your first client record."
    />
  );
}
