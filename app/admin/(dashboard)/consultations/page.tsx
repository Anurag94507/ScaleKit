'use client';

import ResourcePage, { type ColumnDef, type FieldDef } from '@/components/admin/ResourcePage';
import { Badge, formatDateTime } from '@/components/admin/ui';

const fields: FieldDef[] = [
  {
    name: 'status',
    label: 'Status',
    type: 'select',
    options: [
      { value: 'pending', label: 'Pending' },
      { value: 'confirmed', label: 'Confirmed' },
      { value: 'completed', label: 'Completed' },
      { value: 'cancelled', label: 'Cancelled' }
    ]
  }
];

const columns: ColumnDef[] = [
  {
    key: 'name',
    label: 'Requester',
    render: (row) => (
      <>
        <div className="adm-cell-main">{String(row.name ?? '—')}</div>
        <div className="adm-cell-sub">{String(row.email ?? '—')}</div>
        <div className="adm-cell-sub">{String(row.phone ?? '')}</div>
      </>
    )
  },
  {
    key: 'preferred_date',
    label: 'Preferred time',
    sortKey: 'preferred_date',
    render: (row) => (
      <>
        <div>{String(row.preferred_date ?? 'Any day')}</div>
        <div className="adm-cell-sub">{String(row.preferred_time ?? 'Any time')}</div>
      </>
    )
  },
  {
    key: 'message',
    label: 'Message',
    render: (row) => (
      <span className="adm-truncate" style={{ display: 'inline-block', maxWidth: 260 }}>
        {String(row.message ?? '—')}
      </span>
    )
  },
  { key: 'status', label: 'Status', sortKey: 'status', render: (row) => <Badge value={String(row.status)} /> },
  { key: 'created_at', label: 'Requested', sortKey: 'created_at', render: (row) => formatDateTime(row.created_at) }
];

export default function AdminConsultationsPage() {
  return (
    <ResourcePage
      resource="consultations"
      title="Consultations"
      subtitle="Consultation requests submitted through the public consultation endpoint. Update their status as you confirm or complete calls."
      columns={columns}
      fields={fields}
      canCreate={false}
      filters={[
        {
          name: 'status',
          label: 'Status',
          options: [
            { value: 'pending', label: 'Pending' },
            { value: 'confirmed', label: 'Confirmed' },
            { value: 'completed', label: 'Completed' },
            { value: 'cancelled', label: 'Cancelled' }
          ]
        }
      ]}
      searchPlaceholder="Search name, email, phone or message…"
      emptyText="No consultation requests yet."
    />
  );
}
