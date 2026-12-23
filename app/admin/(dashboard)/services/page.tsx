'use client';

import ResourcePage, { type ColumnDef, type FieldDef } from '@/components/admin/ResourcePage';
import { formatDate } from '@/components/admin/ui';

const fields: FieldDef[] = [
  { name: 'name', label: 'Service name', type: 'text', required: true },
  { name: 'slug', label: 'Slug', type: 'text', placeholder: 'auto-generated from name if blank' },
  { name: 'description', label: 'Description', type: 'textarea', wide: true, required: true },
  { name: 'deliverables', label: 'Deliverables', type: 'tags', wide: true, help: 'Comma-separated list.' },
  { name: 'pricing', label: 'Pricing note', type: 'text', placeholder: 'Leave blank if scope-based' },
  { name: 'active', label: 'Active', type: 'checkbox' },
  { name: 'sort_order', label: 'Sort order', type: 'number' }
];

const columns: ColumnDef[] = [
  {
    key: 'name',
    label: 'Service',
    sortKey: 'name',
    render: (row) => (
      <>
        <div className="adm-cell-main">{String(row.name ?? '—')}</div>
        <div className="adm-cell-sub">/{String(row.slug ?? '')}</div>
      </>
    )
  },
  {
    key: 'description',
    label: 'Description',
    render: (row) => (
      <span className="adm-truncate" style={{ display: 'inline-block', maxWidth: 320 }}>
        {String(row.description ?? '—')}
      </span>
    )
  },
  {
    key: 'deliverables',
    label: 'Deliverables',
    render: (row) => {
      const list = row.deliverables;
      if (Array.isArray(list)) return list.slice(0, 4).join(', ') || '—';
      return String(list ?? '—');
    }
  },
  {
    key: 'active',
    label: 'Active',
    render: (row) => (
      <span className={`adm-badge ${row.active ? 'adm-badge-sent' : 'adm-badge-closed'}`}>
        {row.active ? 'Active' : 'Hidden'}
      </span>
    )
  },
  { key: 'sort_order', label: 'Order', sortKey: 'sort_order' },
  { key: 'updated_at', label: 'Updated', render: (row) => formatDate(row.updated_at) }
];

export default function AdminServicesPage() {
  return (
    <ResourcePage
      resource="services"
      title="Services"
      subtitle="The studio service catalogue stored in PostgreSQL. The public website keeps its own curated service content."
      columns={columns}
      fields={fields}
      filters={[
        {
          name: 'active',
          label: 'Active',
          options: [
            { value: 'true', label: 'Active' },
            { value: 'false', label: 'Hidden' }
          ]
        }
      ]}
      searchPlaceholder="Search service name, slug or description…"
      createLabel="Add service"
      initialSort="sort_order"
      initialOrder="asc"
      emptyText="No services yet."
    />
  );
}
