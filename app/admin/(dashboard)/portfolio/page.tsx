'use client';

import ResourcePage, { type ColumnDef, type FieldDef } from '@/components/admin/ResourcePage';
import { Badge, formatDate } from '@/components/admin/ui';

const fields: FieldDef[] = [
  { name: 'title', label: 'Title', type: 'text', required: true },
  { name: 'slug', label: 'Slug', type: 'text', placeholder: 'auto-generated from title if blank', createOnly: false },
  { name: 'category', label: 'Category', type: 'text', required: true, placeholder: 'Concept — hospitality' },
  { name: 'image', label: 'Image path or URL', type: 'text', placeholder: '/assets/work/aura.jpg' },
  { name: 'description', label: 'Description', type: 'textarea', wide: true, required: true },
  { name: 'case_study', label: 'Case study', type: 'textarea', wide: true, help: 'Only publish verified client work and real results with permission.' },
  { name: 'is_concept', label: 'Concept project (not a real client)', type: 'checkbox' },
  { name: 'published', label: 'Published', type: 'checkbox' },
  { name: 'sort_order', label: 'Sort order', type: 'number' }
];

const columns: ColumnDef[] = [
  {
    key: 'title',
    label: 'Project',
    sortKey: 'title',
    render: (row) => (
      <>
        <div className="adm-cell-main">{String(row.title ?? '—')}</div>
        <div className="adm-cell-sub">/{String(row.slug ?? '')}</div>
      </>
    )
  },
  { key: 'category', label: 'Category', sortKey: 'category' },
  {
    key: 'published',
    label: 'Published',
    render: (row) => (
      <span className={`adm-badge ${row.published ? 'adm-badge-sent' : 'adm-badge-closed'}`}>
        {row.published ? 'Published' : 'Draft'}
      </span>
    )
  },
  {
    key: 'is_concept',
    label: 'Type',
    render: (row) => <Badge value={row.is_concept ? 'concept' : 'client'} />
  },
  { key: 'sort_order', label: 'Order', sortKey: 'sort_order' },
  { key: 'updated_at', label: 'Updated', render: (row) => formatDate(row.updated_at) }
];

export default function AdminPortfolioPage() {
  return (
    <ResourcePage
      resource="portfolio"
      title="Portfolio management"
      subtitle="Manage portfolio entries and concepts stored in the database. The public site keeps its own curated case-study list; this module lets you prepare and track entries."
      columns={columns}
      fields={fields}
      filters={[
        {
          name: 'published',
          label: 'Published',
          options: [
            { value: 'true', label: 'Published' },
            { value: 'false', label: 'Draft' }
          ]
        }
      ]}
      searchPlaceholder="Search title, category, description or slug…"
      createLabel="Add portfolio entry"
      initialSort="sort_order"
      initialOrder="asc"
      emptyText="No portfolio entries yet."
    />
  );
}
