'use client';

import ResourcePage, { type ColumnDef, type FieldDef } from '@/components/admin/ResourcePage';
import { formatDate } from '@/components/admin/ui';

const fields: FieldDef[] = [
  { name: 'title', label: 'Title', type: 'text', required: true },
  {
    name: 'category',
    label: 'Category',
    type: 'select',
    options: [
      { value: 'general', label: 'General' },
      { value: 'company', label: 'Company' },
      { value: 'services', label: 'Services' },
      { value: 'process', label: 'Process' },
      { value: 'commercial', label: 'Commercial' },
      { value: 'proof', label: 'Proof and results' },
      { value: 'languages', label: 'Languages' },
      { value: 'contact', label: 'Contact' }
    ]
  },
  {
    name: 'content',
    label: 'Content',
    type: 'textarea',
    wide: true,
    required: true,
    help: 'Approved facts only. The assistant is instructed never to invent prices, clients or results. Saving rebuilds the retrieval chunks.'
  },
  { name: 'published', label: 'Published to the chatbot', type: 'checkbox' }
];

const columns: ColumnDef[] = [
  {
    key: 'title',
    label: 'Document',
    render: (row) => (
      <>
        <div className="adm-cell-main">{String(row.title ?? '—')}</div>
        <div className="adm-cell-sub">{String(row.content ?? '').slice(0, 90)}…</div>
      </>
    )
  },
  { key: 'category', label: 'Category' },
  {
    key: 'published',
    label: 'Status',
    render: (row) => (
      <span className={`adm-badge ${row.published ? 'adm-badge-sent' : 'adm-badge-closed'}`}>
        {row.published ? 'Published' : 'Draft'}
      </span>
    )
  },
  { key: 'version', label: 'Version', render: (row) => `v${String(row.version ?? 1)}` },
  { key: 'chunk_count', label: 'Chunks', render: (row) => String(row.chunk_count ?? 0) },
  { key: 'updated_at', label: 'Updated', render: (row) => formatDate(row.updated_at) }
];

export default function AdminKnowledgePage() {
  return (
    <ResourcePage
      resource="knowledge"
      title="Chatbot knowledge base"
      subtitle="Approved business knowledge used for retrieval-augmented answers. Drafts stay hidden from the chatbot. Do not add unverified claims, prices or client results."
      columns={columns}
      fields={fields}
      filters={[
        {
          name: 'category',
          label: 'Category',
          options: [
            { value: 'company', label: 'Company' },
            { value: 'services', label: 'Services' },
            { value: 'process', label: 'Process' },
            { value: 'commercial', label: 'Commercial' },
            { value: 'proof', label: 'Proof and results' },
            { value: 'languages', label: 'Languages' },
            { value: 'contact', label: 'Contact' },
            { value: 'general', label: 'General' }
          ]
        }
      ]}
      searchPlaceholder="Search title or content…"
      createLabel="Add knowledge document"
      emptyText="No knowledge documents yet. Add approved studio knowledge for the chatbot."
    />
  );
}
